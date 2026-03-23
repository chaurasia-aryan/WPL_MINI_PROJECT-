/**
 * Storage.js - Handles all LocalStorage operations
 */

const Storage = {
    // Keys used in LocalStorage
    KEYS: {
        USERS: 'users',
        EXPENSES: 'expenses',
        CURRENT_USER: 'currentUser'
    },

    // Initialize application storage
    async init() {
        // Load default users if none exist
        if (!localStorage.getItem(this.KEYS.USERS)) {
            try {
                const response = await fetch('./data/users.json');
                if (response.ok) {
                    const data = await response.json();
                    localStorage.setItem(this.KEYS.USERS, JSON.stringify(data.users));
                } else {
                    localStorage.setItem(this.KEYS.USERS, JSON.stringify([]));
                }
            } catch (err) {
                console.error("Failed to load generic users:", err);
                localStorage.setItem(this.KEYS.USERS, JSON.stringify([]));
            }
        }

        // Load default expenses if none exist
        if (!localStorage.getItem(this.KEYS.EXPENSES)) {
            try {
                const response = await fetch('./data/expenses.json');
                if (response.ok) {
                    const data = await response.json();
                    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(data.expenses));
                } else {
                    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify([]));
                }
            } catch (err) {
                console.error("Failed to load generic expenses:", err);
                localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify([]));
            }
        }
    },

    // -- User Methods --
    getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    },

    saveUsers(users) {
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    },

    addUser(user) {
        const users = this.getUsers();
        user.id = this.generateId();
        users.push(user);
        this.saveUsers(users);
        return user;
    },

    deleteUser(userId) {
        let users = this.getUsers();
        users = users.filter(u => u.id !== userId);
        this.saveUsers(users);

        // Also delete their expenses
        let expenses = this.getAllExpenses();
        expenses = expenses.filter(e => e.userId !== userId);
        this.saveExpenses(expenses);
        
        // Log out if it's the current user
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            this.logoutUser();
        }
    },

    // -- Authentication Methods --
    getCurrentUser() {
        const userId = localStorage.getItem(this.KEYS.CURRENT_USER);
        if (!userId) return null;
        
        const users = this.getUsers();
        return users.find(u => u.id == userId) || null;
    },

    setCurrentUser(userId) {
        localStorage.setItem(this.KEYS.CURRENT_USER, userId);
    },

    logoutUser() {
        localStorage.removeItem(this.KEYS.CURRENT_USER);
    },

    // -- Expense Methods --
    getAllExpenses() {
        return JSON.parse(localStorage.getItem(this.KEYS.EXPENSES) || '[]');
    },

    getUserExpenses() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];
        return this.getAllExpenses().filter(e => e.userId === currentUser.id);
    },

    saveExpenses(expenses) {
        localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(expenses));
    },

    addExpense(expenseData) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return null;

        const expenses = this.getAllExpenses();
        const newExpense = {
            id: this.generateId(),
            userId: currentUser.id,
            ...expenseData
        };
        
        expenses.push(newExpense);
        this.saveExpenses(expenses);
        return newExpense;
    },

    deleteExpense(expenseId) {
        let expenses = this.getAllExpenses();
        expenses = expenses.filter(e => e.id !== parseInt(expenseId));
        this.saveExpenses(expenses);
    },
    
    clearUserExpenses() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;
        
        let expenses = this.getAllExpenses();
        expenses = expenses.filter(e => e.userId !== currentUser.id);
        this.saveExpenses(expenses);
    },

    // -- Utility Methods --
    generateId() {
        return Date.now() + Math.floor(Math.random() * 1000);
    },

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    },

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    },

    getBudget() {
        return parseFloat(localStorage.getItem('budget')) || 50000;
    },

    setBudget(amount) {
        localStorage.setItem('budget', amount);
        this.updateBudgetTint();
    },

    showToast(message, type = 'success') {
        const swalType = type === 'danger' ? 'error' : type;
        
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
            background: document.documentElement.classList.contains('dark-theme') ? '#1e293b' : '#ffffff',
            color: document.documentElement.classList.contains('dark-theme') ? '#f8fafc' : '#1e293b',
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer)
                toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        });

        Toast.fire({
            icon: swalType,
            title: message
        });
    },

    updateBudgetTint() {
        if (!this.getCurrentUser()) return;
        
        const budget = this.getBudget();
        const expenses = this.getUserExpenses();
        
        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7);
        let monthlySpent = 0;
        
        expenses.forEach(e => {
            if (e.date && e.date.startsWith(thisMonth)) {
                monthlySpent += parseFloat(e.amount) || 0;
            }
        });

        const percent = Math.min((monthlySpent / budget) * 100, 100);
        
        // Build a CSS gradient that ADDS red tones at the edge of the page
        // without reducing content visibility — uses body background-image only.
        // At 0% → pure neutral gradient. At 100% → vibrant red accent gradient.
        const redStop1 = Math.round(percent * 0.6);   // how much red bleeds in from corner
        const redStop2 = Math.round(percent * 0.3);
        
        const isDark = document.documentElement.classList.contains('dark-theme');

        let gradient;
        if (percent < 5) {
            gradient = isDark
                ? 'radial-gradient(at 0% 0%,hsla(253,16%,7%,0.3) 0,transparent 50%),radial-gradient(at 50% 0%,hsla(225,39%,8%,0.2) 0,transparent 50%),radial-gradient(at 100% 0%,hsla(339,49%,8%,0.2) 0,transparent 50%)'
                : 'radial-gradient(at 0% 0%,hsla(234,100%,97%,0.8) 0,transparent 50%),radial-gradient(at 100% 0%,hsla(262,100%,97%,0.8) 0,transparent 40%)';
        } else {
            gradient = isDark
                ? `radial-gradient(at 100% 100%,hsla(0,100%,${10 + redStop2}%,${0.15 + percent/120}) 0,transparent ${50 + redStop1}%),radial-gradient(at 0% 100%,hsla(0,90%,${15 + redStop2}%,${0.1 + percent/180}) 0,transparent ${30 + redStop1/2}%),radial-gradient(at 0% 0%,hsla(253,16%,7%,0.3) 0,transparent 50%)`
                : `radial-gradient(at 100% 100%,hsla(0,100%,${60 - redStop2}%,${0.18 + percent/140}) 0,transparent ${50 + redStop1}%),radial-gradient(at 0% 100%,hsla(0,90%,${65 - redStop2}%,${0.12 + percent/180}) 0,transparent ${30 + redStop1/2}%),radial-gradient(at 0% 0%,hsla(234,100%,97%,0.8) 0,transparent 50%),radial-gradient(at 100% 0%,hsla(262,100%,97%,0.8) 0,transparent 40%)`;
        }

        requestAnimationFrame(() => {
            document.body.style.backgroundImage = gradient;
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('login.html') && !window.location.pathname.includes('register.html')) {
        Storage.updateBudgetTint();
    }
});

// Auto-initialize when script loads
document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
});
