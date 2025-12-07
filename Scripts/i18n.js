// i18n.js - Système d'internationalisation (FR, EN, AR)

class I18n {
    constructor() {
        this.currentLanguage = localStorage.getItem('language') || 'fr';
        this.translations = this.loadTranslations();
        this.init();
    }

    init() {
        this.applyLanguage(this.currentLanguage);
        this.attachEventListeners();
    }

    loadTranslations() {
        return {
            fr: {
                // Login Page
                'login.subtitle': 'Connectez-vous à votre compte',
                'login.email': 'Adresse email',
                'login.password': 'Mot de passe',
                'login.remember': 'Se souvenir de moi',
                'login.submit': 'Se connecter',
                'login.demo': 'Comptes de démonstration :',
                'login.rights': 'Tous droits réservés',

                // Dashboard
                'dashboard.title': 'Tableau de bord',
                'dashboard.welcome': 'Bienvenue',
                'dashboard.overview': 'Vue d\'ensemble',
                
                // Navigation
                'nav.dashboard': 'Tableau de bord',
                'nav.products': 'Produits',
                'nav.categories': 'Catégories',
                'nav.orders': 'Commandes',
                'nav.customers': 'Clients',
                'nav.reviews': 'Avis',
                'nav.logout': 'Déconnexion',

                // Common
                'common.search': 'Rechercher...',
                'common.filter': 'Filtrer',
                'common.export': 'Exporter',
                'common.add': 'Ajouter',
                'common.edit': 'Modifier',
                'common.delete': 'Supprimer',
                'common.view': 'Voir',
                'common.save': 'Enregistrer',
                'common.cancel': 'Annuler',
                'common.confirm': 'Confirmer',
                'common.actions': 'Actions',
                'common.total': 'Total',
                'common.status': 'Statut',
                'common.date': 'Date',
                'common.price': 'Prix',
                'common.quantity': 'Quantité',
                'common.loading': 'Chargement...',
                'common.noData': 'Aucune donnée disponible',

                // KPI Cards
                'kpi.totalProducts': 'Total Produits',
                'kpi.totalOrders': 'Total Commandes',
                'kpi.totalRevenue': 'Revenu Total',
                'kpi.activeCustomers': 'Clients Actifs',
                'kpi.topProduct': 'Produit Populaire',
                'kpi.pendingOrders': 'Commandes en Attente',

                // Status
                'status.pending': 'En attente',
                'status.shipped': 'Expédié',
                'status.delivered': 'Livré',
                'status.cancelled': 'Annulé',

                // Messages
                'msg.confirmDelete': 'Êtes-vous sûr de vouloir supprimer cet élément ?',
                'msg.deleteSuccess': 'Élément supprimé avec succès',
                'msg.saveSuccess': 'Enregistré avec succès',
                'msg.updateSuccess': 'Mis à jour avec succès',
                'msg.error': 'Une erreur est survenue',

                // Categories Page
                'categories.title': 'Catégories',
                'categories.subtitle': 'Gérez vos catégories de produits',
                'categories.add': 'Ajouter',
                'categories.addCategory': 'Ajouter une catégorie',
                'categories.editCategory': 'Modifier la catégorie',
                'categories.name': 'Nom',
                'categories.description': 'Description',
                'categories.slug': 'Slug',
                'categories.products': 'Produits',
                'categories.id': 'ID',
                'categories.exportCSV': 'Export CSV',

                // Reviews Page
                'reviews.title': 'Avis Clients',
                'reviews.subtitle': 'Gérez les avis et évaluations',
                'reviews.id': 'ID',
                'reviews.customer': 'Client',
                'reviews.product': 'Produit',
                'reviews.rating': 'Note',
                'reviews.comment': 'Commentaire',
                'reviews.date': 'Date',
                'reviews.allRatings': 'Toutes les notes',

                // Customers Page
                'customers.title': 'Clients',
                'customers.subtitle': 'Gérez vos clients',
                'customers.id': 'ID',
                'customers.name': 'Nom',
                'customers.email': 'Email',
                'customers.phone': 'Téléphone',
                'customers.orders': 'Commandes',
                'customers.totalSpent': 'Total Dépensé',

                // Orders Page
                'orders.title': 'Commandes',
                'orders.subtitle': 'Gérez vos commandes',
                'orders.id': 'ID',
                'orders.customer': 'Client',
                'orders.amount': 'Montant',
                'orders.status': 'Statut',
                'orders.date': 'Date',
                'orders.allStatuses': 'Tous les statuts',

                // User Menu
                'user.profile': 'Profil',
                'user.settings': 'Paramètres',
                'user.logout': 'Déconnexion'
            },

            en: {
                // Login Page
                'login.subtitle': 'Sign in to your account',
                'login.email': 'Email address',
                'login.password': 'Password',
                'login.remember': 'Remember me',
                'login.submit': 'Sign in',
                'login.demo': 'Demo accounts:',
                'login.rights': 'All rights reserved',

                // Dashboard
                'dashboard.title': 'Dashboard',
                'dashboard.welcome': 'Welcome',
                'dashboard.overview': 'Overview',
                
                // Navigation
                'nav.dashboard': 'Dashboard',
                'nav.products': 'Products',
                'nav.categories': 'Categories',
                'nav.orders': 'Orders',
                'nav.customers': 'Customers',
                'nav.reviews': 'Reviews',
                'nav.logout': 'Logout',

                // Common
                'common.search': 'Search...',
                'common.filter': 'Filter',
                'common.export': 'Export',
                'common.add': 'Add',
                'common.edit': 'Edit',
                'common.delete': 'Delete',
                'common.view': 'View',
                'common.save': 'Save',
                'common.cancel': 'Cancel',
                'common.confirm': 'Confirm',
                'common.actions': 'Actions',
                'common.total': 'Total',
                'common.status': 'Status',
                'common.date': 'Date',
                'common.price': 'Price',
                'common.quantity': 'Quantity',
                'common.loading': 'Loading...',
                'common.noData': 'No data available',

                // KPI Cards
                'kpi.totalProducts': 'Total Products',
                'kpi.totalOrders': 'Total Orders',
                'kpi.totalRevenue': 'Total Revenue',
                'kpi.activeCustomers': 'Active Customers',
                'kpi.topProduct': 'Top Product',
                'kpi.pendingOrders': 'Pending Orders',

                // Status
                'status.pending': 'Pending',
                'status.shipped': 'Shipped',
                'status.delivered': 'Delivered',
                'status.cancelled': 'Cancelled',

                // Messages
                'msg.confirmDelete': 'Are you sure you want to delete this item?',
                'msg.deleteSuccess': 'Item deleted successfully',
                'msg.saveSuccess': 'Saved successfully',
                'msg.updateSuccess': 'Updated successfully',
                'msg.error': 'An error occurred',

                // Categories Page
                'categories.title': 'Categories',
                'categories.subtitle': 'Manage your product categories',
                'categories.add': 'Add',
                'categories.addCategory': 'Add Category',
                'categories.editCategory': 'Edit Category',
                'categories.name': 'Name',
                'categories.description': 'Description',
                'categories.slug': 'Slug',
                'categories.products': 'Products',
                'categories.id': 'ID',
                'categories.exportCSV': 'Export CSV',

                // Reviews Page
                'reviews.title': 'Customer Reviews',
                'reviews.subtitle': 'Manage reviews and ratings',
                'reviews.id': 'ID',
                'reviews.customer': 'Customer',
                'reviews.product': 'Product',
                'reviews.rating': 'Rating',
                'reviews.comment': 'Comment',
                'reviews.date': 'Date',
                'reviews.allRatings': 'All Ratings',

                // Customers Page
                'customers.title': 'Customers',
                'customers.subtitle': 'Manage your customers',
                'customers.id': 'ID',
                'customers.name': 'Name',
                'customers.email': 'Email',
                'customers.phone': 'Phone',
                'customers.orders': 'Orders',
                'customers.totalSpent': 'Total Spent',

                // Orders Page
                'orders.title': 'Orders',
                'orders.subtitle': 'Manage your orders',
                'orders.id': 'ID',
                'orders.customer': 'Customer',
                'orders.amount': 'Amount',
                'orders.status': 'Status',
                'orders.date': 'Date',
                'orders.allStatuses': 'All Statuses',

                // User Menu
                'user.profile': 'Profile',
                'user.settings': 'Settings',
                'user.logout': 'Logout'
            },

            ar: {
                // Login Page
                'login.subtitle': 'تسجيل الدخول إلى حسابك',
                'login.email': 'البريد الإلكتروني',
                'login.password': 'كلمة المرور',
                'login.remember': 'تذكرني',
                'login.submit': 'تسجيل الدخول',
                'login.demo': 'حسابات تجريبية:',
                'login.rights': 'جميع الحقوق محفوظة',

                // Dashboard
                'dashboard.title': 'لوحة التحكم',
                'dashboard.welcome': 'مرحبا',
                'dashboard.overview': 'نظرة عامة',
                
                // Navigation
                'nav.dashboard': 'لوحة التحكم',
                'nav.products': 'المنتجات',
                'nav.categories': 'الفئات',
                'nav.orders': 'الطلبات',
                'nav.customers': 'العملاء',
                'nav.reviews': 'التقييمات',
                'nav.logout': 'تسجيل الخروج',

                // Common
                'common.search': 'بحث...',
                'common.filter': 'تصفية',
                'common.export': 'تصدير',
                'common.add': 'إضافة',
                'common.edit': 'تعديل',
                'common.delete': 'حذف',
                'common.view': 'عرض',
                'common.save': 'حفظ',
                'common.cancel': 'إلغاء',
                'common.confirm': 'تأكيد',
                'common.actions': 'الإجراءات',
                'common.total': 'المجموع',
                'common.status': 'الحالة',
                'common.date': 'التاريخ',
                'common.price': 'السعر',
                'common.quantity': 'الكمية',
                'common.loading': 'جاري التحميل...',
                'common.noData': 'لا توجد بيانات متاحة',

                // KPI Cards
                'kpi.totalProducts': 'إجمالي المنتجات',
                'kpi.totalOrders': 'إجمالي الطلبات',
                'kpi.totalRevenue': 'إجمالي الإيرادات',
                'kpi.activeCustomers': 'العملاء النشطون',
                'kpi.topProduct': 'المنتج الأكثر مبيعا',
                'kpi.pendingOrders': 'الطلبات المعلقة',

                // Status
                'status.pending': 'قيد الانتظار',
                'status.shipped': 'تم الشحن',
                'status.delivered': 'تم التسليم',
                'status.cancelled': 'ملغى',

                // Messages
                'msg.confirmDelete': 'هل أنت متأكد من حذف هذا العنصر؟',
                'msg.deleteSuccess': 'تم حذف العنصر بنجاح',
                'msg.saveSuccess': 'تم الحفظ بنجاح',
                'msg.updateSuccess': 'تم التحديث بنجاح',
                'msg.error': 'حدث خطأ',

                // Categories Page
                'categories.title': 'الفئات',
                'categories.subtitle': 'إدارة فئات المنتجات',
                'categories.add': 'إضافة',
                'categories.addCategory': 'إضافة فئة',
                'categories.editCategory': 'تعديل الفئة',
                'categories.name': 'الاسم',
                'categories.description': 'الوصف',
                'categories.slug': 'الرابط',
                'categories.products': 'المنتجات',
                'categories.id': 'المعرف',
                'categories.exportCSV': 'تصدير CSV',

                // Reviews Page
                'reviews.title': 'آراء العملاء',
                'reviews.subtitle': 'إدارة التقييمات والآراء',
                'reviews.id': 'المعرف',
                'reviews.customer': 'العميل',
                'reviews.product': 'المنتج',
                'reviews.rating': 'التقييم',
                'reviews.comment': 'التعليق',
                'reviews.date': 'التاريخ',
                'reviews.allRatings': 'جميع التقييمات',

                // Customers Page
                'customers.title': 'العملاء',
                'customers.subtitle': 'إدارة عملائك',
                'customers.id': 'المعرف',
                'customers.name': 'الاسم',
                'customers.email': 'البريد الإلكتروني',
                'customers.phone': 'الهاتف',
                'customers.orders': 'الطلبات',
                'customers.totalSpent': 'إجمالي الإنفاق',

                // Orders Page
                'orders.title': 'الطلبات',
                'orders.subtitle': 'إدارة طلباتك',
                'orders.id': 'المعرف',
                'orders.customer': 'العميل',
                'orders.amount': 'المبلغ',
                'orders.status': 'الحالة',
                'orders.date': 'التاريخ',
                'orders.allStatuses': 'جميع الحالات',

                // User Menu
                'user.profile': 'الملف الشخصي',
                'user.settings': 'الإعدادات',
                'user.logout': 'تسجيل الخروج'
            }
        };
    }

