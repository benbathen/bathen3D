const crypto = require('crypto');
const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;
const ROOT_PREFIX = ROOT_DIR.endsWith(path.sep) ? ROOT_DIR : ROOT_DIR + path.sep;

app.disable('x-powered-by');

// ---------------------------------------------------------------------------
// Bounded LRU-style Map (Sedgewick & Wayne: Symbol Tables + Memoization)
// Provides O(1) lookup/insertion with strict memory ceiling.
// ---------------------------------------------------------------------------
class BoundedCache {
  constructor(maxEntries, maxBytes) {
    this.maxEntries = maxEntries;
    this.maxBytes = maxBytes;
    this.totalBytes = 0;
    this.map = new Map();
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    // Refresh recency in O(1)
    this.map.delete(key);
    this.map.set(key, entry);
    return entry;
  }

  set(key, value, byteSize) {
    if (byteSize > this.maxBytes) return;
    const existing = this.map.get(key);
    if (existing) {
      this.totalBytes -= existing.byteSize;
      this.map.delete(key);
    }
    while (
      this.map.size >= this.maxEntries ||
      this.totalBytes + byteSize > this.maxBytes
    ) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey === undefined) break;
      const oldest = this.map.get(oldestKey);
      this.totalBytes -= oldest.byteSize;
      this.map.delete(oldestKey);
    }
    this.map.set(key, { value, byteSize });
    this.totalBytes += byteSize;
  }
}

const ssiCache = new BoundedCache(64, 8 * 1024 * 1024);
const compressedAssetCache = new BoundedCache(96, 32 * 1024 * 1024);

// Extensions that compress well over HTTP (including large 3D .js/.obj/.glsl assets)
const COMPRESSIBLE_MIME = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.shtml', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.mjs', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.obj', 'text/plain; charset=utf-8'],
  ['.mtl', 'text/plain; charset=utf-8'],
  ['.glsl', 'text/plain; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8']
]);

const IMMUTABLE_LIKE_EXT = new Set([
  '.obj', '.mtl', '.glsl', '.otf', '.ttf', '.woff', '.woff2',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg'
]);

const MIN_COMPRESS_BYTES = 512;

function isInsideRoot(resolvedPath) {
  return resolvedPath === ROOT_DIR || resolvedPath.startsWith(ROOT_PREFIX);
}

function makeWeakEtag(buf) {
  const hash = crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 16);
  return `W/"${buf.length.toString(16)}-${hash}"`;
}

function pickEncoding(acceptEncodingHeader) {
  if (!acceptEncodingHeader || typeof acceptEncodingHeader !== 'string') {
    return null;
  }
  // Prefer Brotli when supported, fallback to gzip
  if (/\bbr\b/i.test(acceptEncodingHeader)) return 'br';
  if (/\bgzip\b/i.test(acceptEncodingHeader)) return 'gzip';
  return null;
}

function compressBuffer(buf, encoding) {
  if (encoding === 'br') {
    return zlib.brotliCompressSync(buf, {
      params: {
        // Quality 4 gives near-max ratio at a fraction of CPU cost
        [zlib.constants.BROTLI_PARAM_QUALITY]: 4
      }
    });
  }
  return zlib.gzipSync(buf, { level: 6 });
}

function getCacheControlForFile(filePath, ext) {
  if (ext === '.html' || ext === '.shtml') {
    return 'public, max-age=0, must-revalidate';
  }
  if (
    IMMUTABLE_LIKE_EXT.has(ext) ||
    filePath.includes(`${path.sep}3DFullscreen${path.sep}models${path.sep}`)
  ) {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  if (ext === '.css' || ext === '.js') {
    return 'public, max-age=3600, stale-while-revalidate=86400';
  }
  return 'public, max-age=3600';
}

// ---------------------------------------------------------------------------
// Memoized Server-Side Includes (SSI) processor with dependency tracking
// and cycle protection (Sedgewick & Wayne Sec. 2.3).
// ---------------------------------------------------------------------------
function expandSSI(html, fileDir, deps, visited, depth) {
  if (depth > 8) return html;
  return html.replace(/<!--#include\s+virtual="([^"]+)"\s*-->/g, (_match, virtualPath) => {
    const resolved = virtualPath.startsWith('/')
      ? path.resolve(ROOT_DIR, virtualPath.slice(1))
      : path.resolve(fileDir, virtualPath);
    if (!isInsideRoot(resolved) || visited.has(resolved)) {
      return '';
    }
    try {
      const st = fs.statSync(resolved);
      if (!st.isFile()) return '';
      deps.push({ filePath: resolved, mtimeMs: st.mtimeMs });
      visited.add(resolved);
      const partial = fs.readFileSync(resolved, 'utf8');
      const expanded = expandSSI(partial, path.dirname(resolved), deps, visited, depth + 1);
      visited.delete(resolved);
      return expanded;
    } catch {
      return '';
    }
  });
}

