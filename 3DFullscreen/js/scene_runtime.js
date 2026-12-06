/*
 * Modular WebGL / Three.js scene runtime helpers (Bathen3D)
 * - Software WebGL detection (cached probe)
 * - Adaptive pixel ratio clamping (prevents 4x/9x fill-rate waste)
 * - rAF-coalesced passive resize handler
 * - Visibility-aware animation loop (0% GPU/CPU usage when tab is hidden)
 * - Memoized texture cache (prevents duplicate network fetches & GPU uploads)
 * - Clean GPU resource disposal on pagehide
 */
(function (global) {
	'use strict';

	var softwareGlResult = null;
	var textureCache = Object.create(null);
	var cleanupCallbacks = [];
	var cleanupBound = false;

	function isSoftwareGl() {
		if (softwareGlResult !== null) {
			return softwareGlResult;
		}
		try {
			var probe = document.createElement('canvas');
			var gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
			if (!gl) {
				softwareGlResult = true;
			} else {
				var ext = gl.getExtension('WEBGL_debug_renderer_info');
				var param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
				var gpu = String(gl.getParameter(param) || '');
				softwareGlResult = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
				var loseCtx = gl.getExtension('WEBGL_lose_context');
				if (loseCtx) {
					loseCtx.loseContext();
				}
			}
		} catch (_err) {
			softwareGlResult = false;
		}

		if (softwareGlResult && typeof document !== 'undefined' && document.documentElement) {
			document.documentElement.classList.add('is-software-gl');
		}
		return softwareGlResult;
	}

	function getOptimalPixelRatio() {
		if (isSoftwareGl()) return 1;
		return Math.min(global.devicePixelRatio || 1, 2);
	}

	function createRenderer(options) {
		var opts = options || {};
		var sw = isSoftwareGl();
		var rendererOpts = {
			alpha: Boolean(opts.alpha),
			antialias: sw ? false : (opts.antialias !== false),
			powerPreference: 'high-performance'
		};
		var renderer = new THREE.WebGLRenderer(rendererOpts);
		if (typeof renderer.setPixelRatio === 'function') {
			renderer.setPixelRatio(getOptimalPixelRatio());
		}
		renderer.setSize(global.innerWidth, global.innerHeight);
		return renderer;
	}

	function bindResize(renderer, camera) {
		var resizeRaf = 0;
		function applyResize() {
			resizeRaf = 0;
			var w = global.innerWidth;
			var h = global.innerHeight;
			if (camera && typeof camera.aspect !== 'undefined') {
				camera.aspect = w / h;
				camera.updateProjectionMatrix();
			}
			if (renderer) {
				if (typeof renderer.setPixelRatio === 'function') {
					renderer.setPixelRatio(getOptimalPixelRatio());
				}
				renderer.setSize(w, h);
			}
		}
		function onResize() {
			if (!resizeRaf) {
				resizeRaf = global.requestAnimationFrame(applyResize);
			}
		}
		global.addEventListener('resize', onResize, { passive: true });
		registerCleanup(function () {
			if (resizeRaf) {
				global.cancelAnimationFrame(resizeRaf);
				resizeRaf = 0;
			}
			global.removeEventListener('resize', onResize);
		});
		return onResize;
	}

	function createLoop(tickFn) {
		var rafId = 0;
		var running = false;

		function frame(now) {
			rafId = 0;
			if (!running || document.hidden) return;
			tickFn(now);
			if (running && !document.hidden) {
				rafId = global.requestAnimationFrame(frame);
			}
		}

		function start() {
			if (running) return;
			running = true;
			if (!document.hidden && !rafId) {
				rafId = global.requestAnimationFrame(frame);
			}
		}

		function stop() {
			running = false;
			if (rafId) {
				global.cancelAnimationFrame(rafId);
				rafId = 0;
			}
		}

		function onVisibilityChange() {
			if (document.hidden) {
				if (rafId) {
					global.cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (running && !rafId) {
				rafId = global.requestAnimationFrame(frame);
			}
		}

		document.addEventListener('visibilitychange', onVisibilityChange);
		registerCleanup(function () {
			stop();
			document.removeEventListener('visibilitychange', onVisibilityChange);
		});

		start();
		return { start: start, stop: stop };
	}

	function getTexture(loader, url, configure) {
		var cacheKey = url;
		var tex = textureCache[cacheKey];
		if (!tex) {
			tex = loader.load(url);
			if (typeof configure === 'function') {
				configure(tex);
			}
			textureCache[cacheKey] = tex;
		}
		return tex;
	}

	function disposeMaterial(mat) {
		if (!mat) return;
		var mapKeys = ['map', 'specularMap', 'normalMap', 'bumpMap', 'alphaMap', 'envMap', 'lightMap'];
		for (var i = 0; i < mapKeys.length; i++) {
			var tex = mat[mapKeys[i]];
			if (tex && typeof tex.dispose === 'function') {
				tex.dispose();
			}
		}
		if (typeof mat.dispose === 'function') {
			mat.dispose();
		}
	}

	function disposeScene(scenes, renderer) {
		var list = Array.isArray(scenes) ? scenes : [scenes];
		for (var s = 0; s < list.length; s++) {
			var sc = list[s];
			if (!sc || typeof sc.traverse !== 'function') continue;
			sc.traverse(function (obj) {
				if (obj.geometry && typeof obj.geometry.dispose === 'function') {
					obj.geometry.dispose();
				}
				if (Array.isArray(obj.material)) {
					for (var m = 0; m < obj.material.length; m++) {
						disposeMaterial(obj.material[m]);
					}
				} else if (obj.material) {
					disposeMaterial(obj.material);
				}
			});
		}
		if (renderer && typeof renderer.dispose === 'function') {
			renderer.dispose();
		}
	}

	function registerCleanup(fn) {
		if (typeof fn !== 'function') return;
		cleanupCallbacks.push(fn);
		if (!cleanupBound && typeof global.addEventListener === 'function') {
			cleanupBound = true;
			global.addEventListener('pagehide', function () {
				for (var i = 0; i < cleanupCallbacks.length; i++) {
					try {
						cleanupCallbacks[i]();
					} catch (_err) {}
				}
				cleanupCallbacks.length = 0;
			}, { once: true });
		}
	}

	function onReady(fn) {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', fn, { once: true });
		} else {
			fn();
		}
	}

	global.Bathen3D = {
		isSoftwareGl: isSoftwareGl,
		getOptimalPixelRatio: getOptimalPixelRatio,
		createRenderer: createRenderer,
		bindResize: bindResize,
		createLoop: createLoop,
		getTexture: getTexture,
		disposeScene: disposeScene,
		registerCleanup: registerCleanup,
		onReady: onReady
	};
})(window);
