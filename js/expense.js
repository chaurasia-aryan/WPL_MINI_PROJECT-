/**
 * Expense.js - Core functionality for Add Expense Page (index.html)
 */

const ExpenseApp = {
    budget: 50000, // Hardcoded budget constraint

    init() {
        this.form = document.getElementById('add-expense-form');
        this.recentList = document.getElementById('recent-expenses-list');
        
        // Form elements
        this.amountInput = document.getElementById('exp-amount');
        this.categorySelect = document.getElementById('exp-category');
        this.dateInput = document.getElementById('exp-date');
        this.descInput = document.getElementById('exp-description');
        this.methodSelect = document.getElementById('exp-method');

        // Stats
        this.todayEl = document.getElementById('today-spend');
        this.monthEl = document.getElementById('monthly-spend');
        this.budgetEl = document.getElementById('remaining-budget');

        // Default constraints
        if (this.dateInput) {
            this.dateInput.valueAsDate = new Date();
        }

        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleAddExpense(e));
        }

        this.updateUI();
    },

    updateUI() {
        const expenses = Storage.getUserExpenses();
        // Sort expenses by date DESC
        expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        this.renderStats(expenses);
        this.renderRecent(expenses);
    },

    renderStats(expenses) {
        if(!this.todayEl) return;

        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7); // YYYY-MM
        
        let todayTotal = 0;
        let monthTotal = 0;

        expenses.forEach(exp => {
            const amount = parseFloat(exp.amount) || 0;
            if (exp.date === today) todayTotal += amount;
            if (exp.date.startsWith(thisMonth)) monthTotal += amount;
        });

        const remaining = this.budget - monthTotal;

        this.todayEl.textContent = Storage.formatCurrency(todayTotal);
        this.monthEl.textContent = Storage.formatCurrency(monthTotal);
        
        this.budgetEl.textContent = Storage.formatCurrency(remaining);
        if (remaining < 0) {
            this.budgetEl.classList.remove('text-success');
            this.budgetEl.classList.add('text-danger');
        } else {
            this.budgetEl.classList.add('text-success');
            this.budgetEl.classList.remove('text-danger');
        }
    },

    renderRecent(expenses) {
        if(!this.recentList) return;

        // Take only top 5
        const recent = expenses.slice(0, 5);
        this.recentList.innerHTML = '';

        if (recent.length === 0) {
            this.recentList.innerHTML = `<tr><td colspan="3" class="table-empty">No expenses found.</td></tr>`;
            return;
        }

        recent.forEach(exp => {
            const badgeClass = `badge-${exp.category.split(' ')[0].toLowerCase()}`;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="font-weight: 500">${exp.description}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted); display: flex; gap: 0.5rem; align-items: center">
                        <span>${Storage.formatDate(exp.date)}</span>
                        &bull;
                        <span class="badge ${badgeClass}">${exp.category}</span>
                    </div>
                </td>
                <td style="font-weight: 600; color: var(--danger)">
                    -${Storage.formatCurrency(exp.amount)}
                </td>
                <td>
                    <button class="btn-icon" onclick="ExpenseApp.deleteExpense(${exp.id})" title="Delete">
                        <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                </td>
            `;
            this.recentList.appendChild(tr);
        });
    },

    handleAddExpense(e) {
        e.preventDefault();

        const data = {
            amount: parseFloat(this.amountInput.value),
            category: this.categorySelect.value,
            date: this.dateInput.value,
            description: this.descInput.value,
            paymentMethod: this.methodSelect.value
        };

        Storage.addExpense(data);
        
        // Reset specific fields
        this.amountInput.value = '';
        this.descInput.value = '';
        this.categorySelect.selectedIndex = 0;
        
        // Update dashboard
        this.updateUI();
    },

    deleteExpense(id) {
        if(confirm('Are you sure you want to delete this expense?')) {
            Storage.deleteExpense(id);
            this.updateUI();
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        ExpenseApp.init();
    }, 200);
});
