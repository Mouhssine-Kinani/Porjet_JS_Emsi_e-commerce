// categories.js - Gestion CRUD des catégories

import { DataManager } from './dataManager.js';
import { AuthManager } from './auth.js';

class CategoriesManager {
    constructor() {
        this.dataManager = new DataManager();
        this.categories = [];
        this.currentCategoryId = null;
        this.init();
    }

    async init() {
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }

        await this.dataManager.loadAllData();
        this.categories = this.dataManager.getCategories();
        
        // Masquer les boutons pour les non-admins
        this.handleRoleBasedUI();
        
        this.renderTable();
        this.attachEventListeners();
    }

    handleRoleBasedUI() {
        const isAdmin = AuthManager.hasRole('admin');
        const addBtn = document.getElementById('addCategoryBtn');
        
        if (!isAdmin && addBtn) {
            addBtn.style.display = 'none';
        }
    }

    renderTable() {
        const tbody = document.getElementById('categoriesTableBody');
        const isAdmin = AuthManager.hasRole('admin');

        if (this.categories.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        <i class="fas fa-inbox text-4xl mb-4"></i>
                        <p class="text-lg">Aucune catégorie trouvée</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.categories.map(category => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">${category.id}</td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100">${category.name}</td>
                <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">${category.slug}</td>
                <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">${category.description}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm font-semibold">
                        ${category.productCount} produits
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="window.categoriesManager.viewCategory(${category.id})" class="text-blue-600 hover:text-blue-900 mx-1" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button onclick="window.categoriesManager.editCategory(${category.id})" class="text-yellow-600 hover:text-yellow-900 mx-1" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="window.categoriesManager.deleteCategory(${category.id})" class="text-red-600 hover:text-red-900 mx-1" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    attachEventListeners() {
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        document.getElementById('addCategoryBtn').addEventListener('click', () => {
            this.openModal();
        });

        document.getElementById('exportCSVBtn').addEventListener('click', () => {
            this.dataManager.exportToCSV(this.categories, 'categories');
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('categoryForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    handleSearch(query) {
        const filtered = this.categories.filter(cat => 
            cat.name.toLowerCase().includes(query.toLowerCase()) ||
            cat.description.toLowerCase().includes(query.toLowerCase())
        );
        
        const tbody = document.getElementById('categoriesTableBody');
        const isAdmin = AuthManager.hasRole('admin');
        tbody.innerHTML = filtered.map(category => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">${category.id}</td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100">${category.name}</td>
                <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">${category.slug}</td>
                <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">${category.description}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm font-semibold">
                        ${category.productCount} produits
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="window.categoriesManager.viewCategory(${category.id})" class="text-blue-600 hover:text-blue-900 mx-1">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button onclick="window.categoriesManager.editCategory(${category.id})" class="text-yellow-600 hover:text-yellow-900 mx-1">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="window.categoriesManager.deleteCategory(${category.id})" class="text-red-600 hover:text-red-900 mx-1">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    openModal(categoryId = null) {
        const modal = document.getElementById('categoryModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('categoryForm');
        
        form.reset();
        
        if (categoryId) {
            this.currentCategoryId = categoryId;
            const category = this.dataManager.getCategoryById(categoryId);
            
            modalTitle.textContent = 'Modifier la catégorie';
            document.getElementById('categoryId').value = category.id;
            document.getElementById('categoryName').value = category.name;
            document.getElementById('categoryDescription').value = category.description;
        } else {
            this.currentCategoryId = null;
            modalTitle.textContent = 'Ajouter une catégorie';
        }
        
        modal.classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('categoryModal').classList.add('hidden');
        this.currentCategoryId = null;
    }

    async handleFormSubmit() {
        const name = document.getElementById('categoryName').value;
        const description = document.getElementById('categoryDescription').value;

        const categoryData = {
            name: name,
            slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: description
        };

        try {
            if (this.currentCategoryId) {
                this.dataManager.updateCategory(this.currentCategoryId, categoryData);
                Swal.fire({
                    icon: 'success',
                    title: 'Modifié !',
                    text: 'La catégorie a été modifiée avec succès',
                    timer: 2000
                });
            } else {
                this.dataManager.createCategory(categoryData);
                Swal.fire({
                    icon: 'success',
                    title: 'Créé !',
                    text: 'La catégorie a été créée avec succès',
                    timer: 2000
                });
            }

            this.closeModal();
            this.categories = this.dataManager.getCategories();
            this.renderTable();

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Une erreur est survenue'
            });
        }
    }

    editCategory(id) {
        this.openModal(id);
    }

    async viewCategory(id) {
        const category = this.dataManager.getCategoryById(id);
        
        await Swal.fire({
            title: category.name,
            html: `
                <div class="text-left space-y-3">
                    <p><strong>Slug:</strong> ${category.slug}</p>
                    <p><strong>Description:</strong> ${category.description}</p>
                    <p><strong>Nombre de produits:</strong> ${category.productCount}</p>
                    <p><strong>Créé le:</strong> ${new Date(category.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
            `,
            width: '500px',
            confirmButtonText: 'Fermer',
            confirmButtonColor: '#10b981'
        });
    }

    async deleteCategory(id) {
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
            this.dataManager.deleteCategory(id);
            this.categories = this.dataManager.getCategories();
            
            Swal.fire({
                icon: 'success',
                title: 'Supprimé !',
                text: 'La catégorie a été supprimée',
                timer: 2000
            });

            this.renderTable();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.categoriesManager = new CategoriesManager();
});

export { CategoriesManager };