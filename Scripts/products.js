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
        
        this.populateCategoryFilters();
        this.renderTable();
        this.renderPagination();
        this.attachEventListeners();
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
        this.renderCardView(); // Add this line to render cards
        const tbody = document.getElementById('productsTableBody');
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const paginatedProducts = this.filteredProducts.slice(start, end);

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
    // Add this method to the ProductsManager class
renderCardView() {
    const productsGrid = document.getElementById('productsGrid');
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const paginatedProducts = this.filteredProducts.slice(start, end);

    if (paginatedProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="col-span-2 text-center py-12">
                <i class="fas fa-inbox text-4xl mb-4 text-gray-400"></i>
                <p class="text-lg text-gray-500 dark:text-gray-400">Aucun produit trouvé</p>
            </div>
        `;
        return;
    }

    productsGrid.innerHTML = paginatedProducts.map(product => {
        const stockClass = product.stock > 20 ? 'stock-high' : 
                         product.stock > 0 ? 'stock-medium' : 'stock-low';
        
        return `
            <div class="product-card dark:bg-gray-800">
                <div class="product-image-container">
                    <img src="${product.image || 'https://via.placeholder.com/300'}" 
                         alt="${product.title}"
                         class="product-image">
                    <div class="absolute top-2 right-2 flex space-x-1">
                        <button onclick="window.productsManager.viewProduct(${product.id})" 
                                class="p-2 bg-white/90 rounded-full text-blue-600 hover:bg-blue-50">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="window.productsManager.editProduct(${product.id})" 
                                class="p-2 bg-white/90 rounded-full text-yellow-600 hover:bg-yellow-50">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="window.productsManager.deleteProduct(${product.id})" 
                                class="p-2 bg-white/90 rounded-full text-red-600 hover:bg-red-50">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="product-details dark:bg-gray-800">
                    <h3 class="product-title dark:text-white">${product.title}</h3>
                    <span class="product-category">${product.category}</span>
                    <div class="product-footer">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <span class="product-stock ${stockClass}">
                            ${product.stock || 0} en stock
                        </span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}


}

// Initialiser
document.addEventListener('DOMContentLoaded', () => {
    window.productsManager = new ProductsManager();
});

export { ProductsManager };