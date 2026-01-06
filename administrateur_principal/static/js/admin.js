// admin.js - Version améliorée et commentée

// Configuration initiale
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeNavigation();
    initializeMobileMenu();
    initializeModals();
    initializeTabs();
    loadSampleData();
    initializeRealTimeUpdates();
});

// Gestion du thème
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;
    
    // Récupérer le thème sauvegardé ou utiliser les préférences système
    const savedTheme = localStorage.getItem('esoft-theme') || 'system';
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Appliquer le thème initial
    applyTheme(savedTheme, systemPrefersDark);
    
    // Gérer le toggle du thème
    themeToggle.addEventListener('click', () => {
        const currentTheme = localStorage.getItem('esoft-theme') || 'system';
        let newTheme;
        
        if (currentTheme === 'dark') {
            newTheme = 'light';
        } else if (currentTheme === 'light') {
            newTheme = 'system';
        } else {
            newTheme = 'dark';
        }
        
        applyTheme(newTheme, systemPrefersDark);
        localStorage.setItem('esoft-theme', newTheme);
    });
    
    // Surveiller les changements de préférences système
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (localStorage.getItem('esoft-theme') === 'system') {
            applyTheme('system', e.matches);
        }
    });
}

function applyTheme(theme, systemPrefersDark) {
    const htmlElement = document.documentElement;
    
    if (theme === 'dark' || (theme === 'system' && systemPrefersDark)) {
        htmlElement.classList.add('dark-mode');
        updateThemeToggle('dark');
    } else {
        htmlElement.classList.remove('dark-mode');
        updateThemeToggle('light');
    }
}

function updateThemeToggle(theme) {
    const themeToggle = document.getElementById('themeToggle');
    if (theme === 'dark') {
        themeToggle.style.setProperty('--theme-icon', '"🌙"');
        themeToggle.setAttribute('title', 'Switch to light mode');
    } else {
        themeToggle.style.setProperty('--theme-icon', '"☀️"');
        themeToggle.setAttribute('title', 'Switch to dark mode');
    }
}

// Navigation entre les pages
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pageContents = document.querySelectorAll('.page-content');
    
    // Pages configuration
    const pagesConfig = {
        'dashboard': {
            title: 'Admin Dashboard',
            subtitle: 'Multi-branch global management',
            icon: 'fa-tachometer-alt'
        },
        'branches': {
            title: 'Branch Management',
            subtitle: 'Create, modify or delete branches',
            icon: 'fa-store'
        },
        'users': {
            title: 'User Management',
            subtitle: 'Employees and clients with roles and permissions',
            icon: 'fa-users'
        },
        'roles': {
            title: 'Roles & Permissions',
            subtitle: 'RBAC - Role-based access control',
            icon: 'fa-user-shield'
        },
        'orders': {
            title: 'Order Management',
            subtitle: 'View and manage all orders',
            icon: 'fa-shopping-bag'
        },
        'fiscal': {
            title: 'Billing & Taxation',
            subtitle: 'Fiscal receipts and declaration 607',
            icon: 'fa-receipt'
        },
        'reports': {
            title: 'Reports & Statistics',
            subtitle: 'Financial and operational analytics',
            icon: 'fa-chart-bar'
        },
        'chat': {
            title: 'Internal Communication',
            subtitle: 'Chat and global notifications',
            icon: 'fa-comments'
        },
        'settings': {
            title: 'General Settings',
            subtitle: 'Company configuration and SMTP',
            icon: 'fa-sliders-h'
        },
        'security': {
            title: 'Security & Compliance',
            subtitle: 'OWASP, audit and access control',
            icon: 'fa-shield-alt'
        },
        'backup': {
            title: 'Backup & Restore',
            subtitle: 'System backup and data management',
            icon: 'fa-database'
        }
    };
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const pageId = item.dataset.page;
            if (!pageId) return;
            
            // Mettre à jour la navigation
            updateActiveNavigation(item);
            
            // Afficher la page correspondante
            showPage(pageId, pagesConfig);
            
            // Fermer le menu mobile si ouvert
            if (window.innerWidth <= 992) {
                const sidebar = document.getElementById('sidebar');
                sidebar.classList.remove('active');
            }
            
            // Suivi analytique
            trackPageView(pageId);
        });
    });
    
    // Navigation par URL hash
    window.addEventListener('hashchange', () => {
        const pageId = window.location.hash.substring(1) || 'dashboard';
        const navItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);
        if (navItem) {
            navItem.click();
        }
    });
    
    // Navigation initiale
    const initialPage = window.location.hash.substring(1) || 'dashboard';
    const initialNavItem = document.querySelector(`.nav-item[data-page="${initialPage}"]`);
    if (initialNavItem) {
        initialNavItem.click();
    }
}

function updateActiveNavigation(activeItem) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    activeItem.classList.add('active');
}

