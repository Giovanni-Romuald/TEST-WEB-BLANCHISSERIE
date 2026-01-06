  // Gestion des messages (inchangé)
    function closeMessage(messageId) {
        const messageElement = document.getElementById(messageId);
        if (messageElement) {
            messageElement.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                messageElement.remove();
                const container = document.getElementById('messagesContainer');
                if (container && container.children.length === 0) {
                    container.remove();
                }
            }, 300);
        }
    }

    // Fermer automatiquement les messages après 5 secondes
    document.addEventListener('DOMContentLoaded', function() {
        const messages = document.querySelectorAll('.message-alert');
        messages.forEach((message, index) => {
            setTimeout(() => {
                closeMessage(message.id);
            }, 5000);
        });
    });

    // Fonction pour sélectionner les services avec alert
    function selectService(card, code) {
        card.classList.toggle("active");

        // Coche / décoche la checkbox
        const checkbox = card.querySelector(".service-checkbox");
        checkbox.checked = !checkbox.checked;

        // Calcul du total
        calculateTotal();

        // Alert à chaque sélection
        if (checkbox.checked) {
            alert("Service sélectionné : " + code);
        } else {
            alert("Service désélectionné : " + code);
        }
    }

  function calculateTotal() {
    // Prix de base par service
    const prices = { LAV: 15, REP: 12, EXP: 25, SPEC: 30 };

    // Récupère le nombre de pièces
    let nombrePieces = parseInt(document.querySelector('input[name="nombre_pieces"]').value) || 1;

    // Somme des prix des services sélectionnés
    let total = 0;
    document.querySelectorAll(".service-checkbox:checked").forEach(cb => {
        total += prices[cb.value];
    });

    // Multiplie par le nombre de pièces
    total *= nombrePieces;

    // Affiche le total
    document.getElementById("total-price").innerText = "€" + total.toFixed(2);
}

// Événements pour recalculer automatiquement
document.querySelectorAll(".service-checkbox").forEach(cb => {
    cb.addEventListener('change', calculateTotal);
});

const piecesInput = document.querySelector('input[name="nombre_pieces"]');
piecesInput.addEventListener('input', calculateTotal);


// Gestion du thème clair/sombre
const themeToggle = document.getElementById('themeToggle');
const htmlElement = document.documentElement;

// Vérifier le thème sauvegardé
const savedTheme = localStorage.getItem('theme') || 'light';

// Appliquer le thème initial
if (savedTheme === 'dark') {
    enableDarkMode();
} else {
    enableLightMode();
}

// Basculer entre les thèmes
themeToggle.addEventListener('click', () => {
    if (htmlElement.classList.contains('dark-mode')) {
        enableLightMode();
        localStorage.setItem('theme', 'light');
    } else {
        enableDarkMode();
        localStorage.setItem('theme', 'dark');
    }
});

function enableDarkMode() {
    htmlElement.classList.add('dark-mode');
    htmlElement.style.setProperty('--primary', 'var(--dark-primary)');
    htmlElement.style.setProperty('--secondary', 'var(--dark-secondary)');
    htmlElement.style.setProperty('--accent', 'var(--dark-accent)');
    htmlElement.style.setProperty('--text', 'var(--dark-text)');
    htmlElement.style.setProperty('--card', 'var(--dark-card)');
    htmlElement.style.setProperty('--border', 'var(--dark-border)');
}

function enableLightMode() {
    htmlElement.classList.remove('dark-mode');
    htmlElement.style.setProperty('--primary', 'var(--light-primary)');
    htmlElement.style.setProperty('--secondary', 'var(--light-secondary)');
    htmlElement.style.setProperty('--accent', 'var(--light-accent)');
    htmlElement.style.setProperty('--text', 'var(--light-text)');
    htmlElement.style.setProperty('--card', 'var(--light-card)');
    htmlElement.style.setProperty('--border', 'var(--light-border)');
}

// Navigation entre les pages
const navItems = document.querySelectorAll('.nav-item');
const pageContents = document.querySelectorAll('.page-content');
const quickActionCards = document.querySelectorAll('.quick-action-card');
const viewAllButtons = document.querySelectorAll('.view-all');

function showPage(pageId) {
    // Masquer toutes les pages
    pageContents.forEach(page => {
        page.classList.remove('active');
    });
    
    // Afficher la page sélectionnée
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Mettre à jour le titre de la page
    const pageTitle = document.querySelector('.page-title h1');
    const pageSubtitle = document.querySelector('.page-title p');
    
    switch(pageId) {
        case 'dashboard':
            pageTitle.textContent = 'Dashboard';
            pageSubtitle.textContent = 'Welcome to your ESOFT client area';
            break;
        case 'profile':
            pageTitle.textContent = 'My Profile';
            pageSubtitle.textContent = 'Manage your personal information';
            break;
        case 'orders':
            pageTitle.textContent = 'My Orders';
            pageSubtitle.textContent = 'View your order history';
            break;
        case 'new-order':
            pageTitle.textContent = 'New Order';
            pageSubtitle.textContent = 'Drop off your clothes at a branch';
            break;
        case 'tracking':
            pageTitle.textContent = 'Real-time Tracking';
            pageSubtitle.textContent = 'Track your order status';
            break;
        case 'invoices':
            pageTitle.textContent = 'Invoices & Payments';
            pageSubtitle.textContent = 'View and pay your invoices';
            break;
        case 'notifications':
            pageTitle.textContent = 'Notifications';
            pageSubtitle.textContent = 'View your notifications';
            break;
    }
    
    // Mettre à jour l'élément de navigation actif
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-page') === pageId) {
            item.classList.add('active');
        }
    });
    
    // Fermer le menu mobile si ouvert
    if (window.innerWidth <= 992) {
        sidebar.classList.remove('active');
    }
}

// Écouteurs pour les éléments de navigation
navItems.forEach(item => {
    item.addEventListener('click', () => {
        const pageId = item.getAttribute('data-page');
        showPage(pageId);
    });
});

// Écouteurs pour les cartes d'action rapide
quickActionCards.forEach(card => {
    card.addEventListener('click', () => {
        const pageId = card.getAttribute('data-page');
        showPage(pageId);
    });
});

// Écouteurs pour les boutons "View all"
viewAllButtons.forEach(button => {
    button.addEventListener('click', () => {
        const pageId = button.getAttribute('data-page');
        showPage(pageId);
    });
});

// Gestion du menu mobile
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const sidebar = document.getElementById('sidebar');

mobileMenuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Fermer le menu mobile en cliquant à l'extérieur
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 992 && 
        !sidebar.contains(e.target) && 
        !mobileMenuToggle.contains(e.target)) {
        sidebar.classList.remove('active');
    }
});

// Animation pour les cartes au défilement
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observer les cartes de stat
document.querySelectorAll('.stat-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(card);
});