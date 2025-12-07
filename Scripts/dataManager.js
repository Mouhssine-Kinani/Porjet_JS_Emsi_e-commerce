// dataManager.js - Gestionnaire centralisé des données avec localStorage et API

class DataManager {
    constructor() {
        this.apiUrl = 'https://fakestoreapi.com';
        this.dbUrl = '../JSON/DB.json';
        this.storageKeys = {
            products: 'shophub_products',
            categories: 'shophub_categories',
            orders: 'shophub_orders',
            customers: 'shophub_customers',
            reviews: 'shophub_reviews',
            dataLoaded: 'shophub_data_loaded'
        };
    }

    // ==================== INITIALIZATION ====================

    async loadAllData() {
        const isDataLoaded = localStorage.getItem(this.storageKeys.dataLoaded);

        if (!isDataLoaded) {
            console.log('Première charge: récupération des données...');
            await this.fetchInitialData();
        } else {
            console.log('Données chargées depuis localStorage');
        }
    }

    async fetchInitialData() {
        try {
            // 1. Charger les produits depuis FakeStoreAPI
            await this.loadProductsFromAPI();

            // 2. Charger les données initiales depuis DB.json
            const response = await fetch(this.dbUrl);
            const data = await response.json();

            // 3. Stocker les données initiales
            localStorage.setItem(this.storageKeys.customers, JSON.stringify(data.initialData.customers));
            localStorage.setItem(this.storageKeys.orders, JSON.stringify(data.initialData.orders));
            localStorage.setItem(this.storageKeys.reviews, JSON.stringify(data.initialData.reviews));

            // 4. Extraire les catégories des produits
            this.extractAndSaveCategories();

            // 5. Marquer comme chargé
            localStorage.setItem(this.storageKeys.dataLoaded, 'true');

            console.log('✅ Toutes les données ont été chargées avec succès');
        } catch (error) {
            console.error('❌ Erreur lors du chargement des données:', error);
        }
    }

    async loadProductsFromAPI() {
        try {
            const response = await fetch(`${this.apiUrl}/products`);
            const products = await response.json();
            
            // Ajouter des champs supplémentaires
            const enrichedProducts = products.map(product => ({
                ...product,
                stock: Math.floor(Math.random() * 100) + 10,
                sales: Math.floor(Math.random() * 500),
                createdAt: new Date().toISOString()
            }));

            localStorage.setItem(this.storageKeys.products, JSON.stringify(enrichedProducts));
            console.log(`✅ ${enrichedProducts.length} produits chargés depuis l'API`);
        } catch (error) {
            console.error('❌ Erreur lors du chargement des produits:', error);
        }
    }

    extractAndSaveCategories() {
        const products = this.getProducts();
        const categoriesSet = new Set();

        products.forEach(product => {
            categoriesSet.add(product.category);
        });

        const categories = Array.from(categoriesSet).map((name, index) => ({
            id: index + 1,
            name: name,
            slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: `Catégorie ${name}`,
            productCount: products.filter(p => p.category === name).length,
            createdAt: new Date().toISOString()
        }));

        localStorage.setItem(this.storageKeys.categories, JSON.stringify(categories));
        console.log(`✅ ${categories.length} catégories extraites`);
    }

    // ==================== GETTERS ====================

    getProducts() {
        const data = localStorage.getItem(this.storageKeys.products);
        return data ? JSON.parse(data) : [];
    }

    getProductById(id) {
        const products = this.getProducts();
        return products.find(p => p.id == id);
    }

    getCategories() {
        const data = localStorage.getItem(this.storageKeys.categories);
        return data ? JSON.parse(data) : [];
    }

    getCategoryById(id) {
        const categories = this.getCategories();
        return categories.find(c => c.id == id);
    }

    getOrders() {
        const data = localStorage.getItem(this.storageKeys.orders);
        return data ? JSON.parse(data) : [];
    }

    getOrderById(id) {
        const orders = this.getOrders();
        return orders.find(o => o.id == id);
    }

    getCustomers() {
        const data = localStorage.getItem(this.storageKeys.customers);
        return data ? JSON.parse(data) : [];
    }

    getCustomerById(id) {
        const customers = this.getCustomers();
        return customers.find(c => c.id == id);
    }

    getReviews() {
        const data = localStorage.getItem(this.storageKeys.reviews);
        return data ? JSON.parse(data) : [];
    }

    getReviewById(id) {
        const reviews = this.getReviews();
        return reviews.find(r => r.id == id);
    }

    // ==================== CREATE ====================

    createProduct(productData) {
        const products = this.getProducts();
        const newId = Math.max(...products.map(p => p.id), 0) + 1;
        
        const newProduct = {
            id: newId,
            ...productData,
            createdAt: new Date().toISOString()
        };

        products.push(newProduct);
        localStorage.setItem(this.storageKeys.products, JSON.stringify(products));
        
        // Mettre à jour les catégories
        this.extractAndSaveCategories();
        
        return newProduct;
    }

    createCategory(categoryData) {
        const categories = this.getCategories();
        const newId = Math.max(...categories.map(c => c.id), 0) + 1;
        
        const newCategory = {
            id: newId,
            ...categoryData,
            productCount: 0,
            createdAt: new Date().toISOString()
        };

        categories.push(newCategory);
        localStorage.setItem(this.storageKeys.categories, JSON.stringify(categories));
        
        return newCategory;
    }

