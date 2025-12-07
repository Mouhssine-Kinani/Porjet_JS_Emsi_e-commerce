// products.js - Gestion CRUD complète des produits avec POO

import { DataManager } from './dataManager.js';
import { AuthManager } from './auth.js';

class ProductsManager {
    constructor() {
        this.dataManager = new DataManager();
        this.products = [];
        this.filteredProducts = [];
        this.categories = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.sortColumn = null;
        this.sortOrder = 'asc';
        this.currentProductId = null;
        this.cart = this.loadCart();
        this.init();
    }

    async init() {
        // Vérifier l'authentification
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }

        await this.dataManager.loadAllData();
        this.products = this.dataManager.getProducts();
        this.categories = this.dataManager.getCategories();
        this.filteredProducts = [...this.products];
        
        // Masquer les boutons pour les non-admins
        this.handleRoleBasedUI();
        
        this.populateCategoryFilters();
        this.renderTable();
        this.renderPagination();
        this.renderCart();
        this.attachEventListeners();
    }

    loadCart() {
        const cartData = localStorage.getItem('shophub_cart');
        return cartData ? JSON.parse(cartData) : [];
    }

    saveCart() {
        localStorage.setItem('shophub_cart', JSON.stringify(this.cart));
        this.renderCart();
    }

    addToCart(productId, quantity = 1) {
        const product = this.dataManager.getProductById(productId);
        if (!product) return;

        const existingItem = this.cart.find(item => item.productId === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                productId: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                quantity: quantity
            });
        }

        this.saveCart();
        
        Swal.fire({
            icon: 'success',
            title: 'Ajouté au panier !',
            text: `${product.title} a été ajouté au panier`,
            timer: 1500,
            showConfirmButton: false
        });
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.saveCart();
    }

    updateCartQuantity(productId, quantity) {
        const item = this.cart.find(item => item.productId === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
            }
        }
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    renderCart() {
        const cartBtn = document.getElementById('cartBtn');
        const cartBadge = document.getElementById('cartBadge');
        const cartModal = document.getElementById('cartModal');
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        const cartCount = document.getElementById('cartCount');

        if (cartBtn) {
            cartBtn.style.display = 'flex';
        }

        if (cartBadge) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartBadge.textContent = totalItems;
            cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
        }

        if (cartCount) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
        }

        if (cartItems) {
            if (this.cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="text-center py-8 text-gray-500 dark:text-gray-400">
                        <i class="fas fa-shopping-cart text-4xl mb-4"></i>
                        <p>Votre panier est vide</p>
                    </div>
                `;
            } else {
                cartItems.innerHTML = this.cart.map(item => `
                    <div class="flex items-center space-x-4 p-4 border-b border-gray-200 dark:border-gray-700">
                        <img src="${item.image || 'https://via.placeholder.com/50'}" 
                             alt="${item.title}" 
                             class="w-16 h-16 object-cover rounded"
                             onerror="this.src='https://via.placeholder.com/50'">
                        <div class="flex-1">
                            <h4 class="font-semibold text-gray-800 dark:text-white">${item.title}</h4>
                            <p class="text-sm text-gray-600 dark:text-gray-400">$${item.price.toFixed(2)}</p>
                        </div>
                        <div class="flex items-center space-x-2">
                            <button onclick="window.productsManager.updateCartQuantity(${item.productId}, ${item.quantity - 1})" 
                                    class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600">
                                <i class="fas fa-minus text-xs"></i>
                            </button>
                            <span class="w-8 text-center font-semibold">${item.quantity}</span>
                            <button onclick="window.productsManager.updateCartQuantity(${item.productId}, ${item.quantity + 1})" 
                                    class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600">
                                <i class="fas fa-plus text-xs"></i>
                            </button>
                        </div>
                        <div class="text-right">
                            <p class="font-semibold text-green-600 dark:text-green-400">$${(item.price * item.quantity).toFixed(2)}</p>
                            <button onclick="window.productsManager.removeFromCart(${item.productId})" 
                                    class="text-red-600 hover:text-red-800 text-sm mt-1">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        }

        if (cartTotal) {
            cartTotal.textContent = `$${this.getCartTotal().toFixed(2)}`;
        }
    }

    async placeOrder() {
        if (this.cart.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Panier vide',
                text: 'Votre panier est vide'
            });
            return;
        }

        const currentUser = AuthManager.getCurrentUser();
        if (!currentUser) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Vous devez être connecté pour passer une commande'
            });
            return;
        }

        // Obtenir le client correspondant
        const customers = this.dataManager.getCustomers();
        let customer = customers.find(c => c.email === currentUser.email);

        if (!customer) {
            // Créer le client si nécessaire en utilisant la méthode statique
            // On doit créer une instance temporaire pour appeler ensureCustomerRecord
            const tempAuth = new AuthManager();
            tempAuth.ensureCustomerRecord(currentUser);
            const updatedCustomers = this.dataManager.getCustomers();
            customer = updatedCustomers.find(c => c.email === currentUser.email);
        }

        if (!customer) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Impossible de créer la commande'
            });
            return;
        }

        // Demander la méthode de paiement
        const { value: paymentMethod } = await Swal.fire({
            title: 'Méthode de paiement',
            input: 'select',
            inputOptions: {
                credit_card: 'Carte bancaire',
                paypal: 'PayPal',
                cash_on_delivery: 'Paiement à la livraison'
            },
            inputPlaceholder: 'Sélectionner une méthode',
            showCancelButton: true,
            confirmButtonText: 'Confirmer la commande',
            cancelButtonText: 'Annuler',
            inputValidator: (value) => {
                if (!value) {
                    return 'Veuillez sélectionner une méthode de paiement';
                }
            }
        });

        if (!paymentMethod) return;

        // Créer la commande
        const orderData = {
            customerId: customer.id,
            customerName: customer.name,
            items: this.cart.map(item => ({
                productId: item.productId,
                title: item.title,
                price: item.price,
                quantity: item.quantity
            })),
            totalAmount: this.getCartTotal(),
            status: 'pending',
            paymentMethod: paymentMethod
        };

        const newOrder = this.dataManager.createOrder(orderData);
        console.log('✅ Order created successfully:', newOrder);
        
        // Mettre à jour les statistiques du client
        customer.totalOrders = (customer.totalOrders || 0) + 1;
        customer.totalSpent = (customer.totalSpent || 0) + orderData.totalAmount;
        this.dataManager.updateCustomer(customer.id, {
            totalOrders: customer.totalOrders,
            totalSpent: customer.totalSpent
        });

        // Synchroniser avec DB.json format (télécharge le fichier mis à jour)
        this.dataManager.syncOrdersToDB();
        
        // Déclencher un événement pour mettre à jour le dashboard si ouvert
        window.dispatchEvent(new CustomEvent('ordersUpdated', { 
            detail: { 
                order: newOrder,
                orders: this.dataManager.getOrders()
            } 
        }));

        // Vider le panier
        this.cart = [];
        this.saveCart();

        Swal.fire({
            icon: 'success',
            title: 'Commande passée !',
            text: 'Votre commande a été créée avec succès',
            confirmButtonText: 'Voir mes commandes'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = 'orders.html';
            }
        });
    }

    handleRoleBasedUI() {
        const isAdmin = AuthManager.hasRole('admin');
        const addBtn = document.getElementById('addProductBtn');
        
        if (!isAdmin && addBtn) {
            addBtn.style.display = 'none';
        }
    }

    populateCategoryFilters() {
        // Remplir les filtres de catégories
        const categoryFilter = document.getElementById('categoryFilter');
        const productCategorySelect = document.getElementById('productCategory');

        this.categories.forEach(category => {
            // Pour le filtre
            const option1 = document.createElement('option');
            option1.value = category.name;
            option1.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
            categoryFilter.appendChild(option1);

            // Pour le formulaire
            const option2 = document.createElement('option');
            option2.value = category.name;
            option2.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
            productCategorySelect.appendChild(option2);
        });
    }

    renderTable() {
        const tbody = document.getElementById('productsTableBody');
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const paginatedProducts = this.filteredProducts.slice(start, end);
        const isAdmin = AuthManager.hasRole('admin');

        if (paginatedProducts.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        <i class="fas fa-inbox text-4xl mb-4"></i>
                        <p class="text-lg">Aucun produit trouvé</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = paginatedProducts.map(product => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    ${product.id}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <img src="${product.image || 'https://via.placeholder.com/50'}" 
                         alt="${product.title}" 
                         class="w-12 h-12 object-cover rounded"
                         onerror="this.src='https://via.placeholder.com/50'"
                    >
                </td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 max-w-xs truncate">
                    ${product.title}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600 dark:text-green-400">
                    $${product.price.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                        ${product.category}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    <span class="px-2 py-1 rounded-full ${product.stock > 20 ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : product.stock > 0 ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200' : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'}">
                        ${product.stock || 0}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="window.productsManager.viewProduct(${product.id})" 
                            class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mx-1"
                            title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button onclick="window.productsManager.editProduct(${product.id})" 
                            class="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300 mx-1"
                            title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="window.productsManager.deleteProduct(${product.id})" 
                            class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 mx-1"
                            title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                    ${product.stock > 0 ? `
                    <button onclick="window.productsManager.addToCart(${product.id})" 
                            class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mx-1"
                            title="Ajouter au panier">
                        <i class="fas fa-cart-plus"></i>
                    </button>
                    ` : `
                    <span class="text-gray-400 text-xs">Rupture de stock</span>
                    `}
                </td>
            </tr>
        `).join('');

        this.updatePaginationInfo();
    }

    renderPagination() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        const paginationControls = document.getElementById('paginationControls');

        if (totalPages <= 1) {
            paginationControls.innerHTML = '';
            return;
        }

        let html = `
            <button 
                onclick="window.productsManager.goToPage(${this.currentPage - 1})"
                ${this.currentPage === 1 ? 'disabled' : ''}
                class="px-3 py-1 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Afficher les pages
        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                (i >= this.currentPage - 1 && i <= this.currentPage + 1)
            ) {
                html += `
                    <button 
                        onclick="window.productsManager.goToPage(${i})"
                        class="px-3 py-1 rounded-lg ${i === this.currentPage ? 'bg-green-500 text-white' : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'}"
                    >
                        ${i}
                    </button>
                `;
            } else if (i === this.currentPage - 2 || i === this.currentPage + 2) {
                html += '<span class="px-2">...</span>';
            }
        }

        html += `
            <button 
                onclick="window.productsManager.goToPage(${this.currentPage + 1})"
                ${this.currentPage === totalPages ? 'disabled' : ''}
                class="px-3 py-1 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        paginationControls.innerHTML = html;
    }

    updatePaginationInfo() {
        const start = (this.currentPage - 1) * this.itemsPerPage + 1;
        const end = Math.min(start + this.itemsPerPage - 1, this.filteredProducts.length);
        
        document.getElementById('startItem').textContent = start;
        document.getElementById('endItem').textContent = end;
        document.getElementById('totalItems').textContent = this.filteredProducts.length;
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        if (page < 1 || page > totalPages) return;
        
        this.currentPage = page;
        this.renderTable();
        this.renderPagination();
    }

    attachEventListeners() {
        // Search
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', this.debounce((e) => {
            this.handleSearch(e.target.value);
        }, 300));

        // Category Filter
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.handleCategoryFilter(e.target.value);
        });

        // Items per page
        document.getElementById('itemsPerPage').addEventListener('change', (e) => {
            this.itemsPerPage = parseInt(e.target.value);
            this.currentPage = 1;
            this.renderTable();
            this.renderPagination();
        });

        // Add Product Button
        document.getElementById('addProductBtn').addEventListener('click', () => {
            this.openModal();
        });

        // Export CSV
        document.getElementById('exportCSVBtn').addEventListener('click', () => {
            this.exportToCSV();
        });

        // Modal Close
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeModal();
        });

        // Form Submit
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // Cart Button
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                document.getElementById('cartModal').classList.remove('hidden');
            });
        }

        // Close Cart Modal
        const closeCartModal = document.getElementById('closeCartModal');
        if (closeCartModal) {
            closeCartModal.addEventListener('click', () => {
                document.getElementById('cartModal').classList.add('hidden');
            });
        }

        // Place Order Button
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) {
            placeOrderBtn.addEventListener('click', () => {
                this.placeOrder();
            });
        }

        // Close modal when clicking outside
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.addEventListener('click', (e) => {
                if (e.target === cartModal) {
                    cartModal.classList.add('hidden');
                }
            });
        }

        // Sort columns
        document.querySelectorAll('[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                this.handleSort(th.dataset.sort);
            });
        });

        // Real-time validation
        ['productTitle', 'productPrice', 'productDescription', 'productCategory'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                this.validateField(id);
            });
        });
    }

    handleSearch(query) {
        if (!query) {
            this.filteredProducts = [...this.products];
        } else {
            this.filteredProducts = this.dataManager.searchProducts(query);
        }
        
        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
    }

    handleCategoryFilter(category) {
        if (!category) {
            this.filteredProducts = [...this.products];
        } else {
            this.filteredProducts = this.dataManager.filterProductsByCategory(category);
        }
        
        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
    }

    handleSort(column) {
        if (this.sortColumn === column) {
            this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortOrder = 'asc';
        }

        this.filteredProducts.sort((a, b) => {
            let aVal = a[column];
            let bVal = b[column];

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (this.sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        this.renderTable();
        
        // Update sort icons
        document.querySelectorAll('[data-sort] i').forEach(icon => {
            icon.className = 'fas fa-sort ml-1';
        });
        
        const activeIcon = document.querySelector(`[data-sort="${column}"] i`);
        activeIcon.className = `fas fa-sort-${this.sortOrder === 'asc' ? 'up' : 'down'} ml-1`;
    }

    openModal(productId = null) {
        const modal = document.getElementById('productModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('productForm');
        
        form.reset();
        this.clearErrors();
        
        if (productId) {
            this.currentProductId = productId;
            const product = this.dataManager.getProductById(productId);
            
            modalTitle.textContent = 'Modifier le produit';
            document.getElementById('productId').value = product.id;
            document.getElementById('productTitle').value = product.title;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productImage').value = product.image || '';
            document.getElementById('productStock').value = product.stock || 0;
        } else {
            this.currentProductId = null;
            modalTitle.textContent = 'Ajouter un produit';
        }
        
        modal.classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('productModal').classList.add('hidden');
        this.currentProductId = null;
    }

    validateField(fieldId) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(fieldId.replace('product', '').toLowerCase() + 'Error');
        let isValid = true;
        let errorMessage = '';

        switch(fieldId) {
            case 'productTitle':
                if (!field.value.trim()) {
                    errorMessage = 'Le titre est requis';
                    isValid = false;
                } else if (field.value.length < 3) {
                    errorMessage = 'Le titre doit contenir au moins 3 caractères';
                    isValid = false;
                }
                break;
            
            case 'productPrice':
                if (!field.value || parseFloat(field.value) <= 0) {
                    errorMessage = 'Le prix doit être supérieur à 0';
                    isValid = false;
                }
                break;
            
            case 'productDescription':
                if (!field.value.trim()) {
                    errorMessage = 'La description est requise';
                    isValid = false;
                } else if (field.value.length < 10) {
                    errorMessage = 'La description doit contenir au moins 10 caractères';
                    isValid = false;
                }
                break;
            
            case 'productCategory':
                if (!field.value) {
                    errorMessage = 'Veuillez sélectionner une catégorie';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            errorElement.textContent = errorMessage;
            errorElement.classList.remove('hidden');
            field.classList.add('border-red-500');
        } else {
            errorElement.classList.add('hidden');
            field.classList.remove('border-red-500');
        }

        return isValid;
    }

    clearErrors() {
        document.querySelectorAll('[id$="Error"]').forEach(error => {
            error.classList.add('hidden');
        });
        
        document.querySelectorAll('input, textarea, select').forEach(field => {
            field.classList.remove('border-red-500');
        });
    }

    async handleFormSubmit() {
        // Validate all fields
        const isValid = ['productTitle', 'productPrice', 'productDescription', 'productCategory']
            .every(id => this.validateField(id));

        if (!isValid) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur de validation',
                text: 'Veuillez corriger les erreurs dans le formulaire'
            });
            return;
        }

        const productData = {
            title: document.getElementById('productTitle').value,
            price: parseFloat(document.getElementById('productPrice').value),
            description: document.getElementById('productDescription').value,
            category: document.getElementById('productCategory').value,
            image: document.getElementById('productImage').value || 'https://via.placeholder.com/300',
            stock: parseInt(document.getElementById('productStock').value) || 0
        };

        try {
            if (this.currentProductId) {
                // Update
                this.dataManager.updateProduct(this.currentProductId, productData);
                
                Swal.fire({
                    icon: 'success',
                    title: 'Succès !',
                    text: 'Le produit a été modifié avec succès',
                    timer: 2000
                });
            } else {
                // Create
                this.dataManager.createProduct(productData);
                
                Swal.fire({
                    icon: 'success',
                    title: 'Succès !',
                    text: 'Le produit a été ajouté avec succès',
                    timer: 2000
                });
            }

            this.closeModal();
            this.products = this.dataManager.getProducts();
            this.filteredProducts = [...this.products];
            this.renderTable();
            this.renderPagination();

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Une erreur est survenue lors de l\'enregistrement'
            });
        }
    }

    editProduct(id) {
        this.openModal(id);
    }

    async viewProduct(id) {
        const product = this.dataManager.getProductById(id);
        
        await Swal.fire({
            title: product.title,
            html: `
                <div class="text-left">
                    <img src="${product.image}" alt="${product.title}" class="w-full max-h-64 object-contain rounded-lg mb-4 bg-gray-50 dark:bg-gray-700 p-4">
                    <p class="mb-2"><strong>Prix:</strong> ${product.price.toFixed(2)}</p>
                    <p class="mb-2"><strong>Catégorie:</strong> ${product.category}</p>
                    <p class="mb-2"><strong>Stock:</strong> ${product.stock || 0}</p>
                    <p class="mb-2"><strong>Description:</strong></p>
                    <p class="text-gray-600">${product.description}</p>
                    ${product.rating ? `
                        <p class="mt-2"><strong>Note:</strong> ${product.rating.rate}/5 (${product.rating.count} avis)</p>
                    ` : ''}
                </div>
            `,
            width: '600px',
            showCloseButton: true,
            confirmButtonText: 'Fermer',
            confirmButtonColor: '#10b981'
        });
    }

    async deleteProduct(id) {
        const result = await Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: "Cette action est irréversible !",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            this.dataManager.deleteProduct(id);
            this.products = this.dataManager.getProducts();
            this.filteredProducts = [...this.products];
            
            Swal.fire({
                icon: 'success',
                title: 'Supprimé !',
                text: 'Le produit a été supprimé avec succès',
                timer: 2000
            });

            this.renderTable();
            this.renderPagination();
        }
    }

    exportToCSV() {
        this.dataManager.exportToCSV(this.filteredProducts, 'products');
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialiser
document.addEventListener('DOMContentLoaded', () => {
    window.productsManager = new ProductsManager();
});

export { ProductsManager };