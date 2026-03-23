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
    }
};

// Auto-initialize when script loads
document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
});
