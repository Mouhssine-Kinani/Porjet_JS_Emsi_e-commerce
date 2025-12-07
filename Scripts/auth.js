// auth.js - Gestion de l'authentification avec POO

class AuthManager {
    constructor() {
        this.users = [];
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.loadUsers();
        this.checkSession();
        this.attachEventListeners();
    }

    async loadUsers() {
        try {
            // Charger les utilisateurs depuis DB.json
            const response = await fetch('../JSON/DB.json');
            const data = await response.json();
            this.users = data.users;
            
            // Sauvegarder dans localStorage si pas déjà fait
            if (!localStorage.getItem('users')) {
                localStorage.setItem('users', JSON.stringify(this.users));
            } else {
                // Utiliser les utilisateurs du localStorage (pour persistance)
                this.users = JSON.parse(localStorage.getItem('users'));
            }
        } catch (error) {
            console.error('Erreur lors du chargement des utilisateurs:', error);
            // Utilisateurs par défaut en cas d'erreur
            this.users = [
                {
                    id: 1,
                    name: "Admin User",
                    email: "admin@app.com",
                    password: "admin123",
                    role: "admin",
                    avatar: "https://ui-avatars.com/api/?name=Admin+User&background=10b981&color=fff"
                },
                {
                    id: 2,
                    name: "Regular User",
                    email: "user@app.com",
                    password: "user123",
                    role: "user",
                    avatar: "https://ui-avatars.com/api/?name=Regular+User&background=3b82f6&color=fff"
                }
            ];
            localStorage.setItem('users', JSON.stringify(this.users));
        }
    }

