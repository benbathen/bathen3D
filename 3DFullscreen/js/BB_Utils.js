/*
 * Zero-dependency GLSL shader loader with memoization cache.
 * Eliminates jQuery dependency, prevents duplicate synchronous XHR fetches,
 * and avoids throwing exceptions when a shader is already loaded.
 */
(function (global) {
	'use strict';

	var shaderSourceCache = Object.create(null);

	function extractShaderId(shaderPath) {
		return shaderPath.split('/').pop().split('.')[0];
	}

	function fetchTextSync(url) {
		if (Object.prototype.hasOwnProperty.call(shaderSourceCache, url)) {
			return shaderSourceCache[url];
		}
		var xhr = new XMLHttpRequest();
		xhr.open('GET', url, false);
		xhr.send(null);
		if (xhr.status >= 200 && xhr.status < 300) {
			shaderSourceCache[url] = xhr.responseText;
			return xhr.responseText;
		}
		return '';
	}

	function injectShader(shaderPath, mimeType) {
		var shaderId = extractShaderId(shaderPath);
		if (document.getElementById(shaderId)) {
			return true;
		}
		var source = fetchTextSync(shaderPath);
		if (!source) {
			return false;
		}
		var scriptEl = document.createElement('script');
		scriptEl.type = mimeType;
		scriptEl.id = shaderId;
		scriptEl.textContent = source;
		var target = document.body || document.head || document.documentElement;
		target.insertBefore(scriptEl, target.firstChild);
		return true;
	}

	global.importGLSL = function importGLSL(vertexPath, fragmentPath) {
		if (vertexPath) {
			injectShader(vertexPath, 'x-shader/x-vertex');
		}
		if (fragmentPath) {
			injectShader(fragmentPath, 'x-shader/x-fragment');
		}
		return true;
	};

	global.rand = function rand(xmin, xmax) {
		return Math.random() * (xmax - xmin) + xmin;
	};
})(window);