    attachEventListeners() {
        const languageSelector = document.getElementById('languageSelector');
        
        if (languageSelector) {
            // Définir la langue actuelle
            languageSelector.value = this.currentLanguage;
            
            languageSelector.addEventListener('change', (e) => {
                this.changeLanguage(e.target.value);
            });
        }
    }

    changeLanguage(lang) {
        this.currentLanguage = lang;
        localStorage.setItem('language', lang);
        this.applyLanguage(lang);
    }

    applyLanguage(lang) {
        // Appliquer la direction RTL pour l'arabe
        const html = document.documentElement;
        const body = document.body;
        
        if (lang === 'ar') {
            html.setAttribute('dir', 'rtl');
            html.setAttribute('lang', 'ar');
            body?.classList.add('rtl');
            body?.classList.remove('ltr');
        } else {
            html.setAttribute('dir', 'ltr');
            html.setAttribute('lang', lang);
            body?.classList.add('ltr');
            body?.classList.remove('rtl');
        }

        // Traduire tous les éléments avec data-translate
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.translate(key);
            
            if (!translation || translation === key) return;
            
            // Gérer différents types d'éléments
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.type === 'submit' || element.type === 'button') {
                    element.value = translation;
                } else {
                    element.placeholder = translation;
                }
            } else if (element.tagName === 'OPTION') {
                // For options, update text but preserve value
                const value = element.value;
                element.textContent = translation;
                element.value = value;
            } else if (element.tagName === 'BUTTON') {
                // Préserver les icônes si elles existent
                const icon = element.querySelector('i');
                if (icon) {
                    element.innerHTML = icon.outerHTML + ' ' + translation;
                } else {
                    element.textContent = translation;
                }
            } else {
                element.textContent = translation;
            }
        });

        // Mettre à jour le sélecteur de langue
        const languageSelector = document.getElementById('languageSelector');
        if (languageSelector) {
            languageSelector.value = lang;
        }
    }

    translate(key) {
        const langTranslations = this.translations[this.currentLanguage];
        return langTranslations[key] || key;
    }

    // Méthode statique pour utilisation globale
    static t(key) {
        const lang = localStorage.getItem('language') || 'fr';
        const i18n = new I18n();
        return i18n.translate(key);
    }
}

// Initialiser i18n
document.addEventListener('DOMContentLoaded', () => {
    window.i18n = new I18n();
});

export { I18n };