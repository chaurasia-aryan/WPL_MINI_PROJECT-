/**
 * Analytics.js - Draws HTML5 Canvas charts manually without libraries
 */

const Analytics = {
    categoryColors: {
        'Food': '#ef4444',
        'Travel': '#4f46e5',
        'Shopping': '#db2777',
        'Bills': '#ea580c',
        'Entertainment': '#10b981',
        'Other': '#64748b'
    },

    init() {
        this.expenses = Storage.getUserExpenses();
        this.drawCategoryPieChart();
        this.drawMonthlyBarChart();
    },

    drawCategoryPieChart() {
        const canvas = document.getElementById('categoryChart');
        const emptyMsg = document.getElementById('categoryChartEmpty');
        const legend = document.getElementById('categoryLegend');
        
        if (!canvas) return;
        
        if (this.expenses.length === 0) {
            canvas.style.display = 'none';
            emptyMsg.classList.remove('d-none');
            return;
        }

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const radius = Math.min(width, height) / 2 - 10;
        const centerX = width / 2;
        const centerY = height / 2;

        // Group by category
        const sums = {};
        let total = 0;
        this.expenses.forEach(e => {
            const amt = parseFloat(e.amount);
            sums[e.category] = (sums[e.category] || 0) + amt;
            total += amt;
        });

        // Draw Pie
        let startAngle = 0;
        legend.innerHTML = '';
        
        for (const [category, amount] of Object.entries(sums)) {
            const sliceAngle = (amount / total) * 2 * Math.PI;
            const color = this.categoryColors[category] || this.categoryColors['Other'];

            ctx.beginPath();
            ctx.fillStyle = color;
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();
            
            // Add slight separation line
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();

            startAngle += sliceAngle;

            // Build legend
            const percent = Math.round((amount / total) * 100);
            legend.innerHTML += `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${color}"></div>
                    <span>${category} (${percent}%)</span>
                </div>
            `;
        }
        
        // Make it a donut chart
        ctx.beginPath();
        ctx.fillStyle = '#ffffff'; // match card background
        ctx.arc(centerX, centerY, radius * 0.6, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw total text in middle
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Total', centerX, centerY - 10);
        
        ctx.font = 'bold 18px Inter, sans-serif';
        ctx.fillText(Storage.formatCurrency(total), centerX, centerY + 15);
    },

    drawMonthlyBarChart() {
        const canvas = document.getElementById('trendChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;

        // Group data by last 6 months
        const groups = {};
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        // Generate last 6 months keys
        const labels = [];
        const chartData = [];
        
        const d = new Date();
        for (let i = 5; i >= 0; i--) {
            const temp = new Date(d.getFullYear(), d.getMonth() - i, 1);
            const key = `${temp.getFullYear()}-${String(temp.getMonth() + 1).padStart(2, '0')}`;
            groups[key] = 0;
            labels.push(monthNames[temp.getMonth()]);
        }

        // Fill data
        this.expenses.forEach(e => {
            const monthKey = e.date.substring(0, 7); // YYYY-MM
            if (groups[monthKey] !== undefined) {
                groups[monthKey] += parseFloat(e.amount);
            }
        });

        for (const key in groups) {
            chartData.push(groups[key]);
        }

        const maxVal = Math.max(...chartData, 100); // ensure at least 100 scale

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw axes
        ctx.beginPath();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.moveTo(padding, 0);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width, height - padding);
        ctx.stroke();

        // Draw bars
        const barWidth = 30;
        const spacing = (width - padding * 2) / 6;

        ctx.fillStyle = '#6366f1'; // Primary color
        ctx.textAlign = 'center';
        ctx.font = '12px Inter, sans-serif';

        for (let i = 0; i < 6; i++) {
            const val = chartData[i];
            const barHeight = (val / maxVal) * (height - padding * 2);
            
            const x = padding + spacing * i + (spacing - barWidth) / 2;
            const y = height - padding - barHeight;

            // Draw bar with gradient
            const grd = ctx.createLinearGradient(0, y, 0, height - padding);
            grd.addColorStop(0, '#6366f1');
            grd.addColorStop(1, '#8b5cf6');
            ctx.fillStyle = grd;
            
            // Round corners for top
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
            ctx.fill();

            // Label X
            ctx.fillStyle = '#64748b';
            ctx.fillText(labels[i], x + barWidth / 2, height - padding + 20);
            
            // Value text (only if > 0)
            if (val > 0) {
                ctx.fillText(Storage.formatCurrency(val), x + barWidth / 2, y - 10);
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        Analytics.init();
    }, 200);
});
