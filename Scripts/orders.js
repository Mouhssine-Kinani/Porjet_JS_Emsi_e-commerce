// orders.js - Gestion CRUD des commandes

import { DataManager } from './dataManager.js';
import { AuthManager } from './auth.js';

class OrdersManager {
    constructor() {
        this.dataManager = new DataManager();
        this.orders = [];
        this.currentOrderId = null;
        this.init();
    }

    async init() {
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }

        await this.dataManager.loadAllData();
        
        // Filtrer les commandes selon le rôle
        const currentUser = AuthManager.getCurrentUser();
        const allOrders = this.dataManager.getOrders();
        
        if (AuthManager.hasRole('admin')) {
            // Admins voient toutes les commandes
            this.orders = allOrders;
        } else {
            // Les utilisateurs normaux voient seulement leurs commandes
            // Filtrer par email du client (les commandes ont customerName qui correspond au nom du client)
            // On cherche le client correspondant à l'utilisateur par email
            const customers = this.dataManager.getCustomers();
            const userCustomer = customers.find(c => c.email === currentUser.email);
            
            if (userCustomer) {
                // Filtrer les commandes par customerId du client trouvé
                this.orders = allOrders.filter(order => order.customerId === userCustomer.id);
            } else {
                // Si aucun client trouvé, pas de commandes
                this.orders = [];
            }
        }
        
