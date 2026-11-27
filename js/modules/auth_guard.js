/* ==========================================================================
   V-color — Auth Guard & Home Page Login/Logout Controller
   Protects dossier.html & cosmetics.html so only logged-in users can view them,
   and toggles the Login / Logout button on the Home Page.
   ========================================================================== */

(function () {
    'use strict';

    const SESSION_KEY = 'vibeColor_authUser';
    const PROTECTED_PAGES = ['dossier.html', 'cosmetics.html'];

    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && parsed.email ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    function isSubPage() {
        return /\/pages\//i.test(window.location.pathname);
    }

    function getAuthUrl(redirectTarget) {
        const base = isSubPage() ? 'auth.html' : 'pages/auth.html';
        return redirectTarget ? `${base}?redirect=${encodeURIComponent(redirectTarget)}` : base;
    }

    // Immediate route protection for dossier.html and cosmetics.html
    const currentFile = window.location.pathname.split('/').pop() || '';
    if (PROTECTED_PAGES.includes(currentFile) && !getSession()) {
        window.location.replace(getAuthUrl(currentFile));
        return;
    }

    function updateAuthUI() {
        const session = getSession();
        const authBtn = document.getElementById('authActionBtn');
        const authBtnLabel = document.getElementById('authActionLabel');
        const authBtnIcon = document.getElementById('authActionIcon');

        if (authBtn) {
            if (session) {
                if (authBtnLabel) authBtnLabel.textContent = 'Đăng xuất';
                if (authBtnIcon) authBtnIcon.textContent = 'logout';
                authBtn.setAttribute('href', '#logout');
                authBtn.setAttribute('title', `Đang đăng nhập: ${session.name || session.email}`);
                authBtn.classList.remove('bg-primary-container', 'text-on-primary-container', 'hover:bg-primary', 'hover:text-on-primary');
                authBtn.classList.add('bg-surface-container-low', 'text-on-surface', 'border', 'border-outline-variant/40', 'hover:bg-surface-container');
            } else {
                if (authBtnLabel) authBtnLabel.textContent = 'Đăng nhập';
                if (authBtnIcon) authBtnIcon.textContent = 'login';
                authBtn.setAttribute('href', getAuthUrl());
                authBtn.setAttribute('title', 'Đăng nhập hoặc đăng ký tài khoản V-color');
                authBtn.classList.remove('bg-surface-container-low', 'text-on-surface', 'border', 'border-outline-variant/40', 'hover:bg-surface-container');
                authBtn.classList.add('bg-primary-container', 'text-on-primary-container', 'hover:bg-primary', 'hover:text-on-primary');
            }
        }

        // Visual lock indicator on protected nav links when logged out
        document.querySelectorAll('header nav a[href*="dossier.html"], header nav a[href*="cosmetics.html"]').forEach(link => {
            let lockEl = link.querySelector('.auth-lock-icon');
            if (!session) {
                if (!lockEl) {
                    lockEl = document.createElement('span');
                    lockEl.className = 'auth-lock-icon material-symbols-outlined text-[14px] ml-1 opacity-65 align-middle';
                    lockEl.textContent = 'lock';
                    link.appendChild(lockEl);
                }
                link.setAttribute('title', 'Vui lòng đăng nhập để truy cập');
            } else if (lockEl) {
                lockEl.remove();
                link.removeAttribute('title');
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        updateAuthUI();

        // Handle Login / Logout button click
        const authBtn = document.getElementById('authActionBtn');
        if (authBtn) {
            authBtn.addEventListener('click', function (e) {
                const session = getSession();
                if (session) {
                    e.preventDefault();
                    try {
                        localStorage.removeItem(SESSION_KEY);
                    } catch (err) {
                        // Ignore
                    }
                    updateAuthUI();
                    if (PROTECTED_PAGES.includes(currentFile)) {
                        window.location.href = isSubPage() ? '../index.html' : 'index.html';
                    }
                }
            });
        }

        // Intercept clicks on any link to dossier.html or cosmetics.html when logged out
        document.addEventListener('click', function (e) {
            const link = e.target.closest('a[href]');
            if (!link) return;
            const href = link.getAttribute('href') || '';
            const targetFile = PROTECTED_PAGES.find(p => href.includes(p));
            if (!targetFile) return;

            if (!getSession()) {
                e.preventDefault();
                window.location.href = getAuthUrl(targetFile);
            }
        });
    });

    window.VcolorAuthGuard = {
        getSession,
        updateAuthUI
    };
})();
