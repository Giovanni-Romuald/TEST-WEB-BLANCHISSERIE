 // Gestion du thème
        const themeToggle = document.getElementById('themeToggle');
        const htmlElement = document.documentElement;
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
        
        // Charger le thème sauvegardé
        const savedTheme = localStorage.getItem('theme') || 'light';
        htmlElement.setAttribute('data-theme', savedTheme);
        
        // Navigation entre pages
        const navItems = document.querySelectorAll('.nav-item');
        const pageContents = document.querySelectorAll('.page-content');
        const quickActionBtns = document.querySelectorAll('.quick-action-btn');
        const viewAllLinks = document.querySelectorAll('.view-all');
        
        function switchPage(pageId) {
            // Désactiver toutes les pages
            pageContents.forEach(page => {
                page.classList.remove('active');
            });
            
            // Activer la page cible
            const targetPage = document.getElementById(pageId);
            if (targetPage) {
                targetPage.classList.add('active');
            }
            
            // Mettre à jour l'état actif de la navigation
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('data-page') === pageId.replace('-page', '')) {
                    item.classList.add('active');
                }
            });
            
            // Fermer le menu mobile si ouvert
            sidebar.classList.remove('active');
        }
        
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const pageId = item.getAttribute('data-page') + '-page';
                switchPage(pageId);
            });
        });
        
        quickActionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const pageId = btn.getAttribute('data-page') + '-page';
                switchPage(pageId);
            });
        });
        
        viewAllLinks.forEach(link => {
            link.addEventListener('click', () => {
                const pageId = link.getAttribute('data-page') + '-page';
                switchPage(pageId);
            });
        });
        
        // Gestion du menu mobile
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.getElementById('sidebar');
        
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
        
        // Fermer le menu mobile en cliquant à l'extérieur
        document.addEventListener('click', (event) => {
            if (!sidebar.contains(event.target) && !mobileMenuToggle.contains(event.target)) {
                sidebar.classList.remove('active');
            }
        });
        
        // Gestion des formulaires
        const newTicketBtn = document.getElementById('newTicketBtn');
        const newTicketForm = document.getElementById('newTicketForm');
        const cancelTicketBtn = document.getElementById('cancelTicketBtn');
        
        if (newTicketBtn && newTicketForm) {
            newTicketBtn.addEventListener('click', () => {
                newTicketForm.style.display = 'block';
                newTicketBtn.style.display = 'none';
            });
            
            cancelTicketBtn.addEventListener('click', () => {
                newTicketForm.style.display = 'none';
                newTicketBtn.style.display = 'flex';
            });
        }
        
        // Chat functionality
        const chatInput = document.querySelector('.chat-input');
        const sendBtn = document.querySelector('.send-btn');
        const chatMessages = document.querySelector('.chat-messages');
        
        if (sendBtn && chatInput) {
            sendBtn.addEventListener('click', sendMessage);
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                }
            });
            
            function sendMessage() {
                const message = chatInput.value.trim();
                if (message) {
                    const messageElement = document.createElement('div');
                    messageElement.className = 'message message-outgoing';
                    messageElement.innerHTML = `
                        <div>${message}</div>
                        <div class="message-time">${getCurrentTime()}</div>
                    `;
                    chatMessages.appendChild(messageElement);
                    chatInput.value = '';
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                    
                    // Simuler une réponse automatique après 2 secondes
                    setTimeout(() => {
                        const autoReply = document.createElement('div');
                        autoReply.className = 'message message-incoming';
                        autoReply.innerHTML = `
                            <div>Merci pour votre message. Nous traitons votre demande.</div>
                            <div class="message-time">${getCurrentTime()}</div>
                        `;
                        chatMessages.appendChild(autoReply);
                        chatMessages.scrollTop = chatMessages.scrollHeight;
                    }, 2000);
                }
            }
        }
        
        // Mise à jour de l'heure
        function updateTime() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            const timeElements = document.querySelectorAll('#current-time');
            timeElements.forEach(el => {
                if (el) el.textContent = timeString;
            });
        }
        
        function getCurrentTime() {
            const now = new Date();
            return now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        }
        
        setInterval(updateTime, 60000);
        updateTime();
        
        // Notifications
        const notificationBell = document.getElementById('notificationBell');
        if (notificationBell) {
            notificationBell.addEventListener('click', () => {
                const badge = notificationBell.querySelector('.notification-badge');
                if (badge) {
                    badge.textContent = '0';
                    badge.style.display = 'none';
                }
                showNotification('Notifications marquées comme lues', 'success');
            });
        }
        
        // Simuler des notifications périodiques
        setInterval(() => {
            if (Math.random() > 0.7) {
                const badge = document.querySelector('.notification-bell .notification-badge');
                if (badge) {
                    const current = parseInt(badge.textContent);
                    badge.textContent = (current + 1).toString();
                    badge.style.display = 'flex';
                    
                    // Animation
                    notificationBell.style.transform = 'scale(1.1)';
                    setTimeout(() => {
                        notificationBell.style.transform = 'scale(1)';
                    }, 300);
                }
            }
        }, 30000);
        
        // Fonction pour afficher des notifications toast
        function showNotification(message, type = 'info') {
            // Créer un élément de notification
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 30px;
                padding: 15px 20px;
                background-color: ${type === 'success' ? 'var(--success)' : type === 'warning' ? 'var(--warning)' : 'var(--primary)'};
                color: white;
                border-radius: var(--radius);
                box-shadow: var(--shadow-lg);
                z-index: 10000;
                animation: slideIn 0.3s ease;
                max-width: 300px;
            `;
            
            notification.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                    <div>${message}</div>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            // Supprimer la notification après 5 secondes
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 5000);
        }
        
        // Ajouter les animations CSS pour les notifications
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // Initialisation
        document.addEventListener('DOMContentLoaded', () => {
            // Initialiser les compteurs
            updateTime();
            
            // Afficher une notification de bienvenue
            setTimeout(() => {
                showNotification('Bienvenue sur le tableau de bord Service Client', 'success');
            }, 1000);
            
            // Initialiser le chat
            if (chatMessages) {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }
        });
        
        // Gestion des tickets résolus
        let ticketsResolved = 12;
        const ticketsResolvedElement = document.getElementById('tickets-resolved');
        
        // Simuler la résolution de tickets
        document.querySelectorAll('.action-btn .fa-check').forEach(btn => {
            btn.closest('.action-btn').addEventListener('click', function() {
                ticketsResolved++;
                if (ticketsResolvedElement) {
                    ticketsResolvedElement.textContent = ticketsResolved;
                }
                showNotification('Ticket marqué comme résolu', 'success');
                
                // Changer le statut du ticket
                const ticketCard = this.closest('.ticket-card');
                if (ticketCard) {
                    const statusBadge = ticketCard.querySelector('.status-badge');
                    if (statusBadge) {
                        statusBadge.className = 'status-badge status-resolved';
                        statusBadge.textContent = 'Résolu';
                    }
                }
            });
        });