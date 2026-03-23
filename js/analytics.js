/**
 * analytics.js
 * Renders spending insights using Chart.js based on LocalStorage data.
 */

const AnalyticsApp = {
    init() {
        this.expenses = Storage.getUserExpenses();
        this.pieChartCtx = document.getElementById('expense-chart').getContext('2d');
        this.barChartCtx = document.getElementById('trend-chart').getContext('2d');
        
        if (this.expenses.length === 0) {
            this.showEmptyState();
            return;
        }

        // Set global Chart.js defaults
        Chart.defaults.font.family = 'Inter';
        Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#94a3b8';

        this.renderPieChart();
        this.renderBarChart();
    },

    showEmptyState() {
        [this.pieChartCtx.canvas, this.barChartCtx.canvas].forEach(canvas => {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#94a3b8';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('No data available to display.', canvas.width / 2, canvas.height / 2);
        });
    },

    renderPieChart() {
        // Aggregate totals by category
        const categoryTotals = {};
        this.expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + parseFloat(exp.amount);
        });

        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);
        
        // Tailwind-inspired aesthetic color palette
        const colors = ['#818cf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#2dd4bf', '#fb923c', '#ec4899'];

        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-main').trim() || '#334155';

        new Chart(this.pieChartCtx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                layout: {
                    padding: 10
                },
                plugins: {
                    legend: { 
                        position: 'right', 
                        labels: { 
                            color: textColor, 
                            usePointStyle: true, 
                            padding: 20 
                        } 
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        cornerRadius: 8,
                        titleFont: { size: 14 },
                        callbacks: {
                            label: function(context) {
                                return ` ${context.label}: ${Storage.formatCurrency(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
    },

    renderBarChart() {
        // Calculate the last 6 months totals
        const monthTotals = {};
        const monthLabels = [];
        const today = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthStr = d.toISOString().substring(0, 7); // YYYY-MM
            monthTotals[monthStr] = 0;
            monthLabels.push(d.toLocaleDateString('en-US', { month: 'short' }));
        }

        // Populate monthly totals
        this.expenses.forEach(exp => {
            const expMonth = exp.date.substring(0, 7);
            if (monthTotals[expMonth] !== undefined) {
                monthTotals[expMonth] += parseFloat(exp.amount);
            }
        });

        const baseColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#818cf8';
        const axisColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#e2e8f0';

        new Chart(this.barChartCtx, {
            type: 'bar',
            data: {
                labels: monthLabels,
                datasets: [{
                    label: 'Monthly Spend',
                    data: Object.values(monthTotals),
                    backgroundColor: baseColor,
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { 
                        beginAtZero: true,
                        grid: {
                            color: axisColor,
                            drawBorder: false
                        },
                        ticks: { padding: 10 }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { padding: 10 }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                return ` Total: ${Storage.formatCurrency(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    AnalyticsApp.init();
});