    checkSession() {
        const session = localStorage.getItem('session');
        if (session) {
            const sessionData = JSON.parse(session);
            // Vérifier si la session est toujours valide
            if (sessionData.email) {
                // Rediriger vers le dashboard si déjà connecté
                if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
                    window.location.href = 'Html/dashboard.html';
                }
            }
        }
    }

    attachEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const togglePassword = document.getElementById('togglePassword');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (togglePassword) {
            togglePassword.addEventListener('click', () => this.togglePasswordVisibility());
        }

        // Validation en temps réel
        if (emailInput) {
            emailInput.addEventListener('input', () => this.validateEmail());
        }

        if (passwordInput) {
            passwordInput.addEventListener('input', () => this.validatePassword());
        }
    }

    validateEmail() {
        const emailInput = document.getElementById('email');
        const emailError = document.getElementById('emailError');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(emailInput.value)) {
            emailError.textContent = this.getTranslation('validation.invalidEmail');
            emailError.classList.remove('hidden');
            emailInput.classList.add('border-red-500');
            return false;
        } else {
            emailError.classList.add('hidden');
            emailInput.classList.remove('border-red-500');
            return true;
        }
    }

    validatePassword() {
        const passwordInput = document.getElementById('password');
        const passwordError = document.getElementById('passwordError');

        if (passwordInput.value.length < 6) {
            passwordError.textContent = this.getTranslation('validation.passwordLength');
            passwordError.classList.remove('hidden');
            passwordInput.classList.add('border-red-500');
            return false;
        } else {
            passwordError.classList.add('hidden');
            passwordInput.classList.remove('border-red-500');
            return true;
        }
    }

    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const icon = document.querySelector('#togglePassword i');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    async handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Validation
        const isEmailValid = this.validateEmail();
        const isPasswordValid = this.validatePassword();

        if (!isEmailValid || !isPasswordValid) {
            this.showError(this.getTranslation('login.invalidCredentials'));
            return;
        }

        // Vérifier les credentials
        const user = this.users.find(u => u.email === email && u.password === password);

        if (user) {
            // Pour les utilisateurs avec rôle "user", créer/lier un enregistrement client
            if (user.role === 'user') {
                this.ensureCustomerRecord(user);
            }

            // Créer la session
            const sessionData = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                loginTime: new Date().toISOString()
            };

            localStorage.setItem('session', JSON.stringify(sessionData));

            if (rememberMe) {
                localStorage.setItem('rememberMe', 'true');
            }

            // Animation de succès
            this.showSuccess(this.getTranslation('login.success'));

            // Redirection après 1 seconde
            setTimeout(() => {
                window.location.href = 'Html/dashboard.html';
            }, 1000);

        } else {
            this.showError(this.getTranslation('login.invalidCredentials'));
            // Animation de secousse
            const form = document.getElementById('loginForm');
            form.classList.add('shake');
            setTimeout(() => form.classList.remove('shake'), 500);
        }
    }

    showError(message) {
        const loginForm = document.getElementById('loginForm');
        
        // Supprimer les anciens messages
        const oldError = loginForm.querySelector('.error-message');
        if (oldError) oldError.remove();

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg mt-4';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle mr-2"></i>
            <span>${message}</span>
        `;
        
        loginForm.appendChild(errorDiv);

        // Retirer après 5 secondes
        setTimeout(() => errorDiv.remove(), 5000);
    }

    showSuccess(message) {
        const loginForm = document.getElementById('loginForm');
        
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message bg-green-100 dark:bg-green-900 border border-green-400 text-green-700 dark:text-green-200 px-4 py-3 rounded-lg mt-4';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle mr-2"></i>
            <span>${message}</span>
        `;
        
        loginForm.appendChild(successDiv);
    }

    getTranslation(key) {
        const lang = localStorage.getItem('language') || 'fr';
        const translations = {
            fr: {
                'validation.invalidEmail': 'Adresse email invalide',
                'validation.passwordLength': 'Le mot de passe doit contenir au moins 6 caractères',
                'login.invalidCredentials': 'Email ou mot de passe incorrect',
                'login.success': 'Connexion réussie ! Redirection...'
            },
            en: {
                'validation.invalidEmail': 'Invalid email address',
                'validation.passwordLength': 'Password must be at least 6 characters',
                'login.invalidCredentials': 'Invalid email or password',
                'login.success': 'Login successful! Redirecting...'
            },
            ar: {
                'validation.invalidEmail': 'عنوان البريد الإلكتروني غير صالح',
                'validation.passwordLength': 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل',
                'login.invalidCredentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
                'login.success': 'تم تسجيل الدخول بنجاح! إعادة التوجيه...'
            }
        };

        return translations[lang][key] || key;
    }

    static logout() {
        localStorage.removeItem('session');
        window.location.href = '../index.html';
    }

    static getCurrentUser() {
        const session = localStorage.getItem('session');
        return session ? JSON.parse(session) : null;
    }

    static isAuthenticated() {
        return localStorage.getItem('session') !== null;
    }

    static hasRole(role) {
        const user = AuthManager.getCurrentUser();
        return user && user.role === role;
    }

    // Créer ou lier un enregistrement client pour un utilisateur
    ensureCustomerRecord(user) {
        try {
            // Charger les clients depuis localStorage
            const customersData = localStorage.getItem('shophub_customers');
            let customers = customersData ? JSON.parse(customersData) : [];

            // Vérifier si un client existe déjà avec cet email
            let customer = customers.find(c => c.email === user.email);

            if (!customer) {
                // Créer un nouveau client pour cet utilisateur
                const newCustomerId = customers.length > 0 
                    ? Math.max(...customers.map(c => c.id), 0) + 1 
                    : 1;

                customer = {
                    id: newCustomerId,
                    name: user.name,
                    email: user.email,
                    phone: '+0000000000',
                    address: 'Not provided',
                    createdAt: new Date().toISOString(),
                    totalOrders: 0,
                    totalSpent: 0
                };

                customers.push(customer);
                localStorage.setItem('shophub_customers', JSON.stringify(customers));
                console.log('✅ Customer record created for user:', user.email);
            } else {
                // Mettre à jour le nom si nécessaire
                if (customer.name !== user.name) {
                    customer.name = user.name;
                    localStorage.setItem('shophub_customers', JSON.stringify(customers));
                }
            }
        } catch (error) {
            console.error('Error ensuring customer record:', error);
        }
    }
}

// Initialiser le gestionnaire d'authentification
document.addEventListener('DOMContentLoaded', () => {
    const authManager = new AuthManager();
});

// Exporter pour utilisation dans d'autres modules
export { AuthManager };