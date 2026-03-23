/**
 * Auth.js - Handles Authentication logic (Login, Register, Route Guard)
 */

const Auth = {
    // Shared elements
    registerForm: document.getElementById('register-form'),
    loginForm: document.getElementById('login-form'),
    logoutBtn: null, // Initialized dynamically if present

    init() {
        if (this.registerForm) {
            this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Delay attaching logout incase DOM isn't fully ready
        setTimeout(() => {
            this.logoutBtn = document.getElementById('btn-logout');
            if (this.logoutBtn) {
                this.logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
        }, 100);
        
        // Auto-redirect if logged in AND on auth pages
        this.checkAuthStatus();
    },

    checkAuthStatus() {
        const currentUser = Storage.getCurrentUser();
        const isAuthPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html');
        const isRootPage = window.location.pathname.endsWith('/') || window.location.pathname.endsWith('index.html');
        
        if (currentUser && isAuthPage) {
            // Already logged in, go to home
            window.location.href = 'index.html';
        } else if (!currentUser && !isAuthPage) {
            // Unauthenticated trying to access private page
            window.location.href = 'login.html';
        }

        // Render user details inside app shell if auth block passed
        if (currentUser && !isAuthPage) {
            setTimeout(() => {
                const userNameEls = document.querySelectorAll('.user-name');
                const avatarEls = document.querySelectorAll('.avatar');
                
                userNameEls.forEach(el => el.textContent = currentUser.name);
                avatarEls.forEach(el => {
                    // Create initials
                    const initials = currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                    el.textContent = initials;
                });
            }, 100);
        }
    },

    handleRegister(e) {
        e.preventDefault();
        const errorDiv = document.getElementById('register-error');
        errorDiv.style.display = 'none';

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (password !== confirmPassword) {
            this.showError(errorDiv, "Passwords do not match.");
            return;
        }

        const users = Storage.getUsers();
        if (users.find(u => u.email === email)) {
            this.showError(errorDiv, "An account with this email already exists.");
            return;
        }

        const newUser = Storage.addUser({ name, email, password });
        Storage.setCurrentUser(newUser.id);
        
        // redirect
        window.location.href = 'index.html';
    },

    handleLogin(e) {
        e.preventDefault();
        const errorDiv = document.getElementById('login-error');
        errorDiv.style.display = 'none';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const users = Storage.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            this.showError(errorDiv, "Invalid email or password.");
            return;
        }

        Storage.setCurrentUser(user.id);
        
        // redirect
        window.location.href = 'index.html';
    },

    logout() {
        Storage.logoutUser();
        window.location.href = 'login.html';
    },

    showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Storage.init to run first
    setTimeout(() => {
        Auth.init();
    }, 100);
});