    createOrder(orderData) {
        const orders = this.getOrders();
        const newId = Math.max(...orders.map(o => o.id), 0) + 1;
        
        const newOrder = {
            id: newId,
            ...orderData,
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        localStorage.setItem(this.storageKeys.orders, JSON.stringify(orders));
        
        return newOrder;
    }

    createCustomer(customerData) {
        const customers = this.getCustomers();
        const newId = Math.max(...customers.map(c => c.id), 0) + 1;
        
        const newCustomer = {
            id: newId,
            ...customerData,
            totalOrders: 0,
            totalSpent: 0,
            createdAt: new Date().toISOString()
        };

        customers.push(newCustomer);
        localStorage.setItem(this.storageKeys.customers, JSON.stringify(customers));
        
        return newCustomer;
    }

    createReview(reviewData) {
        const reviews = this.getReviews();
        const newId = Math.max(...reviews.map(r => r.id), 0) + 1;
        
        const newReview = {
            id: newId,
            ...reviewData,
            createdAt: new Date().toISOString()
        };

        reviews.push(newReview);
        localStorage.setItem(this.storageKeys.reviews, JSON.stringify(reviews));
        
        return newReview;
    }

    // ==================== UPDATE ====================

    updateProduct(id, updatedData) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id == id);
        
        if (index !== -1) {
            products[index] = {
                ...products[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKeys.products, JSON.stringify(products));
            
            // Mettre à jour les catégories si la catégorie a changé
            if (updatedData.category) {
                this.extractAndSaveCategories();
            }
            
            return products[index];
        }
        return null;
    }

    updateCategory(id, updatedData) {
        const categories = this.getCategories();
        const index = categories.findIndex(c => c.id == id);
        
        if (index !== -1) {
            categories[index] = {
                ...categories[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKeys.categories, JSON.stringify(categories));
            return categories[index];
        }
        return null;
    }

    updateOrder(id, updatedData) {
        const orders = this.getOrders();
        const index = orders.findIndex(o => o.id == id);
        
        if (index !== -1) {
            orders[index] = {
                ...orders[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKeys.orders, JSON.stringify(orders));
            return orders[index];
        }
        return null;
    }

    updateCustomer(id, updatedData) {
        const customers = this.getCustomers();
        const index = customers.findIndex(c => c.id == id);
        
        if (index !== -1) {
            customers[index] = {
                ...customers[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKeys.customers, JSON.stringify(customers));
            return customers[index];
        }
        return null;
    }

    updateReview(id, updatedData) {
        const reviews = this.getReviews();
        const index = reviews.findIndex(r => r.id == id);
        
        if (index !== -1) {
            reviews[index] = {
                ...reviews[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKeys.reviews, JSON.stringify(reviews));
            return reviews[index];
        }
        return null;
    }

    // ==================== DELETE ====================

    deleteProduct(id) {
        let products = this.getProducts();
        products = products.filter(p => p.id != id);
        localStorage.setItem(this.storageKeys.products, JSON.stringify(products));
        
        // Mettre à jour les catégories
        this.extractAndSaveCategories();
        
        return true;
    }

    deleteCategory(id) {
        let categories = this.getCategories();
        categories = categories.filter(c => c.id != id);
        localStorage.setItem(this.storageKeys.categories, JSON.stringify(categories));
        return true;
    }

    deleteOrder(id) {
        let orders = this.getOrders();
        orders = orders.filter(o => o.id != id);
        localStorage.setItem(this.storageKeys.orders, JSON.stringify(orders));
        return true;
    }

    deleteCustomer(id) {
        let customers = this.getCustomers();
        customers = customers.filter(c => c.id != id);
        localStorage.setItem(this.storageKeys.customers, JSON.stringify(customers));
        return true;
    }

    deleteReview(id) {
        let reviews = this.getReviews();
        reviews = reviews.filter(r => r.id != id);
        localStorage.setItem(this.storageKeys.reviews, JSON.stringify(reviews));
        return true;
    }

    // ==================== SEARCH & FILTER ====================

    searchProducts(query) {
        const products = this.getProducts();
        return products.filter(p => 
            p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.description.toLowerCase().includes(query.toLowerCase()) ||
            p.category.toLowerCase().includes(query.toLowerCase())
        );
    }

    filterProductsByCategory(category) {
        const products = this.getProducts();
        return products.filter(p => p.category === category);
    }

    filterOrdersByStatus(status) {
        const orders = this.getOrders();
        return orders.filter(o => o.status === status);
    }

    // ==================== RESET ====================

    async resetAllData() {
        // Supprimer toutes les données
        Object.values(this.storageKeys).forEach(key => {
            localStorage.removeItem(key);
        });

        // Recharger depuis l'API
        await this.fetchInitialData();
        
        console.log('✅ Données réinitialisées avec succès');
    }

    // ==================== EXPORT ====================

    exportToCSV(data, filename) {
        if (!data || data.length === 0) {
            alert('Aucune donnée à exporter');
            return;
        }

        // Obtenir les en-têtes
        const headers = Object.keys(data[0]);
        
        // Créer le contenu CSV
        let csv = headers.join(',') + '\n';
        
        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header];
                // Échapper les virgules et les guillemets
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            });
            csv += values.join(',') + '\n';
        });

        // Télécharger le fichier
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Synchroniser les commandes vers le format DB.json
    syncOrdersToDB() {
        const orders = this.getOrders();
        const customers = this.getCustomers();
        const reviews = this.getReviews();
        
        // Créer l'objet DB.json format
        const dbData = {
            users: JSON.parse(localStorage.getItem('users') || '[]'),
            initialData: {
                customers: customers,
                orders: orders,
                reviews: reviews
            }
        };
        
        // Créer un blob JSON et le télécharger
        const jsonString = JSON.stringify(dbData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `DB_updated_${new Date().toISOString().split('T')[0]}.json`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('✅ Données synchronisées - fichier DB.json téléchargé');
    }
}

export { DataManager };