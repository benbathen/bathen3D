(function () {
	'use strict';

	function initGallery() {
		var stageImg = document.getElementById('gallery-stage-img');
		var stageTitle = document.getElementById('gallery-stage-title');
		var stageCounter = document.getElementById('gallery-stage-counter');
		var prevBtn = document.getElementById('gallery-prev');
		var nextBtn = document.getElementById('gallery-next');
		var thumbs = Array.prototype.slice.call(document.querySelectorAll('.gallery-thumb-btn[data-full-src]'));
		if (!stageImg || !thumbs.length) return;

		var currentIndex = 0;

		function pad(n) {
			return n < 10 ? '0' + n : String(n);
		}

		function showIndex(idx) {
			var len = thumbs.length;
			var next = ((idx % len) + len) % len;
			var btn = thumbs[next];
			var fullSrc = btn.getAttribute('data-full-src');
			var title = btn.getAttribute('data-title') || '';

			if (thumbs[currentIndex]) {
				thumbs[currentIndex].classList.remove('is-active');
				thumbs[currentIndex].setAttribute('aria-pressed', 'false');
			}
			currentIndex = next;
			btn.classList.add('is-active');
			btn.setAttribute('aria-pressed', 'true');

			stageImg.src = fullSrc;
			stageImg.alt = title;
			if (stageTitle) stageTitle.textContent = title;
			if (stageCounter) stageCounter.textContent = pad(currentIndex + 1) + ' / ' + pad(len);
		}

		var thumbGrid = document.querySelector('.gallery-thumb-grid');
		if (thumbGrid) {
			thumbGrid.addEventListener('click', function (event) {
				var btn = event.target.closest('.gallery-thumb-btn[data-full-src]');
				if (!btn) return;
				var idx = thumbs.indexOf(btn);
				if (idx !== -1) showIndex(idx);
			});
		}

		if (prevBtn) {
			prevBtn.addEventListener('click', function () {
				showIndex(currentIndex - 1);
			});
		}
		if (nextBtn) {
			nextBtn.addEventListener('click', function () {
				showIndex(currentIndex + 1);
			});
		}

		// Lightbox on stage image click
		var overlay = document.getElementById('gallery-lightbox');
		var lbImg = document.getElementById('gallery-lightbox-img');
		var lbCaption = document.getElementById('gallery-lightbox-caption');

		function openLightbox() {
			if (!overlay || !lbImg) return;
			lbImg.src = stageImg.src;
			lbImg.alt = stageImg.alt;
			if (lbCaption && stageTitle) lbCaption.textContent = stageTitle.textContent;
			overlay.hidden = false;
			document.body.style.overflow = 'hidden';
		}

		function closeLightbox() {
			if (!overlay || overlay.hidden) return;
			overlay.hidden = true;
			if (lbImg) lbImg.src = '';
			document.body.style.overflow = '';
		}

		stageImg.addEventListener('click', openLightbox);
		if (overlay) {
			overlay.addEventListener('click', function (event) {
				if (event.target.closest('[data-lightbox-close]')) {
					closeLightbox();
				}
			});
		}

		document.addEventListener('keydown', function (event) {
			if (overlay && !overlay.hidden) {
				if (event.key === 'Escape') closeLightbox();
				return;
			}
			if (event.key === 'ArrowLeft') showIndex(currentIndex - 1);
			if (event.key === 'ArrowRight') showIndex(currentIndex + 1);
		});

		// Touch swipe support on gallery stage
		var stageFrame = stageImg.parentElement;
		var swipeStartX = null;
		if (stageFrame) {
			stageFrame.addEventListener('touchstart', function (event) {
				if (event.touches && event.touches.length === 1) {
					swipeStartX = event.touches[0].clientX;
				}
			}, { passive: true });

			stageFrame.addEventListener('touchend', function (event) {
				if (swipeStartX === null || !event.changedTouches || !event.changedTouches.length) return;
				var dx = event.changedTouches[0].clientX - swipeStartX;
				swipeStartX = null;
				if (Math.abs(dx) > 40) {
					showIndex(dx < 0 ? currentIndex + 1 : currentIndex - 1);
				}
			}, { passive: true });
		}

		showIndex(0);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initGallery, { once: true });
	} else {
		initGallery();
	}
})();