function areDepsFresh(deps) {
  for (let i = 0; i < deps.length; i++) {
    try {
      const st = fs.statSync(deps[i].filePath);
      if (st.mtimeMs !== deps[i].mtimeMs) return false;
    } catch {
      return false;
    }
  }
  return true;
}

function getExpandedSsiPage(filePath) {
  const cached = ssiCache.get(filePath);
  if (cached && areDepsFresh(cached.value.deps)) {
    return cached.value;
  }

  const mainStat = fs.statSync(filePath);
  const deps = [{ filePath, mtimeMs: mainStat.mtimeMs }];
  const visited = new Set([filePath]);
  const rawHtml = fs.readFileSync(filePath, 'utf8');
  const html = expandSSI(rawHtml, path.dirname(filePath), deps, visited, 0);
  const rawBuf = Buffer.from(html, 'utf8');
  const entry = {
    deps,
    rawBuf,
    etag: makeWeakEtag(rawBuf),
    compressed: new Map()
  };

  ssiCache.set(filePath, entry, rawBuf.length);
  return entry;
}

function sendWithCompression(req, res, payload, contentType, cacheControl) {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', payload.etag);
  res.setHeader('Vary', 'Accept-Encoding');

  if (req.headers['if-none-match'] === payload.etag) {
    return res.status(304).end();
  }

  const encoding = payload.rawBuf.length >= MIN_COMPRESS_BYTES
    ? pickEncoding(req.headers['accept-encoding'])
    : null;

  if (encoding) {
    let encodedBuf = payload.compressed.get(encoding);
    if (!encodedBuf) {
      encodedBuf = compressBuffer(payload.rawBuf, encoding);
      payload.compressed.set(encoding, encodedBuf);
    }
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', encodedBuf.length);
    return res.send(encodedBuf);
  }

  res.setHeader('Content-Length', payload.rawBuf.length);
  return res.send(payload.rawBuf);
}

// Redirect /index.shtml (referenced by legacy HOME links) to root index.html
app.get('/index.shtml', (_req, res) => {
  res.redirect(301, '/');
});

// Serve /, /index.html, .shtml files, and 3DFullscreen HTML pages containing SSI includes with memoized SSI + compression
app.get(/(^\/$|^\/index\.html$|\.shtml$|^\/3DFullscreen\/(charger|glslShader)\.html$)/i, (req, res, next) => {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }
  const normalizedPath = decodedPath === '/' ? '/index.html' : decodedPath;
  const safePath = path.normalize(normalizedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.resolve(ROOT_DIR, safePath.replace(/^\/+/, ''));
  if (!isInsideRoot(filePath)) {
    return next();
  }
  let st;
  try {
    st = fs.statSync(filePath);
  } catch {
    return next();
  }
  if (!st.isFile()) {
    return next();
  }

  const entry = getExpandedSsiPage(filePath);
  return sendWithCompression(
    req,
    res,
    entry,
    'text/html; charset=utf-8',
    'public, max-age=0, must-revalidate'
  );
});

// Compressed & memoized serving for compressible static assets (.js, .css, .obj, .glsl, .html, .svg, .json)
app.get('*', (req, res, next) => {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }
  let relPath = path.normalize(decodedPath).replace(/^(\.\.[/\\])+/, '').replace(/^\/+/, '');
  if (relPath === '' || relPath === '.') {
    relPath = 'index.html';
  }
  const filePath = path.resolve(ROOT_DIR, relPath);
  if (!isInsideRoot(filePath)) {
    return next();
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = COMPRESSIBLE_MIME.get(ext);
  if (!mime) {
    return next();
  }

  let st;
  try {
    st = fs.statSync(filePath);
  } catch {
    return next();
  }
  if (!st.isFile()) {
    return next();
  }

  const encoding = st.size >= MIN_COMPRESS_BYTES
    ? pickEncoding(req.headers['accept-encoding'])
    : null;
  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const cacheControl = getCacheControlForFile(filePath, ext);

  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', st.mtime.toUTCString());
  res.setHeader('Vary', 'Accept-Encoding');

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  if (!encoding) {
    return next();
  }

  const cacheKey = `${filePath}:${st.mtimeMs}:${encoding}`;
  const cached = compressedAssetCache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', cached.value.length);
    return res.send(cached.value);
  }

  fs.readFile(filePath, (err, rawBuf) => {
    if (err) return next(err);
    const encodedBuf = compressBuffer(rawBuf, encoding);
    compressedAssetCache.set(cacheKey, encodedBuf, encodedBuf.length);
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', encodedBuf.length);
    return res.send(encodedBuf);
  });
});

// Serve remaining binary static assets (images, fonts, .doc, etc.) with tiered caching
app.use(express.static(ROOT_DIR, {
  extensions: ['html'],
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Cache-Control', getCacheControlForFile(filePath, ext));
    if (ext === '.glsl' || ext === '.obj') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
  }
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).send('Internal Server Error');
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