        this.renderTable();
        this.attachEventListeners();
    }

    getStatusColor(status) {
        const colors = {
            pending: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
            shipped: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
            delivered: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
            cancelled: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    }

    getStatusLabel(status) {
        const labels = {
            pending: 'En attente',
            shipped: 'Expédié',
            delivered: 'Livré',
            cancelled: 'Annulé'
        };
        return labels[status] || status;
    }

    renderTable() {
        const tbody = document.getElementById('ordersTableBody');
        const isAdmin = AuthManager.hasRole('admin');

        if (this.orders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        <i class="fas fa-inbox text-4xl mb-4"></i>
                        <p class="text-lg">Aucune commande trouvée</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.orders.map(order => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    #${order.id}
                </td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                    ${order.customerName}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600 dark:text-green-400">
                    $${order.totalAmount.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-3 py-1 rounded-full text-xs font-semibold ${this.getStatusColor(order.status)}">
                        ${this.getStatusLabel(order.status)}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    ${new Date(order.createdAt).toLocaleDateString('fr-FR')}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="window.ordersManager.viewOrder(${order.id})" 
                            class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mx-1"
                            title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button onclick="window.ordersManager.updateStatus(${order.id})" 
                            class="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300 mx-1"
                            title="Changer le statut">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="window.ordersManager.deleteOrder(${order.id})" 
                            class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 mx-1"
                            title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : `
                    ${order.status === 'pending' ? `
                    <button onclick="window.ordersManager.cancelOrder(${order.id})" 
                            class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 mx-1"
                            title="Annuler la commande">
                        <i class="fas fa-times-circle"></i>
                    </button>
                    ` : ''}
                    `}
                </td>
            </tr>
        `).join('');
    }

    attachEventListeners() {
        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Status Filter
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.handleStatusFilter(e.target.value);
            });
        }

        // Export CSV
        document.getElementById('exportCSVBtn').addEventListener('click', () => {
            this.dataManager.exportToCSV(this.orders, 'orders');
        });
    }

    handleSearch(query) {
        const currentUser = AuthManager.getCurrentUser();
        const isAdmin = AuthManager.hasRole('admin');
        let allOrders = this.dataManager.getOrders();
        
        // Filtrer par rôle si non-admin
        if (!isAdmin) {
            const customers = this.dataManager.getCustomers();
            const userCustomer = customers.find(c => c.email === currentUser.email);
            if (userCustomer) {
                allOrders = allOrders.filter(order => order.customerId === userCustomer.id);
            } else {
                allOrders = [];
            }
        }
        
        if (!query) {
            this.orders = allOrders;
        } else {
            this.orders = allOrders.filter(order => 
                order.customerName.toLowerCase().includes(query.toLowerCase()) ||
                order.id.toString().includes(query)
            );
        }
        this.renderTable();
    }

    handleStatusFilter(status) {
        const currentUser = AuthManager.getCurrentUser();
        const isAdmin = AuthManager.hasRole('admin');
        let allOrders = this.dataManager.getOrders();
        
        // Filtrer par rôle si non-admin
        if (!isAdmin) {
            const customers = this.dataManager.getCustomers();
            const userCustomer = customers.find(c => c.email === currentUser.email);
            if (userCustomer) {
                allOrders = allOrders.filter(order => order.customerId === userCustomer.id);
            } else {
                allOrders = [];
            }
        }
        
        if (!status) {
            this.orders = allOrders;
        } else {
            this.orders = allOrders.filter(order => order.status === status);
        }
        this.renderTable();
    }

    async viewOrder(id) {
        const order = this.dataManager.getOrderById(id);
        
        const itemsList = order.items.map(item => `
            <li class="flex justify-between py-2 border-b">
                <span>${item.title} x${item.quantity}</span>
                <span class="font-semibold">$${(item.price * item.quantity).toFixed(2)}</span>
            </li>
        `).join('');

        await Swal.fire({
            title: `Commande #${order.id}`,
            html: `
                <div class="text-left space-y-3">
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p class="mb-2"><strong>Client:</strong> ${order.customerName}</p>
                        <p class="mb-2"><strong>Statut:</strong> 
                            <span class="px-3 py-1 rounded-full text-xs ${this.getStatusColor(order.status)}">
                                ${this.getStatusLabel(order.status)}
                            </span>
                        </p>
                        <p class="mb-2"><strong>Méthode de paiement:</strong> ${this.getPaymentMethodLabel(order.paymentMethod)}</p>
                        <p class="mb-2"><strong>Date de commande:</strong> ${new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                        ${order.deliveredAt ? `<p class="mb-2"><strong>Date de livraison:</strong> ${new Date(order.deliveredAt).toLocaleDateString('fr-FR')}</p>` : ''}
                    </div>
                    
                    <div>
                        <p class="font-semibold mb-2">Articles commandés:</p>
                        <ul class="space-y-1">
                            ${itemsList}
                        </ul>
                    </div>
                    
                    <div class="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
                        <p class="text-lg font-bold text-green-800 dark:text-green-200">
                            Total: $${order.totalAmount.toFixed(2)}
                        </p>
                    </div>
                </div>
            `,
            width: '700px',
            showCloseButton: true,
            confirmButtonText: 'Fermer',
            confirmButtonColor: '#10b981'
        });
    }

    getPaymentMethodLabel(method) {
        const labels = {
            credit_card: 'Carte bancaire',
            paypal: 'PayPal',
            cash_on_delivery: 'Paiement à la livraison'
        };
        return labels[method] || method;
    }

    async updateStatus(id) {
        const order = this.dataManager.getOrderById(id);
        
        const { value: status } = await Swal.fire({
            title: 'Changer le statut de la commande',
            html: `<p class="mb-4 text-gray-600">Commande #${order.id} - ${order.customerName}</p>`,
            input: 'select',
            inputOptions: {
                pending: 'En attente',
                shipped: 'Expédié',
                delivered: 'Livré',
                cancelled: 'Annulé'
            },
            inputValue: order.status,
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Mettre à jour',
            cancelButtonText: 'Annuler',
            inputValidator: (value) => {
                if (!value) {
                    return 'Veuillez sélectionner un statut';
                }
            }
        });

        if (status) {
            const updateData = { status };
            
            // Ajouter la date de livraison si le statut est "delivered"
            if (status === 'delivered') {
                updateData.deliveredAt = new Date().toISOString();
            }
            
            // Ajouter la date d'expédition si le statut est "shipped"
            if (status === 'shipped' && !order.shippedAt) {
                updateData.shippedAt = new Date().toISOString();
            }

            this.dataManager.updateOrder(id, updateData);
            
            // Sauvegarder dans DB.json format
            this.dataManager.syncOrdersToDB();
            
            // Recharger les commandes filtrées
            const currentUser = AuthManager.getCurrentUser();
            const isAdmin = AuthManager.hasRole('admin');
            const allOrders = this.dataManager.getOrders();
            
            if (isAdmin) {
                this.orders = allOrders;
            } else {
                const customers = this.dataManager.getCustomers();
                const userCustomer = customers.find(c => c.email === currentUser.email);
                if (userCustomer) {
                    this.orders = allOrders.filter(order => order.customerId === userCustomer.id);
                } else {
                    this.orders = [];
                }
            }
            
            this.renderTable();
            
            Swal.fire({
                icon: 'success',
                title: 'Statut mis à jour !',
                text: `La commande est maintenant : ${this.getStatusLabel(status)}`,
                timer: 2000,
                showConfirmButton: false
            });
        }
    }

    async cancelOrder(id) {
        const order = this.dataManager.getOrderById(id);
        
        if (!order) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Commande introuvable'
            });
            return;
        }

        if (order.status !== 'pending') {
            Swal.fire({
                icon: 'warning',
                title: 'Impossible d\'annuler',
                text: 'Seules les commandes en attente peuvent être annulées'
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Annuler cette commande ?',
            html: `
                <p class="text-gray-600">Commande #${order.id}</p>
                <p class="text-sm text-gray-500">Montant: $${order.totalAmount.toFixed(2)}</p>
                <p class="font-semibold text-red-600 mt-2">Cette action est irréversible !</p>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Oui, annuler !',
            cancelButtonText: 'Non'
        });

        if (result.isConfirmed) {
            // Mettre à jour le statut à "cancelled"
            this.dataManager.updateOrder(id, { 
                status: 'cancelled',
                cancelledAt: new Date().toISOString()
            });
            
            // Sauvegarder dans DB.json format
            this.dataManager.syncOrdersToDB();
            
            // Recharger les commandes filtrées
            const currentUser = AuthManager.getCurrentUser();
            const isAdmin = AuthManager.hasRole('admin');
            const allOrders = this.dataManager.getOrders();
            
            if (isAdmin) {
                this.orders = allOrders;
            } else {
                const customers = this.dataManager.getCustomers();
                const userCustomer = customers.find(c => c.email === currentUser.email);
                if (userCustomer) {
                    this.orders = allOrders.filter(order => order.customerId === userCustomer.id);
                } else {
                    this.orders = [];
                }
            }
            
            this.renderTable();
            
            Swal.fire({
                icon: 'success',
                title: 'Commande annulée !',
                text: 'Votre commande a été annulée avec succès',
                timer: 2000,
                showConfirmButton: false
            });
        }
    }

    async deleteOrder(id) {
        const order = this.dataManager.getOrderById(id);
        
        const result = await Swal.fire({
            title: 'Supprimer cette commande ?',
            html: `
                <p class="text-gray-600">Commande #${order.id}</p>
                <p class="text-sm text-gray-500">Client: ${order.customerName}</p>
                <p class="font-semibold text-red-600 mt-2">Cette action est irréversible !</p>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            this.dataManager.deleteOrder(id);
            this.orders = this.dataManager.getOrders();
            this.renderTable();
            
            Swal.fire({
                icon: 'success',
                title: 'Supprimé !',
                text: 'La commande a été supprimée avec succès',
                timer: 2000,
                showConfirmButton: false
            });
        }
    }
}

// Initialiser
document.addEventListener('DOMContentLoaded', () => {
    window.ordersManager = new OrdersManager();
});

export { OrdersManager };