/* ==========================================================================
   ESR BI Guide - Modern / Classic View Switcher & Interactive Enhancements
   Remembers user preference per device via localStorage (default: modern).
   ========================================================================== */
(function () {
  var STORAGE_KEY = 'esrbi_view_mode';

  function getSavedMode() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      if (v === 'classic' || v === 'modern') return v;
    } catch (e) {}
    try {
      var m = document.cookie.match(/(?:^|;\s*)esrbi_view_mode=(classic|modern)/);
      if (m) return m[1];
    } catch (e) {}
    return 'modern';
  }

  function saveMode(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {}
    try {
      document.cookie = 'esrbi_view_mode=' + mode + '; path=/; max-age=31536000; SameSite=Lax';
    } catch (e) {}
  }

  function applyMode(mode) {
    var root = document.documentElement;
    if (mode === 'classic') {
      root.classList.remove('view-modern');
      root.classList.add('view-classic');
    } else {
      root.classList.remove('view-classic');
      root.classList.add('view-modern');
    }
    updateToggleButtons(mode);
  }

  function updateToggleButtons(mode) {
    var btns = document.querySelectorAll('.view-toggle-btn');
    btns.forEach(function (btn) {
      if (mode === 'classic') {
        btn.innerHTML = '<span class="toggle-dot"></span>Modern View';
        btn.title = 'Switch to Modern View (saved on this device)';
        btn.setAttribute('aria-pressed', 'false');
      } else {
        btn.innerHTML = '<span class="toggle-dot"></span>Classic View';
        btn.title = 'Switch to Classic View (saved on this device)';
        btn.setAttribute('aria-pressed', 'true');
      }
    });
  }

  function initToggle() {
    var aside = document.querySelector('.wy-breadcrumbs-aside');
    if (aside && !aside.querySelector('.view-toggle-btn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'view-toggle-btn';
      btn.addEventListener('click', function () {
        var current = document.documentElement.classList.contains('view-classic') ? 'classic' : 'modern';
        var next = current === 'classic' ? 'modern' : 'classic';
        saveMode(next);
        applyMode(next);
      });
      aside.appendChild(btn);
    }
    applyMode(getSavedMode());
  }

  function initSidebarFilter() {
    var menu = document.querySelector('.wy-menu-vertical');
    if (!menu || document.querySelector('.modern-sidebar-filter')) return;

    var wrap = document.createElement('div');
    wrap.className = 'modern-sidebar-filter';
    var input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Filter dashboards...';
    input.setAttribute('aria-label', 'Filter navigation menu');
    wrap.appendChild(input);
    menu.parentNode.insertBefore(wrap, menu);

    var topUls = Array.prototype.slice.call(menu.children).filter(function (el) {
      return el.tagName === 'UL';
    });

    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      topUls.forEach(function (ul) {
        if (!q) {
          ul.style.display = '';
          return;
        }
        var text = (ul.textContent || '').toLowerCase();
        ul.style.display = text.indexOf(q) !== -1 ? '' : 'none';
      });
    });
  }

  function enhanceFooterButtons() {
    var prev = document.querySelector('.rst-footer-buttons a.float-left');
    var next = document.querySelector('.rst-footer-buttons a.float-right');
    if (prev && prev.title && !prev.dataset.enhanced) {
      prev.dataset.enhanced = 'true';
      prev.dataset.classicHtml = prev.innerHTML;
      prev.dataset.modernHtml =
        '<span class="nav-dir-label">&larr; Previous</span>' +
        '<span class="nav-page-title">' + escapeHtml(prev.title) + '</span>';
    }
    if (next && next.title && !next.dataset.enhanced) {
      next.dataset.enhanced = 'true';
      next.dataset.classicHtml = next.innerHTML;
      next.dataset.modernHtml =
        '<span class="nav-dir-label">Next &rarr;</span>' +
        '<span class="nav-page-title">' + escapeHtml(next.title) + '</span>';
    }
    syncFooterLabels();
  }

  function syncFooterLabels() {
    var isClassic = document.documentElement.classList.contains('view-classic');
    var btns = document.querySelectorAll('.rst-footer-buttons a[data-enhanced="true"]');
    btns.forEach(function (a) {
      a.innerHTML = isClassic ? a.dataset.classicHtml : a.dataset.modernHtml;
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initHeadingAnchors() {
    var headings = document.querySelectorAll('.rst-content h2[id], .rst-content h3[id]');
    headings.forEach(function (h) {
      if (h.querySelector('.heading-anchor')) return;
      var a = document.createElement('a');
      a.className = 'heading-anchor';
      a.href = '#' + h.id;
      a.textContent = '#';
      a.title = 'Link to this section';
      h.appendChild(a);
    });
  }

  function initLightbox() {
    var imgs = document.querySelectorAll('.rst-content img');
    if (!imgs.length) return;

    var lb = document.createElement('div');
    lb.className = 'modern-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Screenshot preview');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modern-lightbox-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = 'Close preview (Esc)';

    var frame = document.createElement('div');
    frame.className = 'modern-lightbox-frame';

    var lbImg = document.createElement('img');
    frame.appendChild(lbImg);

    var hint = document.createElement('div');
    hint.className = 'modern-lightbox-hint';
    hint.textContent = 'Click anywhere or press Esc to close';

    lb.appendChild(closeBtn);
    lb.appendChild(frame);
    lb.appendChild(hint);
    document.body.appendChild(lb);

    function fitToWindow() {
      if (!lb.classList.contains('open')) return;
      var natW = lbImg.naturalWidth;
      var natH = lbImg.naturalHeight;
      if (!natW || !natH) return;
      var maxW = Math.max(200, window.innerWidth * 0.92 - 16);
      var maxH = Math.max(150, window.innerHeight * 0.86 - 16);
      var scale = Math.min(maxW / natW, maxH / natH);
      lbImg.style.width = Math.round(natW * scale) + 'px';
      lbImg.style.height = Math.round(natH * scale) + 'px';
    }

    function openWith(img) {
      lbImg.style.width = '';
      lbImg.style.height = '';
      lbImg.alt = img.alt || 'Screenshot';
      lbImg.onload = fitToWindow;
      lbImg.src = img.src;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (lbImg.complete && lbImg.naturalWidth) {
        fitToWindow();
      }
    }

    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    lb.addEventListener('click', function () {
      close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) close();
    });
    window.addEventListener('resize', fitToWindow, { passive: true });

    imgs.forEach(function (img) {
      img.title = 'Click to enlarge screenshot';
      img.addEventListener('click', function () {
        openWith(img);
      });
    });
  }

  function initBackToTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'modern-back-to-top';
    btn.innerHTML = '&uarr; Top';
    btn.title = 'Scroll back to top';
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(btn);

    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }, { passive: true });
  }

  // Re-sync footer labels whenever mode changes
  var origApply = applyMode;
  applyMode = function (mode) {
    origApply(mode);
    syncFooterLabels();
  };

  // Sync across tabs on the same device
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY && (e.newValue === 'classic' || e.newValue === 'modern')) {
      applyMode(e.newValue);
    }
  });

  function onReady() {
    initToggle();
    initSidebarFilter();
    enhanceFooterButtons();
    initHeadingAnchors();
    initLightbox();
    initBackToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
