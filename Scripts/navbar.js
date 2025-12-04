// navbar.js - Logique de la barre de navigation

import { AuthManager } from './auth.js';

class Navbar {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.currentUser = AuthManager.getCurrentUser();
        
        if (!this.currentUser) {
            window.location.href = '../index.html';
            return;
        }

        this.loadUserInfo();
        this.attachEventListeners();
        this.checkAdminPermissions();
    }

    loadUserInfo() {
        // Charger les informations de l'utilisateur dans la navbar
        const userNameElement = document.getElementById('userName');
        const userRoleElement = document.getElementById('userRole');
        const userAvatarElement = document.getElementById('userAvatar');
        const welcomeUserElement = document.getElementById('welcomeUser');

        if (userNameElement) {
            userNameElement.textContent = this.currentUser.name;
        }

        if (userRoleElement) {
            const roleText = this.currentUser.role === 'admin' ? 'Administrateur' : 'Utilisateur';
            userRoleElement.textContent = roleText;
        }

        if (userAvatarElement) {
            userAvatarElement.src = this.currentUser.avatar;
            userAvatarElement.alt = this.currentUser.name;
        }

        if (welcomeUserElement) {
            welcomeUserElement.textContent = this.currentUser.name;
        }
    }

    checkAdminPermissions() {
        const adminSection = document.getElementById('adminSection');
        
        if (adminSection) {
            if (this.currentUser.role === 'admin') {
                adminSection.classList.remove('hidden');
            } else {
                adminSection.classList.add('hidden');
            }
        }
    }

    attachEventListeners() {
        // User Menu Toggle
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');

        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('hidden');
            });

            // Fermer le menu quand on clique ailleurs
            document.addEventListener('click', () => {
                if (!userDropdown.classList.contains('hidden')) {
                    userDropdown.classList.add('hidden');
                }
            });
        }

        // Logout Button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        }

        // Profile Button
        const profileBtn = document.getElementById('profileBtn');
        if (profileBtn) {
            profileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showProfile();
            });
        }

        // Settings Button
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSettings();
            });
        }

        // Menu Toggle (Mobile)
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');

        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('-translate-x-full');
            });
        }

        // Search functionality (si implémenté)
        const searchInput = document.querySelector('input[type="text"]');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.handleSearch(e.target.value);
            }, 300));
        }
    }

    showProfile() {
        Swal.fire({
            title: 'Mon Profil',
            html: `
                <div class="text-left space-y-4">
                    <div class="flex items-center justify-center mb-4">
                        <img src="${this.currentUser.avatar}" alt="${this.currentUser.name}" class="w-24 h-24 rounded-full">
                    </div>
                    <div>
                        <label class="font-semibold">Nom:</label>
                        <p class="text-gray-600">${this.currentUser.name}</p>
                    </div>
                    <div>
                        <label class="font-semibold">Email:</label>
                        <p class="text-gray-600">${this.currentUser.email}</p>
                    </div>
                    <div>
                        <label class="font-semibold">Rôle:</label>
                        <p class="text-gray-600">${this.currentUser.role === 'admin' ? 'Administrateur' : 'Utilisateur'}</p>
                    </div>
                    <div>
                        <label class="font-semibold">Connecté depuis:</label>
                        <p class="text-gray-600">${new Date(this.currentUser.loginTime).toLocaleString('fr-FR')}</p>
                    </div>
                </div>
            `,
            confirmButtonText: 'Fermer',
            confirmButtonColor: '#10b981',
            width: '500px'
        });
    }

    showSettings() {
        Swal.fire({
            title: 'Paramètres',
            html: `
                <div class="text-left space-y-4">
                    <div>
                        <label class="font-semibold block mb-2">Thème:</label>
                        <select id="themeSelect" class="w-full px-4 py-2 border rounded-lg">
                            <option value="light" ${localStorage.getItem('theme') === 'light' ? 'selected' : ''}>Clair</option>
                            <option value="dark" ${localStorage.getItem('theme') === 'dark' ? 'selected' : ''}>Sombre</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-semibold block mb-2">Langue:</label>
                        <select id="langSelect" class="w-full px-4 py-2 border rounded-lg">
                            <option value="fr" ${localStorage.getItem('language') === 'fr' ? 'selected' : ''}>🇫🇷 Français</option>
                            <option value="en" ${localStorage.getItem('language') === 'en' ? 'selected' : ''}>🇬🇧 English</option>
                            <option value="ar" ${localStorage.getItem('language') === 'ar' ? 'selected' : ''}>🇸🇦 العربية</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-semibold block mb-2">Notifications:</label>
                        <label class="flex items-center cursor-pointer">
                            <input type="checkbox" id="notifCheck" class="mr-2" ${localStorage.getItem('notifications') === 'true' ? 'checked' : ''}>
                            <span>Activer les notifications</span>
                        </label>
                    </div>
                </div>
            `,
            confirmButtonText: 'Enregistrer',
            confirmButtonColor: '#10b981',
            showCancelButton: true,
            cancelButtonText: 'Annuler',
            width: '500px',
            preConfirm: () => {
                const theme = document.getElementById('themeSelect').value;
                const lang = document.getElementById('langSelect').value;
                const notifications = document.getElementById('notifCheck').checked;

                // Appliquer les paramètres
                if (theme !== localStorage.getItem('theme')) {
                    localStorage.setItem('theme', theme);
                    window.themeManager.applyTheme(theme);
                }

                if (lang !== localStorage.getItem('language')) {
                    localStorage.setItem('language', lang);
                    location.reload();
                }

                localStorage.setItem('notifications', notifications);

                return { theme, lang, notifications };
            }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    icon: 'success',
                    title: 'Paramètres sauvegardés',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        });
    }

    handleLogout() {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            AuthManager.logout();
        }
    }

    handleSearch(query) {
        console.log('Recherche:', query);
        // Implémenter la logique de recherche selon la page actuelle
        // Cette fonction peut être étendue pour effectuer une recherche globale
    }

    // Utilitaire: Debounce pour la recherche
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

    // Mettre à jour le badge de notifications (bonus)
    updateNotificationBadge(count) {
        const userMenuBtn = document.getElementById('userMenuBtn');
        
        if (count > 0) {
            // Créer ou mettre à jour le badge
            let badge = userMenuBtn.querySelector('.notification-badge');
            
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'notification-badge';
                userMenuBtn.style.position = 'relative';
                userMenuBtn.appendChild(badge);
            }
            
            badge.textContent = count > 99 ? '99+' : count;
        } else {
            // Supprimer le badge s'il existe
            const badge = userMenuBtn.querySelector('.notification-badge');
            if (badge) {
                badge.remove();
            }
        }
    }
}

// Initialiser la navbar
document.addEventListener('DOMContentLoaded', () => {
    new Navbar();
});

export { Navbar };