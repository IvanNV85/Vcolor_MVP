/**
 * mobile_nav.js — V-color Mobile Navigation Drawer
 * Slide-in drawer for screens below xl breakpoint.
 * Works on all pages (index.html + pages/*.html).
 */
(function () {
  'use strict';

  /* ── 1. Build the drawer HTML ─────────────────────────────────────────── */
  function createDrawer() {
    // Determine path prefix: pages/xxx.html need "../", root needs ""
    const isSubPage = window.location.pathname.includes('/pages/');
    const root = isSubPage ? '../' : '';

    // Current active page detection
    const path = window.location.pathname;
    const active = (href) =>
      path.endsWith(href) || path.endsWith(href.replace('../', ''))
        ? 'bg-secondary-container text-on-secondary-container font-semibold'
        : 'text-on-surface-variant';

    const links = [
      { href: `${root}index.html`, label: 'Trang chủ & Khám phá', icon: 'home' },
      { href: `${root}pages/studio.html`, label: 'Studio Phân tích AI', icon: 'camera_front' },
      { href: `${root}pages/dossier.html`, label: 'Hồ sơ Sắc diện', icon: 'person' },
      { href: `${root}pages/cosmetics.html`, label: 'Trợ lý Mỹ phẩm', icon: 'auto_fix_high' },
    ];

    const linksHtml = links
      .map(
        (l) => `
      <a href="${l.href}"
         class="flex items-center gap-3 px-4 py-3.5 rounded-2xl ${active(l.href)} hover:bg-surface-container transition-all duration-200 min-h-[52px]">
        <span class="material-symbols-outlined text-[22px] text-primary shrink-0">${l.icon}</span>
        <span class="font-label-md text-[15px]">${l.label}</span>
      </a>`
      )
      .join('');

    // Auth button placeholder — will be updated by auth.js
    const drawerHtml = `
      <!-- Mobile Nav Overlay -->
      <div id="mobileNavOverlay"
           class="fixed inset-0 z-[48] bg-inverse-surface/50 backdrop-blur-sm hidden opacity-0 transition-opacity duration-300"
           aria-hidden="true"></div>

      <!-- Mobile Nav Drawer -->
      <aside id="mobileNavDrawer"
             class="fixed top-0 left-0 bottom-0 z-[49] w-72 max-w-[85vw] bg-surface flex flex-col shadow-2xl border-r border-outline-variant/30 -translate-x-full transition-transform duration-300 ease-out"
             aria-label="Menu điều hướng" role="dialog" aria-modal="true">

        <!-- Drawer Header -->
        <div class="flex items-center justify-between px-5 h-20 border-b border-outline-variant/20 shrink-0">
          <a href="${root}index.html" class="flex items-center gap-3 group">
            <img alt="V-color Logo" class="h-7 w-auto" src="${root}assets/icons/vcolor-logo.svg">
            <div class="flex flex-col">
              <span class="font-headline-sm text-primary tracking-wide leading-none text-[16px]">V-color</span>
              <span class="font-label-sm text-outline tracking-widest uppercase text-[9px] mt-0.5">Personal Color AI</span>
            </div>
          </a>
          <button id="mobileNavClose" type="button" aria-label="Đóng menu"
                  class="w-9 h-9 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <span class="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <!-- Nav Links -->
        <nav class="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1" aria-label="Trang">
          ${linksHtml}
        </nav>

        <!-- Auth & Profile -->
        <div class="px-3 pb-6 pt-3 border-t border-outline-variant/20 shrink-0 flex flex-col gap-2">
          <a id="mobileAuthBtn" href="${root}pages/auth.html"
             class="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-primary-container text-on-primary-container font-label-md text-[14px] font-semibold hover:bg-primary hover:text-on-primary transition-all min-h-[52px]">
            <span id="mobileAuthIcon" class="material-symbols-outlined text-[20px]">login</span>
            <span id="mobileAuthLabel">Đăng nhập</span>
          </a>
        </div>
      </aside>
    `;

    const container = document.createElement('div');
    container.innerHTML = drawerHtml.trim();
    document.body.appendChild(container.children[0]); // overlay
    document.body.appendChild(container.children[0]); // drawer
  }

  /* ── 2. Inject hamburger button into every page's header ─────────────── */
  function injectHamburgerBtn() {
    const headerInner = document.querySelector('header > div');
    if (!headerInner) return;

    // Don't duplicate
    if (document.getElementById('mobileMenuBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'mobileMenuBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Mở menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'mobileNavDrawer');
    btn.className =
      'xl:hidden flex items-center justify-center w-11 h-11 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors order-last shrink-0';
    btn.innerHTML = '<span class="material-symbols-outlined text-[24px]">menu</span>';

    // Append at the end of header inner flex container (grouped with right-side actions via flex)
    headerInner.appendChild(btn);
  }

  /* ── 3. Drawer open / close logic ─────────────────────────────────────── */
  function initDrawerLogic() {
    const overlay = document.getElementById('mobileNavOverlay');
    const drawer = document.getElementById('mobileNavDrawer');
    const openBtn = document.getElementById('mobileMenuBtn');
    const closeBtn = document.getElementById('mobileNavClose');

    if (!overlay || !drawer || !openBtn) return;

    function openDrawer() {
      overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        overlay.classList.remove('opacity-0');
        drawer.classList.remove('-translate-x-full');
      });
      document.body.style.overflow = 'hidden';
      openBtn.setAttribute('aria-expanded', 'true');
      closeBtn && closeBtn.focus();
    }

    function closeDrawer() {
      overlay.classList.add('opacity-0');
      drawer.classList.add('-translate-x-full');
      setTimeout(() => overlay.classList.add('hidden'), 300);
      document.body.style.overflow = '';
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus();
    }

    openBtn.addEventListener('click', openDrawer);
    closeBtn && closeBtn.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.classList.contains('-translate-x-full')) {
        closeDrawer();
      }
    });
  }

  /* ── 4. Sync auth state & lock icons into drawer ──────────────────────── */
  function syncMobileAuth() {
    const mobileBtn = document.getElementById('mobileAuthBtn');
    const mobileIcon = document.getElementById('mobileAuthIcon');
    const mobileLabel = document.getElementById('mobileAuthLabel');
    const drawer = document.getElementById('mobileNavDrawer');
    if (!mobileBtn) return;

    const isSubPage = window.location.pathname.includes('/pages/');
    const root = isSubPage ? '../' : '';

    let user = null;
    try {
      const session = localStorage.getItem('vibeColor_authUser');
      if (session) {
        const parsed = JSON.parse(session);
        if (parsed && parsed.email) user = parsed;
      }
    } catch (_) {
      user = null;
    }

    // Lock icons on protected links in drawer when logged out
    if (drawer) {
      drawer.querySelectorAll('nav a[href*="dossier.html"], nav a[href*="cosmetics.html"]').forEach((link) => {
        let lockEl = link.querySelector('.mobile-auth-lock');
        if (!user) {
          if (!lockEl) {
            lockEl = document.createElement('span');
            lockEl.className = 'mobile-auth-lock material-symbols-outlined text-[16px] ml-auto opacity-60';
            lockEl.textContent = 'lock';
            link.appendChild(lockEl);
          }
        } else if (lockEl) {
          lockEl.remove();
        }
      });
    }

    if (user) {
      mobileBtn.href = '#logout';
      if (mobileIcon) mobileIcon.textContent = 'logout';
      const shortName = user.name ? user.name.split(' ').pop() : 'bạn';
      if (mobileLabel) mobileLabel.textContent = `Đăng xuất (${shortName})`;
      mobileBtn.classList.remove('bg-primary-container', 'text-on-primary-container');
      mobileBtn.classList.add('bg-surface-container-low', 'text-on-surface', 'border', 'border-outline-variant/40');

      mobileBtn.onclick = function (e) {
        e.preventDefault();
        try {
          localStorage.removeItem('vibeColor_authUser');
        } catch (_) {}
        const currentFile = window.location.pathname.split('/').pop() || '';
        if (currentFile === 'dossier.html' || currentFile === 'cosmetics.html') {
          window.location.href = `${root}index.html`;
        } else {
          window.location.reload();
        }
      };
    } else {
      mobileBtn.href = `${root}pages/auth.html`;
      if (mobileIcon) mobileIcon.textContent = 'login';
      if (mobileLabel) mobileLabel.textContent = 'Đăng nhập';
      mobileBtn.onclick = null;
    }
  }

  /* ── 5. Init ──────────────────────────────────────────────────────────── */
  function init() {
    createDrawer();
    injectHamburgerBtn();
    initDrawerLogic();
    // Sync auth after a tick so auth.js (if present) may run first
    setTimeout(syncMobileAuth, 80);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
