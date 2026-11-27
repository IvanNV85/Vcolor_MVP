/* ==========================================================================
   V-color — Authentication Module (Login & Registration)
   Handles tab switching, form validation, password visibility toggle,
   localStorage session persistence, and profile synchronization.
   ========================================================================== */

(function () {
    'use strict';

    const ACCOUNTS_KEY = 'vibeColor_accounts';
    const SESSION_KEY = 'vibeColor_authUser';
    const PROFILE_KEY = 'vibeColor_userProfile';

    function initAuthPage() {
        const tabLogin = document.getElementById('tabLogin');
        const tabRegister = document.getElementById('tabRegister');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const feedback = document.getElementById('authFeedback');
        const feedbackIcon = document.getElementById('authFeedbackIcon');
        const feedbackText = document.getElementById('authFeedbackText');

        if (!loginForm || !registerForm) return;

        function showFeedback(type, message) {
            if (!feedback || !feedbackText || !feedbackIcon) return;
            feedback.classList.remove(
                'hidden',
                'bg-error-container', 'text-on-error-container', 'border-error/30',
                'bg-primary-fixed/60', 'text-on-primary-fixed', 'border-primary/40',
                'bg-surface-container', 'text-on-surface', 'border-outline-variant/40'
            );

            if (type === 'error') {
                feedback.classList.add('flex', 'bg-error-container', 'text-on-error-container', 'border-error/30');
                feedbackIcon.textContent = 'error';
            } else if (type === 'success') {
                feedback.classList.add('flex', 'bg-primary-fixed/60', 'text-on-primary-fixed', 'border-primary/40');
                feedbackIcon.textContent = 'check_circle';
            } else {
                feedback.classList.add('flex', 'bg-surface-container', 'text-on-surface', 'border-outline-variant/40');
                feedbackIcon.textContent = 'info';
            }
            feedbackText.textContent = message;
        }

        function hideFeedback() {
            if (!feedback) return;
            feedback.classList.add('hidden');
            feedback.classList.remove('flex');
        }

        function switchMode(mode) {
            hideFeedback();
            const isLogin = mode === 'login';

            loginForm.classList.toggle('hidden', !isLogin);
            loginForm.classList.toggle('flex', isLogin);
            registerForm.classList.toggle('hidden', isLogin);
            registerForm.classList.toggle('flex', !isLogin);

            if (tabLogin && tabRegister) {
                tabLogin.setAttribute('aria-selected', String(isLogin));
                tabRegister.setAttribute('aria-selected', String(!isLogin));

                tabLogin.classList.toggle('bg-primary', isLogin);
                tabLogin.classList.toggle('text-on-primary', isLogin);
                tabLogin.classList.toggle('shadow-xs', isLogin);
                tabLogin.classList.toggle('text-on-surface-variant', !isLogin);

                tabRegister.classList.toggle('bg-primary', !isLogin);
                tabRegister.classList.toggle('text-on-primary', !isLogin);
                tabRegister.classList.toggle('shadow-xs', !isLogin);
                tabRegister.classList.toggle('text-on-surface-variant', isLogin);
            }
        }

        // Tab click listeners
        document.querySelectorAll('[data-auth-tab]').forEach(btn => {
            btn.addEventListener('click', function () {
                switchMode(this.getAttribute('data-auth-tab'));
            });
        });

        // Password visibility toggles
        document.querySelectorAll('[data-toggle-password]').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = document.getElementById(this.getAttribute('data-toggle-password'));
                const icon = this.querySelector('.material-symbols-outlined');
                if (!input) return;
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                if (icon) icon.textContent = isPassword ? 'visibility_off' : 'visibility';
            });
        });

        // URL parameter support (?mode=register & ?redirect=dossier.html|cosmetics.html)
        const params = new URLSearchParams(window.location.search);
        if (params.get('mode') === 'register') {
            switchMode('register');
        }
        const redirectParam = params.get('redirect');
        const safeRedirect = ['dossier.html', 'cosmetics.html', 'studio.html'].includes(redirectParam)
            ? redirectParam
            : null;
        if (safeRedirect) {
            const pageLabel = safeRedirect === 'dossier.html'
                ? 'Hồ sơ Sắc diện'
                : (safeRedirect === 'cosmetics.html' ? 'Trợ lý Mỹ phẩm' : 'Studio AI');
            showFeedback('info', `Vui lòng đăng nhập hoặc đăng ký để xem ${pageLabel}.`);
        }

        function getAccounts() {
            try {
                return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
            } catch (e) {
                return [];
            }
        }

        function saveSession(user) {
            try {
                localStorage.setItem(SESSION_KEY, JSON.stringify({
                    name: user.name,
                    email: user.email,
                    loggedInAt: new Date().toISOString()
                }));
                const existingProfile = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
                localStorage.setItem(PROFILE_KEY, JSON.stringify({
                    ...existingProfile,
                    name: user.name,
                    email: user.email
                }));
            } catch (e) {
                // Ignore storage errors
            }
        }

        function renderSessionBar() {
            const bar = document.getElementById('loggedInSessionBar');
            const text = document.getElementById('loggedInSessionText');
            if (!bar || !text) return;
            try {
                const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
                if (session && session.email) {
                    text.textContent = `Đang đăng nhập: ${session.name || session.email}`;
                    bar.classList.remove('hidden');
                    bar.classList.add('flex');
                } else {
                    bar.classList.add('hidden');
                    bar.classList.remove('flex');
                }
            } catch (e) {
                // Ignore
            }
        }

        // Login Submit
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail')?.value.trim().toLowerCase() || '';
            const password = document.getElementById('loginPassword')?.value || '';

            if (!email || !email.includes('@')) {
                showFeedback('error', 'Vui lòng nhập địa chỉ email hợp lệ.');
                return;
            }
            if (password.length < 6) {
                showFeedback('error', 'Mật khẩu cần có ít nhất 6 ký tự.');
                return;
            }

            const accounts = getAccounts();
            const matched = accounts.find(acc => acc.email === email && acc.password === password);

            if (accounts.length > 0 && !matched && email !== 'demo@vcolor.vn') {
                const emailExists = accounts.some(acc => acc.email === email);
                if (emailExists) {
                    showFeedback('error', 'Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
                    return;
                }
            }

            const user = matched || {
                name: email === 'demo@vcolor.vn' ? 'Nguyễn Thảo Linh' : email.split('@')[0],
                email: email
            };

            saveSession(user);
            renderSessionBar();
            showFeedback('success', `Đăng nhập thành công! Chào mừng ${user.name}, đang chuyển trang...`);

            setTimeout(() => {
                window.location.href = safeRedirect || 'dossier.html';
            }, 850);
        });

        // Register Submit
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('regName')?.value.trim() || '';
            const email = document.getElementById('regEmail')?.value.trim().toLowerCase() || '';
            const password = document.getElementById('regPassword')?.value || '';
            const confirmPassword = document.getElementById('regConfirmPassword')?.value || '';
            const agreeTerms = document.getElementById('regAgreeTerms')?.checked;

            if (name.length < 2) {
                showFeedback('error', 'Vui lòng nhập họ và tên của bạn.');
                return;
            }
            if (!email || !email.includes('@')) {
                showFeedback('error', 'Vui lòng nhập địa chỉ email hợp lệ.');
                return;
            }
            if (password.length < 6) {
                showFeedback('error', 'Mật khẩu cần tối thiểu 6 ký tự.');
                return;
            }
            if (password !== confirmPassword) {
                showFeedback('error', 'Mật khẩu nhập lại không khớp.');
                return;
            }
            if (!agreeTerms) {
                showFeedback('error', 'Bạn cần đồng ý với Điều khoản dịch vụ để đăng ký.');
                return;
            }

            const accounts = getAccounts();
            if (accounts.some(acc => acc.email === email)) {
                showFeedback('error', 'Email này đã được đăng ký. Bạn hãy chuyển sang tab Đăng Nhập.');
                return;
            }

            const newUser = { name, email, password };
            accounts.push(newUser);
            try {
                localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
            } catch (err) {
                // Ignore
            }

            saveSession(newUser);
            renderSessionBar();
            showFeedback('success', `Tạo tài khoản thành công cho ${name}! Đang chuyển trang...`);

            setTimeout(() => {
                window.location.href = safeRedirect || 'studio.html';
            }, 900);
        });

        // Demo Login Button
        document.getElementById('demoLoginBtn')?.addEventListener('click', () => {
            const emailEl = document.getElementById('loginEmail');
            const passEl = document.getElementById('loginPassword');
            if (emailEl) emailEl.value = 'demo@vcolor.vn';
            if (passEl) passEl.value = 'vcolor123';
            showFeedback('info', 'Đã điền tài khoản trải nghiệm nhanh. Nhấn "Đăng Nhập" để tiếp tục.');
        });

        // Forgot Password
        document.getElementById('forgotPasswordBtn')?.addEventListener('click', () => {
            const email = document.getElementById('loginEmail')?.value.trim();
            if (email && email.includes('@')) {
                showFeedback('info', `Hướng dẫn đặt lại mật khẩu đã được gửi tới ${email} (chế độ demo).`);
            } else {
                showFeedback('info', 'Vui lòng nhập email của bạn vào ô phía trên rồi bấm "Quên mật khẩu?".');
            }
        });

        // Social Quick Login
        document.querySelectorAll('[data-social-provider]').forEach(btn => {
            btn.addEventListener('click', function () {
                const provider = this.getAttribute('data-social-provider');
                const demoUser = { name: 'Nguyễn Thảo Linh', email: `user.${provider.toLowerCase()}@vcolor.vn` };
                saveSession(demoUser);
                renderSessionBar();
                showFeedback('success', `Đăng nhập nhanh qua ${provider} thành công! Đang chuyển trang...`);
                setTimeout(() => {
                    window.location.href = safeRedirect || 'dossier.html';
                }, 850);
            });
        });

        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            try {
                localStorage.removeItem(SESSION_KEY);
            } catch (e) {
                // Ignore
            }
            renderSessionBar();
            showFeedback('info', 'Bạn đã đăng xuất khỏi tài khoản V-color.');
        });

        renderSessionBar();
    }

    document.addEventListener('DOMContentLoaded', initAuthPage);
})();
