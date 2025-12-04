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
                'msg.error': 'Une erreur est survenue'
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
                'msg.error': 'An error occurred'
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
                'msg.error': 'حدث خطأ'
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
        if (lang === 'ar') {
            html.setAttribute('dir', 'rtl');
            html.setAttribute('lang', 'ar');
        } else {
            html.setAttribute('dir', 'ltr');
            html.setAttribute('lang', lang);
        }

        // Traduire tous les éléments avec data-translate
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.translate(key);
            
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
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