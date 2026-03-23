/**
 * Expense.js - Core functionality for Add Expense Page (index.html)
 */

const ExpenseApp = {
    get budget() { return Storage.getBudget(); },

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
        Storage.updateBudgetTint();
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
        
        const limitText = document.getElementById('budget-limit-text');
        if(limitText) limitText.textContent = `(${Storage.formatCurrency(this.budget)} limit)`;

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

        // Shared calc variables
        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7);
        const currentBudget = this.budget;

        // Calculate current monthly spend before adding
        const existing = Storage.getUserExpenses();
        let alreadySpent = 0;
        existing.forEach(exp => {
            if (exp.date && exp.date.startsWith(thisMonth)) alreadySpent += parseFloat(exp.amount) || 0;
        });

        // Hard block: never allow going over the budget
        if (alreadySpent + data.amount > currentBudget) {
            Swal.fire({
                icon: 'error',
                title: 'Budget Limit Exceeded!',
                html: `Adding <b>${Storage.formatCurrency(data.amount)}</b> would exceed your monthly budget of <b>${Storage.formatCurrency(currentBudget)}</b>.<br><br>Remaining allowance: <b>${Storage.formatCurrency(currentBudget - alreadySpent)}</b>.`,
                confirmButtonColor: '#6366f1'
            });
            return; // Stop here — do not save
        }

        Storage.addExpense(data);

        // Budget threshold toast alerts
        const newTotal = alreadySpent + data.amount;
        const thresholds = [0.5, 0.75, 0.9, 1.0];
        for (let i = thresholds.length - 1; i >= 0; i--) {
            const threshold = thresholds[i];
            const limitAmt = currentBudget * threshold;
            if (newTotal >= limitAmt && alreadySpent < limitAmt) {
                if (threshold === 1.0) {
                    Storage.showToast(`Warning! You have reached 100% of your ${Storage.formatCurrency(currentBudget)} budget.`, 'danger');
                } else {
                    Storage.showToast(`Heads up! You have reached ${threshold * 100}% of your monthly budget.`, 'warning');
                }
                break;
            }
        }

        // Reset form fields
        this.amountInput.value = '';
        this.descInput.value = '';
        this.categorySelect.selectedIndex = 0;

        // Refresh UI and background gradient
        this.updateUI();
        Storage.updateBudgetTint();
    },

    deleteExpense(id) {
        if(confirm('Are you sure you want to delete this expense?')) {
            Storage.deleteExpense(id);
            this.updateUI();
            Storage.updateBudgetTint();
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        ExpenseApp.init();
    }, 200);
});
