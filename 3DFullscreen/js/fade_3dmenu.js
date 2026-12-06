(function () {
	'use strict';

	var threedpages = [
		{ url: "/3DFullscreen/head_fs.shtml", title: "Realistic Head" },
		{ url: "/3DFullscreen/demon_fs.shtml", title: "Demon" },
		{ url: "/3DFullscreen/spaceship_fs.shtml", title: "Spaceship" },
		{ url: "/3DFullscreen/mcqueen_fs.shtml", title: "McQueen" },
		{ url: "/3DFullscreen/palace_fs.shtml", title: "Palace" }
		// { url: "/3DFullscreen/charger.html", title: "Dodge Charger" } // Temporarily excluded from cycle
	];

	// O(1) symbol-table lookup from lowercase filename -> index
	var pageIndexByFile = Object.create(null);
	for (var i = 0; i < threedpages.length; i++) {
		var entryFile = threedpages[i].url.split("/").pop().toLowerCase();
		pageIndexByFile[entryFile] = i;
	}

	var standaloneTitles = {
		"charger.html": "Dodge Charger",
		"customshader.shtml": "Custom Shader",
		"glslshader.html": "GLSL Shader"
	};

	function getCurrentFilename() {
		var pathname = (window.location.pathname || "").replace(/\/+$/, "");
		return pathname.split("/").pop().toLowerCase();
	}

	function getCurrentPageIndex() {
		var currentFile = getCurrentFilename();
		if (!currentFile) {
			return -1;
		}
		return Object.prototype.hasOwnProperty.call(pageIndexByFile, currentFile)
			? pageIndexByFile[currentFile]
			: -1;
	}

	function padIndex(num) {
		return num < 10 ? "0" + num : String(num);
	}

	function getWrappedIndex(currentIndex, step) {
		var len = threedpages.length;
		if (currentIndex === -1) {
			return step >= 0 ? 0 : len - 1;
		}
		return (((currentIndex + step) % len) + len) % len;
	}

	window.indexforward = function (num) {
		var step = typeof num === "number" && !isNaN(num) ? num : 1;
		var nextIndex = getWrappedIndex(getCurrentPageIndex(), step);
		window.location.href = threedpages[nextIndex].url;
	};

	// Pure-CSS canvas fade-in (eliminates jQuery dependency across all 3D scenes)
	function revealCanvas() {
		var canvas = document.querySelector("canvas");
		if (!canvas || canvas.dataset.revealed) return;
		canvas.dataset.revealed = "true";
		canvas.style.opacity = "0";
		canvas.style.transition = "opacity 500ms ease-out";
		window.requestAnimationFrame(function () {
			window.requestAnimationFrame(function () {
				canvas.style.opacity = "1";
			});
		});
	}

	// Idle prefetch of adjacent scenes so Next/Previous switches feel instantaneous
	function prefetchAdjacentScenes(currentIndex) {
		if (currentIndex === -1 || !document.head) return;
		var schedule = window.requestIdleCallback || function (cb) {
			return window.setTimeout(cb, 1200);
		};
		schedule(function () {
			var targets = [
				threedpages[getWrappedIndex(currentIndex, 1)].url,
				threedpages[getWrappedIndex(currentIndex, -1)].url
			];
			for (var t = 0; t < targets.length; t++) {
				var href = targets[t];
				if (document.head.querySelector('link[rel="prefetch"][href="' + href + '"]')) {
					continue;
				}
				var link = document.createElement("link");
				link.rel = "prefetch";
				link.as = "document";
				link.href = href;
				document.head.appendChild(link);
			}
		});
	}

	function initHudControls() {
		var titleEl = document.getElementById("hud-scene-title");
		var indexEl = document.getElementById("hud-scene-index");
		var currentIndex = getCurrentPageIndex();
		var currentFile = getCurrentFilename();

		if (titleEl) {
			if (currentIndex !== -1) {
				titleEl.textContent = threedpages[currentIndex].title;
			} else if (standaloneTitles[currentFile]) {
				titleEl.textContent = standaloneTitles[currentFile];
			} else {
				titleEl.textContent = "3D Showcase";
			}
		}

		if (indexEl) {
			if (currentIndex !== -1) {
				indexEl.textContent = padIndex(currentIndex + 1) + " / " + padIndex(threedpages.length);
			} else {
				indexEl.textContent = "";
			}
		}

		var navToggle = document.getElementById("hud-nav-toggle");
		var navPanel = document.getElementById("hud-nav-panel");
		if (navToggle && navPanel && !navToggle.dataset.bound) {
			navToggle.dataset.bound = "true";
			if (window.innerWidth <= 768) {
				navToggle.setAttribute("aria-expanded", "false");
				navPanel.classList.add("is-collapsed");
			}
			navToggle.addEventListener("click", function () {
				var expanded = navToggle.getAttribute("aria-expanded") === "true";
				navToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
				navPanel.classList.toggle("is-collapsed", expanded);
			});
		}

		var helpToggle = document.getElementById("hud-help-toggle");
		var helpLegend = document.getElementById("hud-controls-legend");
		if (helpToggle && helpLegend && !helpToggle.dataset.bound) {
			helpToggle.dataset.bound = "true";
			if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
				var keys = helpLegend.querySelectorAll(".hud-control-key");
				if (keys.length >= 3) {
					keys[0].textContent = "1-finger";
					keys[1].textContent = "Pinch";
					keys[2].textContent = "2-finger";
				}
			}
			if (window.innerWidth <= 720) {
				helpToggle.setAttribute("aria-expanded", "false");
				helpLegend.classList.add("is-collapsed");
			}
			helpToggle.addEventListener("click", function () {
				var expanded = helpToggle.getAttribute("aria-expanded") === "true";
				helpToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
				helpLegend.classList.toggle("is-collapsed", expanded);
			});
		}

		// On compact screens, tapping the 3D canvas dismisses open HUD popovers
		if (!document.documentElement.dataset.hudOutsideBound) {
			document.documentElement.dataset.hudOutsideBound = "true";
			document.addEventListener("pointerdown", function (event) {
				if (window.innerWidth > 768) return;
				var brandCluster = document.querySelector('[id="3d_ui"] .hud-brand-cluster');
				if (navToggle && navPanel && !navPanel.classList.contains("is-collapsed")) {
					if (!brandCluster || !brandCluster.contains(event.target)) {
						navToggle.setAttribute("aria-expanded", "false");
						navPanel.classList.add("is-collapsed");
					}
				}
				var controlsCluster = document.getElementById("hud-controls-cluster");
				if (helpToggle && helpLegend && !helpLegend.classList.contains("is-collapsed")) {
					if (!controlsCluster || !controlsCluster.contains(event.target)) {
						helpToggle.setAttribute("aria-expanded", "false");
						helpLegend.classList.add("is-collapsed");
					}
				}
			}, { passive: true });
		}

		revealCanvas();
		if (document.readyState === "complete") {
			prefetchAdjacentScenes(currentIndex);
		} else {
			window.addEventListener("load", function () {
				revealCanvas();
				prefetchAdjacentScenes(currentIndex);
			}, { once: true });
		}
	}

	if (typeof document !== "undefined") {
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", initHudControls, { once: true });
		} else {
			initHudControls();
		}
	}
})();