function showPage(pageId, config) {
    // Cacher toutes les pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });
    
    // Afficher la page demandée
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Mettre à jour le titre
        const pageTitle = document.querySelector('.header-title h1');
        const pageSubtitle = document.querySelector('.header-title p');
        
        if (config[pageId]) {
            pageTitle.textContent = config[pageId].title;
            pageSubtitle.textContent = config[pageId].subtitle;
        }
        
        // Mettre à jour l'URL
        window.history.pushState(null, '', `#${pageId}`);
        
        // Charger les données spécifiques à la page
        loadPageData(pageId);
    }
}

// Menu mobile
function initializeMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (mobileMenuToggle && sidebar) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            mobileMenuToggle.setAttribute('aria-expanded', 
                sidebar.classList.contains('active'));
        });
        
        // Fermer le menu en cliquant à l'extérieur
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 && 
                !sidebar.contains(e.target) && 
                !mobileMenuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Fermer le menu avec la touche Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }
}

// Gestion des modals
function initializeModals() {
    // Fonctions globales
    window.showModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Focus sur le premier champ de formulaire
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
            
            // Suivi analytique
            trackModalOpen(modalId);
        }
    };
    
    window.hideModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    };
    
    // Fermer modals en cliquant à l'extérieur
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Fermer modals avec Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal) {
                activeModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        }
    });
}

// Gestion des tabs
function initializeTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabContainer = tab.closest('.tabs');
            const tabId = tab.dataset.tab;
            
            // Mettre à jour l'état actif
            tabContainer.querySelectorAll('.tab').forEach(t => {
                t.classList.remove('active');
            });
            tab.classList.add('active');
            
            // Charger les données du tab
            loadTabData(tabId);
            
            // Suivi analytique
            trackTabView(tabId);
        });
    });
}

// Chargement des données
function loadSampleData() {
    // Données de test pour les commandes
    const ordersData = [
        {
            id: '#ORD-001245',
            branch: 'Paris Center',
            customer: 'Jean Dupont',
            service: 'Wash + Ironing',
            amount: '€42.50',
            status: 'In Progress',
            statusClass: 'status-in-progress',
            date: '15/03/2024 10:30'
        },
        {
            id: '#ORD-001244',
            branch: 'Paris North',
            customer: 'Marie Martin',
            service: 'Special Cleaning',
            amount: '€68.00',
            status: 'Completed',
            statusClass: 'status-completed',
            date: '14/03/2024 14:15'
        },
        {
            id: '#ORD-001243',
            branch: 'Lyon Center',
            customer: 'Pierre Dubois',
            service: 'Express',
            amount: '€35.00',
            status: 'Delivered',
            statusClass: 'status-delivered',
            date: '13/03/2024 09:45'
        }
    ];
    
    // Initialiser les données si nécessaire
    if (typeof window.loadOrders === 'function') {
        window.loadOrders(ordersData);
    }
}

function loadPageData(pageId) {
    switch(pageId) {
        case 'orders':
            loadOrdersData();
            break;
        case 'branches':
            loadBranchesData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'chat':
            loadChatData();
            break;
    }
}

function loadTabData(tabId) {
    console.log(`Loading data for tab: ${tabId}`);
    // Implémenter le chargement des données spécifiques au tab
}

// Mises à jour en temps réel
function initializeRealTimeUpdates() {
    // Simuler des mises à jour de notification
    setInterval(() => {
        const badges = document.querySelectorAll('.nav-badge, .notification-badge');
        badges.forEach(badge => {
            const current = parseInt(badge.textContent) || 0;
            if (current < 20) { // Limite pour éviter des nombres trop grands
                // 10% de chance d'incrémenter
                if (Math.random() < 0.1) {
                    badge.textContent = current + 1;
                    badge.classList.add('pulse');
                    setTimeout(() => badge.classList.remove('pulse'), 500);
                }
            }
        });
    }, 30000); // Toutes les 30 secondes
    
    // Mettre à jour l'heure en temps réel
    function updateDateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const dateString = now.toLocaleDateString();
        
        const timeElement = document.getElementById('current-time');
        const dateElement = document.getElementById('current-date');
        
        if (timeElement) timeElement.textContent = timeString;
        if (dateElement) dateElement.textContent = dateString;
    }
    
    updateDateTime();
    setInterval(updateDateTime, 60000); // Mettre à jour chaque minute
}

// Fonctions utilitaires
function trackPageView(pageId) {
    // Implémenter le suivi analytique
    console.log(`Page viewed: ${pageId}`);
}

function trackModalOpen(modalId) {
    console.log(`Modal opened: ${modalId}`);
}

function trackTabView(tabId) {
    console.log(`Tab viewed: ${tabId}`);
}

// Gestion des exports
function exportData(type, format = 'csv') {
    const exportFunctions = {
        'branches': exportBranches,
        'users': exportUsers,
        'orders': exportOrders,
        'reports': exportReports
    };
    
    if (exportFunctions[type]) {
        exportFunctions[type](format);
    } else {
        console.error(`Export type not supported: ${type}`);
    }
}

function exportBranches(format) {
    alert(`Exporting branches data as ${format.toUpperCase()}...`);
    // Implémenter l'exportation réelle
}

function exportUsers(format) {
    alert(`Exporting users data as ${format.toUpperCase()}...`);
    // Implémenter l'exportation réelle
}

