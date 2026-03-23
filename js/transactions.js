/**
 * Transactions.js - Manages the full list of expenses with filters
 */

const Transactions = {
    allExpenses: [],

    init() {
        this.tBody = document.getElementById('transactions-list');
        this.searchInput = document.getElementById('filter-search');
        this.categorySelect = document.getElementById('filter-category');
        this.sortSelect = document.getElementById('filter-sort');

        // Load data
        this.loadData();

        // Event Listeners for Filters
        if(this.searchInput) {
            this.searchInput.addEventListener('input', () => this.applyFilters());
            this.categorySelect.addEventListener('change', () => this.applyFilters());
            this.sortSelect.addEventListener('change', () => this.applyFilters());
        }
    },

    loadData() {
        this.allExpenses = Storage.getUserExpenses();
        this.applyFilters();
    },

    applyFilters() {
        let filtered = [...this.allExpenses];

        // 1. Search Query
        const query = this.searchInput.value.toLowerCase().trim();
        if (query) {
            filtered = filtered.filter(exp => 
                exp.description.toLowerCase().includes(query)
            );
        }

        // 2. Category
        const category = this.categorySelect.value;
        if (category !== 'All') {
            filtered = filtered.filter(exp => exp.category === category);
        }

        // 3. Sorting
        const sortMode = this.sortSelect.value;
        filtered.sort((a, b) => {
            if (sortMode === 'date-desc') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortMode === 'date-asc') {
                return new Date(a.date) - new Date(b.date);
            } else if (sortMode === 'amt-desc') {
                return b.amount - a.amount;
            } else if (sortMode === 'amt-asc') {
                return a.amount - b.amount;
            }
            return 0;
        });

        this.renderTable(filtered);
    },

    renderTable(expenses) {
        if (!this.tBody) return;
        
        this.tBody.innerHTML = '';

        if (expenses.length === 0) {
            this.tBody.innerHTML = `<tr><td colspan="6" class="table-empty">No transactions found matching your criteria.</td></tr>`;
            return;
        }

        expenses.forEach(exp => {
            const badgeClass = `badge-${exp.category.split(' ')[0].toLowerCase()}`;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.875rem;">
                    ${Storage.formatDate(exp.date)}
                </td>
                <td style="font-weight: 500;">
                    ${exp.description}
                </td>
                <td>
                    <span class="badge ${badgeClass}">${exp.category}</span>
                </td>
                <td style="color: var(--text-muted); font-size: 0.875rem;">
                    ${exp.paymentMethod || 'Unknown'}
                </td>
                <td class="text-right" style="font-weight: 600; color: var(--danger);">
                    -${Storage.formatCurrency(exp.amount)}
                </td>
                <td class="text-center">
                    <button class="btn-icon" onclick="Transactions.deleteExpense(${exp.id})" title="Delete">
                        <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                </td>
            `;
            this.tBody.appendChild(tr);
        });
    },

    deleteExpense(id) {
        if(confirm('Delete this transaction? This action cannot be undone.')) {
            Storage.deleteExpense(id);
            this.loadData();
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        Transactions.init();
    }, 200);
});
