// theme.js - Gestionnaire de thème (Dark Mode) - UPDATED

class ThemeManager {
    constructor() {
        // Check for saved theme preference, else check system preference
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        this.theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        
        // Apply theme immediately
        this.applyTheme(this.theme);
        
        // Initialize event listeners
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
        
        // Dispatch event to notify other components
        window.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme: this.theme } 
        }));
    }

    applyTheme(theme) {
        const html = document.documentElement;
        
        // Remove any existing theme classes first
        html.classList.remove('light', 'dark');
        
        // Apply the selected theme to both html and body for maximum compatibility
        html.classList.add(theme);
        document.documentElement.setAttribute('data-theme', theme);
        
        // Update the toggle state if it exists
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) {
            // Update the toggle icon
            const moonIcon = toggle.querySelector('.fa-moon');
            const sunIcon = toggle.querySelector('.fa-sun');
            
            if (theme === 'dark') {
                moonIcon?.classList.add('hidden');
                sunIcon?.classList.remove('hidden');
            } else {
                moonIcon?.classList.remove('hidden');
                sunIcon?.classList.add('hidden');
            }
            
            // Add animation
            toggle.style.transition = 'transform 0.3s ease';
            toggle.style.transform = 'rotate(360deg)';
            setTimeout(() => {
                toggle.style.transform = 'rotate(0deg)';
            }, 300);
        }
        
        // Save to localStorage
        localStorage.setItem('theme', theme);
        
        // Force a reflow to ensure the transition happens
        void html.offsetHeight;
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