/**
 * Dashboard.js - Aggregates expense data for the dashboard
 */

const Dashboard = {
    // Colors for specific categories matching badges
    categoryColors: {
        'Food': '#ef4444',
        'Travel': '#4f46e5',
        'Shopping': '#db2777',
        'Bills': '#ea580c',
        'Entertainment': '#10b981',
        'Other': '#64748b'
    },

    init() {
        this.renderStats();
    },

    renderStats() {
        const expenses = Storage.getUserExpenses();
        
        if (expenses.length === 0) {
            document.getElementById('dash-top-cat').textContent = 'No Data';
            document.getElementById('category-bars').innerHTML = '<p class="text-muted text-center mt-4">Add some expenses to see your breakdown.</p>';
            return;
        }

        // 1. Calculate Highlights
        let total = 0;
        let monthTotal = 0;
        const categoryMap = {};
        
        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7);

        expenses.forEach(exp => {
            const amount = parseFloat(exp.amount) || 0;
            total += amount;
            
            if (exp.date.startsWith(thisMonth)) {
                monthTotal += amount;
            }

            // Map categories
            if (!categoryMap[exp.category]) {
                categoryMap[exp.category] = 0;
            }
            categoryMap[exp.category] += amount;
        });

        const avg = total / expenses.length;
        
        // Find top category
        let topCategory = 'Other';
        let topCatAmount = 0;
        for (const [cat, amt] of Object.entries(categoryMap)) {
            if (amt > topCatAmount) {
                topCatAmount = amt;
                topCategory = cat;
            }
        }

        // Apply highlights
        document.getElementById('dash-total').textContent = Storage.formatCurrency(total);
        document.getElementById('dash-month').textContent = Storage.formatCurrency(monthTotal);
        document.getElementById('dash-avg').textContent = Storage.formatCurrency(avg);
        document.getElementById('dash-top-cat').textContent = topCategory;

        // 2. Render Category Progress Bars
        const catContainer = document.getElementById('category-bars');
        catContainer.innerHTML = '';
        
        // Sort categories by expenditure
        const sortedCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);

        sortedCategories.forEach(([category, amount]) => {
            const percent = ((amount / total) * 100).toFixed(1);
            const color = this.categoryColors[category] || this.categoryColors['Other'];
            
            const html = `
                <div class="category-bar-wrapper">
                    <div class="category-header">
                        <span>${category}</span>
                        <span>${Storage.formatCurrency(amount)} (${percent}%)</span>
                    </div>
                    <div class="progress-bg">
                        <div class="progress-fill" style="width: ${percent}%; background-color: ${color}"></div>
                    </div>
                </div>
            `;
            catContainer.innerHTML += html;
        });

        // 3. Render Top 4 Recent
        const recentList = document.getElementById('dash-recent-list');
        expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
        const recent = expenses.slice(0, 4);
        
        recentList.innerHTML = '';
        recent.forEach(exp => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="font-weight: 500">${exp.description}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted)">${Storage.formatDate(exp.date)}</div>
                </td>
                <td style="text-align: right; font-weight: 600; color: var(--danger)">
                    -${Storage.formatCurrency(exp.amount)}
                </td>
            `;
            recentList.appendChild(tr);
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        Dashboard.init();
    }, 200);
});
