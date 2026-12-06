(function () {
	'use strict';

	// Backwards-compatible hooks for any legacy pages that call showDD()/hideDD()
	window.showDD = function () {
		var container = document.getElementById('galleryBtn');
		if (container) {
			container.classList.add('is-open');
		}
	};

	window.hideDD = function () {
		var container = document.getElementById('galleryBtn');
		if (container) {
			container.classList.remove('is-open');
		}
	};

	function initHeader() {
		var path = (window.location.pathname || '/').toLowerCase();

		// Highlight active navigation link
		var links = document.querySelectorAll('#navbar a[data-nav-path], #site-mobile-drawer a');
		for (var i = 0; i < links.length; i++) {
			var link = links[i];
			var href = (link.getAttribute('href') || '').toLowerCase();
			if (href === path || (href === '/' && (path === '' || path === '/index.shtml' || path === '/index.html'))) {
				link.classList.add('is-active');
				link.setAttribute('aria-current', 'page');
			}
		}

		if (path.indexOf('/gallerypages/') === 0) {
			var trigger = document.querySelector('#galleryBtn .site-nav-trigger');
			if (trigger) {
				trigger.classList.add('is-active');
			}
		}

		// Accessible mobile menu toggle
		var mobileToggle = document.getElementById('site-mobile-toggle');
		var mobileDrawer = document.getElementById('site-mobile-drawer');
		if (mobileToggle && mobileDrawer) {
			mobileToggle.addEventListener('click', function () {
				var expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
				mobileToggle.setAttribute('aria-expanded', String(!expanded));
				mobileDrawer.hidden = expanded;
			});
		}

		// Close dropdown on Escape
		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				window.hideDD();
				if (mobileToggle && mobileDrawer && !mobileDrawer.hidden) {
					mobileToggle.setAttribute('aria-expanded', 'false');
					mobileDrawer.hidden = true;
				}
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initHeader);
	} else {
		initHeader();
	}
})();