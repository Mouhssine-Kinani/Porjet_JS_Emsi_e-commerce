// theme.js - Gestionnaire de thème (Dark Mode) - CORRIGÉ

class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        // Appliquer le thème IMMÉDIATEMENT au chargement
        this.applyTheme(this.theme);
        this.attachEventListeners();
    }

    attachEventListeners() {
        // Attendre que le DOM soit chargé
        const attachToggle = () => {
            const darkModeToggle = document.getElementById('darkModeToggle');
            
            if (darkModeToggle) {
                // Supprimer les anciens listeners pour éviter les doublons
                darkModeToggle.replaceWith(darkModeToggle.cloneNode(true));
                const newToggle = document.getElementById('darkModeToggle');
                
                newToggle.addEventListener('click', () => {
                    this.toggleTheme();
                });
            }
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', attachToggle);
        } else {
            attachToggle();
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.theme);
        localStorage.setItem('theme', this.theme);
        
        // Dispatch event pour notifier les autres composants
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: this.theme } }));
    }

    applyTheme(theme) {
        const html = document.documentElement;
        
        if (theme === 'dark') {
            html.classList.add('dark');
            document.body.classList.add('dark');
        } else {
            html.classList.remove('dark');
            document.body.classList.remove('dark');
        }

        // Forcer le recalcul du style
        void document.body.offsetHeight;

        // Animation du toggle
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) {
            toggle.style.transition = 'transform 0.3s ease';
            toggle.style.transform = 'rotate(360deg)';
            setTimeout(() => {
                toggle.style.transform = 'rotate(0deg)';
            }, 300);
        }
    }

    static getCurrentTheme() {
        return localStorage.getItem('theme') || 'light';
    }

    static isDark() {
        return ThemeManager.getCurrentTheme() === 'dark';
    }
}

// Initialiser le thème IMMÉDIATEMENT (avant le DOM)
const themeManager = new ThemeManager();
window.themeManager = themeManager;

export { ThemeManager };