// Sélecteur de succursale
document.querySelectorAll('.branch-selector').forEach(selector => {
    selector.addEventListener('click', () => {
        // Implémenter le sélecteur de succursale
        alert('Branch selector - Feature to implement');
    });
});

// Gestion des formulaires
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        }
    });
});

// Notifications toast
function showToast(message, type = 'success', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="toast-close">&times;</button>
    `;
    
    document.body.appendChild(toast);
    
    // Animation d'entrée
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Fermer automatiquement
    const autoClose = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
    
    // Fermer manuellement
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(autoClose);
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });
}

// Validation de formulaire
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
            
            // Message d'erreur
            const errorMsg = input.nextElementSibling;
            if (!errorMsg || !errorMsg.classList.contains('error-message')) {
                const msg = document.createElement('span');
                msg.className = 'error-message';
                msg.textContent = 'This field is required';
                input.parentNode.insertBefore(msg, input.nextSibling);
            }
        } else {
            input.classList.remove('error');
            const errorMsg = input.nextElementSibling;
            if (errorMsg && errorMsg.classList.contains('error-message')) {
                errorMsg.remove();
            }
        }
    });
    
    return isValid;
}

// Animation de chargement
function showLoading(container) {
    const loading = document.createElement('div');
    loading.className = 'loading-overlay';
    loading.innerHTML = '<div class="loading-spinner"></div>';
    container.appendChild(loading);
}

function hideLoading(container) {
    const loading = container.querySelector('.loading-overlay');
    if (loading) {
        loading.remove();
    }
}

// Pagination
function initializePagination(tableId, itemsPerPage = 10) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    const rows = tbody.querySelectorAll('tr');
    const totalPages = Math.ceil(rows.length / itemsPerPage);
    
    // Créer la pagination
    const pagination = document.createElement('div');
    pagination.className = 'pagination';
    
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = 'page-btn';
        if (i === 1) pageBtn.classList.add('active');
        
        pageBtn.addEventListener('click', () => {
            showPageRows(i, rows, itemsPerPage);
            updateActivePage(i, pagination);
        });
        
        pagination.appendChild(pageBtn);
    }
    
    table.parentNode.insertBefore(pagination, table.nextSibling);
    
    // Afficher la première page
    showPageRows(1, rows, itemsPerPage);
}

function showPageRows(page, rows, itemsPerPage) {
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    
    rows.forEach((row, index) => {
        row.style.display = (index >= start && index < end) ? '' : 'none';
    });
}

function updateActivePage(page, pagination) {
    pagination.querySelectorAll('.page-btn').forEach((btn, index) => {
        btn.classList.toggle('active', index + 1 === page);
    });
}

// Initialiser après le chargement
window.addEventListener('load', () => {
    // Initialiser la pagination pour les tables
    document.querySelectorAll('.data-table').forEach(table => {
        if (table.id) {
            initializePagination(table.id);
        }
    });
    
    // Afficher un message de bienvenue
    const username = document.querySelector('.user-details h3')?.textContent;
    if (username) {
        setTimeout(() => {
            showToast(`Welcome back, ${username}!`, 'success');
        }, 1000);
    }
});

// Gestion des erreurs réseau
window.addEventListener('offline', () => {
    showToast('You are offline. Some features may not work.', 'warning', 5000);
});

window.addEventListener('online', () => {
    showToast('Connection restored. Syncing data...', 'success');
});

// CSS supplémentaire pour les nouvelles fonctionnalités
const additionalCSS = `
.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 1rem;
    box-shadow: var(--shadow-lg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-width: 300px;
    transform: translateX(150%);
    transition: transform 0.3s ease;
    z-index: 9999;
}

.toast.show {
    transform: translateX(0);
}

.toast-content {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
}

.toast.toast-success {
    border-left: 4px solid var(--success);
}

.toast.toast-error {
    border-left: 4px solid var(--danger);
}

.toast.toast-warning {
    border-left: 4px solid var(--warning);
}

.toast-close {
    background: none;
    border: none;
    font-size: 1.25rem;
    cursor: pointer;
    color: var(--text-secondary);
    padding: 0.25rem;
}

.loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    border-radius: inherit;
}

.dark-mode .loading-overlay {
    background-color: rgba(0, 0, 0, 0.8);
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.pagination {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 1rem;
    padding: 1rem;
}

.page-btn {
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border);
    background-color: var(--secondary);
    color: var(--text);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: var(--transition-fast);
}

.page-btn:hover {
    background-color: var(--border);
}

.page-btn.active {
    background-color: var(--accent);
    color: white;
    border-color: var(--accent);
}

.form-control.error {
    border-color: var(--danger);
}

.error-message {
    color: var(--danger);
    font-size: 0.75rem;
    margin-top: 0.25rem;
    display: block;
}

.pulse {
    animation: pulse 0.5s ease-in-out;
}

@keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
}

@media (max-width: 768px) {
    .toast {
        min-width: auto;
        left: 1rem;
        right: 1rem;
    }
}
`;

// Ajouter les styles supplémentaires
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalCSS;
document.head.appendChild(styleSheet);