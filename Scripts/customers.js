import { DataManager } from './dataManager.js';
import { AuthManager } from './auth.js';

class CustomersManager {
    constructor() {
        this.dataManager = new DataManager();
        this.customers = [];
        this.init();
    }

    async init() {
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }

        // Vérifier le rôle - seuls les admins peuvent accéder aux clients
        if (!AuthManager.hasRole('admin')) {
            Swal.fire({
                icon: 'error',
                title: 'Accès refusé',
                text: 'Vous n\'avez pas les permissions nécessaires pour accéder à cette page.',
                confirmButtonText: 'OK'
            }).then(() => {
                window.location.href = 'products.html';
            });
            return;
        }
        await this.dataManager.loadAllData();
        this.customers = this.dataManager.getCustomers();
        this.renderTable();
        this.attachEventListeners();
    }

    renderTable() {
        const tbody = document.getElementById('customersTableBody');
        tbody.innerHTML = this.customers.map(customer => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td class="px-6 py-4">${customer.id}</td>
                <td class="px-6 py-4 font-semibold">${customer.name}</td>
                <td class="px-6 py-4">${customer.email}</td>
                <td class="px-6 py-4">${customer.phone}</td>
                <td class="px-6 py-4"><span class="px-3 py-1 bg-blue-100 dark:bg-blue-900 rounded-full">${customer.totalOrders}</span></td>
                <td class="px-6 py-4 font-semibold text-green-600">$${customer.totalSpent.toFixed(2)}</td>
                <td class="px-6 py-4 text-right">
                    <button onclick="window.customersManager.viewCustomer(${customer.id})" class="text-blue-600 hover:text-blue-900 mx-1"><i class="fas fa-eye"></i></button>
                    <button onclick="window.customersManager.deleteCustomer(${customer.id})" class="text-red-600 hover:text-red-900 mx-1"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }

    attachEventListeners() {
        document.getElementById('searchInput').addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = this.dataManager.getCustomers().filter(c => 
                c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query)
            );
            this.customers = filtered;
            this.renderTable();
        });

        document.getElementById('exportCSVBtn').addEventListener('click', () => {
            this.dataManager.exportToCSV(this.customers, 'customers');
        });
    }

    async viewCustomer(id) {
        const customer = this.dataManager.getCustomerById(id);
        await Swal.fire({
            title: customer.name,
            html: `
                <div class="text-left space-y-2">
                    <p><strong>Email:</strong> ${customer.email}</p>
                    <p><strong>Téléphone:</strong> ${customer.phone}</p>
                    <p><strong>Adresse:</strong> ${customer.address}</p>
                    <p><strong>Total commandes:</strong> ${customer.totalOrders}</p>
                    <p><strong>Total dépensé:</strong> $${customer.totalSpent.toFixed(2)}</p>
                    <p><strong>Client depuis:</strong> ${new Date(customer.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
            `,
            width: '500px',
            confirmButtonColor: '#10b981'
        });
    }

    async deleteCustomer(id) {
        const result = await Swal.fire({
            title: 'Supprimer ce client ?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Supprimer'
        });

        if (result.isConfirmed) {
            this.dataManager.deleteCustomer(id);
            this.customers = this.dataManager.getCustomers();
            this.renderTable();
            Swal.fire({ icon: 'success', title: 'Supprimé', timer: 1500 });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.customersManager = new CustomersManager();
});

export { CustomersManager };