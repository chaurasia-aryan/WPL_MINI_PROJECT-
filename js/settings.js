/**
 * Settings.js - Handles data export, cleanup and account deletion
 */

const Settings = {
    init() {
        this.btnExport = document.getElementById('btn-export-csv');
        this.btnClear = document.getElementById('btn-clear-expenses');
        this.btnDelete = document.getElementById('btn-delete-account');

        if(this.btnExport) {
            this.btnExport.addEventListener('click', () => this.exportCSV());
        }

        if(this.btnClear) {
            this.btnClear.addEventListener('click', () => this.clearExpenses());
        }

        if(this.btnDelete) {
            this.btnDelete.addEventListener('click', () => this.deleteAccount());
        }

        this.budgetInput = document.getElementById('budget-input');
        this.btnSaveBudget = document.getElementById('btn-save-budget');
        if(this.budgetInput) {
            this.budgetInput.value = Storage.getBudget();
        }
        if(this.btnSaveBudget) {
            this.btnSaveBudget.addEventListener('click', () => this.saveBudget());
        }
    },

    saveBudget() {
        const val = parseFloat(this.budgetInput.value);
        if (isNaN(val) || val <= 0) {
            Storage.showToast('Please enter a valid budget amount.', 'danger');
            return;
        }
        Storage.setBudget(val);
        Storage.showToast(`Your monthly budget limit has been updated to ${Storage.formatCurrency(val)}.`, 'success');
    },

    exportCSV() {
        const expenses = Storage.getUserExpenses();
        const user = Storage.getCurrentUser();
        
        if (expenses.length === 0) {
            alert("You have no expenses to export.");
            return;
        }

        // CSV Header
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "userId,id,amount,category,date,description,paymentMethod\n";

        // Rows
        expenses.forEach(exp => {
            // Escape possible commas in description
            let desc = exp.description;
            if(desc.includes(',')) {
                desc = `"${desc}"`;
            }

            const row = [
                exp.userId,
                exp.id,
                exp.amount,
                exp.category,
                exp.date,
                desc,
                exp.paymentMethod || 'Unknown'
            ].join(",");

            csvContent += row + "\n";
        });

        // Trigger Download
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `expenses_${user.name.replace(/\s+/g,'_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    },

    clearExpenses() {
        if(confirm("Are you absolutely sure you want to delete all your expenses? This cannot be undone.")) {
            Storage.clearUserExpenses();
            alert("All expenses cleared successfully.");
        }
    },

    deleteAccount() {
        if(confirm("WARNING: This will permanently delete your account and all associated data. Continue?")) {
            const user = Storage.getCurrentUser();
            Storage.deleteUser(user.id);
            // Storage.deleteUser will auto-logout and redirect if implemented correctly, but just in case:
            window.location.href = 'login.html';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        Settings.init();
    }, 200);
});
