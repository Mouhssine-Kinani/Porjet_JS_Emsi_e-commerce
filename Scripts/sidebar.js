// sidebar.js - Logique du menu latéral

import { AuthManager } from './auth.js';

class Sidebar {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.menuToggle = document.getElementById('menuToggle');
        this.isOpen = false;
        this.init();
    }

    init() {
        this.setActiveMenuItem();
        this.handleRoleBasedUI();
        this.attachEventListeners();
        this.handleResize();
        // Close sidebar by default on mobile
        if (window.innerWidth <= 1010) {
            this.closeSidebar();
        }
    }

    handleRoleBasedUI() {
        if (!AuthManager.isAuthenticated()) {
            return;
        }
        
        const isAdmin = AuthManager.hasRole('admin');
        
        if (!isAdmin) {
            // Hide dashboard link
            const dashboardLink = this.sidebar.querySelector('a[href="dashboard.html"]');
            if (dashboardLink) {
                dashboardLink.closest('li').style.display = 'none';
            }
            
            // Hide customers link
            const customersLink = this.sidebar.querySelector('a[href="customers.html"]');
            if (customersLink) {
                customersLink.closest('li').style.display = 'none';
            }
        }
    }

    setActiveMenuItem() {
        // Obtenir le nom de la page actuelle
        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        
        // Trouver tous les liens du sidebar
        const menuLinks = this.sidebar.querySelectorAll('a');
        
        menuLinks.forEach(link => {
            const href = link.getAttribute('href');
            
            // Retirer les classes active de tous les liens
            link.classList.remove('bg-green-50', 'dark:bg-green-900', 'text-green-600', 'dark:text-green-400', 'font-semibold');
            link.classList.add('text-gray-700', 'dark:text-gray-300');
            
            // Ajouter la classe active au lien correspondant
            if (href === currentPage || (currentPage === '' && href === 'dashboard.html')) {
                link.classList.remove('text-gray-700', 'dark:text-gray-300');
                link.classList.add('bg-green-50', 'dark:bg-green-900', 'text-green-600', 'dark:text-green-400', 'font-semibold', 'active');
            }
        });
    }

    attachEventListeners() {
        // Toggle mobile menu
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Fermer le sidebar en cliquant en dehors (mobile uniquement)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1010) {
                if (!this.sidebar.contains(e.target) && !this.menuToggle.contains(e.target)) {
                    if (this.isOpen) {
                        this.closeSidebar();
                    }
                }
            }
        });

        // Animation au survol des items
        const menuLinks = this.sidebar.querySelectorAll('a, button');
        menuLinks.forEach(link => {
            link.addEventListener('mouseenter', (e) => {
                this.animateMenuItem(e.target);
            });
        });

        // Gérer le redimensionnement de la fenêtre
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    toggleSidebar() {
        if (window.innerWidth <= 1010) {
            this.isOpen = !this.isOpen;
            if (this.isOpen) {
                this.sidebar.classList.add('show');
                document.body.style.overflow = 'hidden';
                this.menuToggle.querySelector('i').classList.replace('fa-bars', 'fa-times');
            } else {
                this.sidebar.classList.remove('show');
                document.body.style.overflow = '';
                this.menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            }
        }
    }

    closeSidebar() {
        if (window.innerWidth <= 1010) {
            this.isOpen = false;
            this.sidebar.classList.remove('show');
            document.body.style.overflow = '';
            if (this.menuToggle) {
                const icon = this.menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.replace('fa-times', 'fa-bars');
                }
            }
        }
    }

    openSidebar() {
        this.sidebar.classList.remove('-translate-x-full');
        
        if (this.menuToggle) {
            const icon = this.menuToggle.querySelector('i');
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        }
    }

    handleResize() {
        // Sur desktop, toujours afficher le sidebar
        if (window.innerWidth >= 1024) {
            this.openSidebar();
        } else {
            // Sur mobile, fermer par défaut
            this.closeSidebar();
        }
    }

    animateMenuItem(element) {
        // Animation subtile au survol
        const icon = element.querySelector('i');
        if (icon) {
            icon.style.transition = 'transform 0.3s ease';
            icon.style.transform = 'scale(1.2) rotate(5deg)';
            
            setTimeout(() => {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }, 300);
        }
    }

    // Ajouter un badge de notification
    addNotificationBadge(menuItemHref, count) {
        const menuLinks = this.sidebar.querySelectorAll('a');
        
        menuLinks.forEach(link => {
            if (link.getAttribute('href') === menuItemHref) {
                // Supprimer l'ancien badge s'il existe
                const oldBadge = link.querySelector('.sidebar-badge');
                if (oldBadge) {
                    oldBadge.remove();
                }
                
                // Ajouter le nouveau badge
                if (count > 0) {
                    const badge = document.createElement('span');
                    badge.className = 'sidebar-badge';
                    badge.textContent = count > 99 ? '99+' : count;
                    link.style.position = 'relative';
                    link.appendChild(badge);
                }
            }
        });
    }

    // Supprimer un badge de notification
    removeNotificationBadge(menuItemHref) {
        const menuLinks = this.sidebar.querySelectorAll('a');
        
        menuLinks.forEach(link => {
            if (link.getAttribute('href') === menuItemHref) {
                const badge = link.querySelector('.sidebar-badge');
                if (badge) {
                    badge.remove();
                }
            }
        });
    }

    // Mettre à jour le compteur de produits dans les catégories
    updateCategoryCount(categoryName, count) {
        const menuLinks = this.sidebar.querySelectorAll('a');
        
        menuLinks.forEach(link => {
            const span = link.querySelector('span');
            if (span && span.textContent.includes(categoryName)) {
                // Ajouter ou mettre à jour le compteur
                let countSpan = link.querySelector('.count');
                if (!countSpan) {
                    countSpan = document.createElement('span');
                    countSpan.className = 'count ml-auto text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded-full';
                    link.appendChild(countSpan);
                }
                countSpan.textContent = count;
            }
        });
    }

    // Fonction pour ajouter un effet de ripple au clic
    addRippleEffect(element, e) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.classList.add('ripple');

        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
}

// Initialiser le sidebar
document.addEventListener('DOMContentLoaded', () => {
    window.sidebar = new Sidebar();
});

export { Sidebar };