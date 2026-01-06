 // Gestion des messages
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

        // Navigation entre pages
        function showPage(pageId) {
            // Masquer toutes les pages
            document.querySelectorAll('.page-content').forEach(page => {
                page.classList.remove('active');
            });
            
            // Afficher la page sélectionnée
            const page = document.getElementById(pageId + '-page');
            if (page) {
                page.classList.add('active');
            }
            
            // Mettre à jour le menu de navigation
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
                if (item.dataset.page === pageId) {
                    item.classList.add('active');
                }
            });
            
            // Fermer le sidebar sur mobile
            document.getElementById('sidebar').classList.remove('active');
        }

        // Gestion des modals
        function showModal(modalId) {
            document.getElementById(modalId).style.display = 'flex';
        }

        function hideModal(modalId) {
            document.getElementById(modalId).style.display = 'none';
        }

        // Toggle du sidebar mobile
        document.getElementById('mobileMenuToggle').addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('active');
        });

        // Toggle du thème
        document.getElementById('themeToggle').addEventListener('click', function() {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', newTheme);
        });

        // Fermer les modals en cliquant à l'extérieur
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.style.display = 'none';
                }
            });
        });

        // Navigation par clic sur les items du menu
        document.querySelectorAll('.nav-item[data-page]').forEach(item => {
            item.addEventListener('click', function() {
                showPage(this.dataset.page);
            });
        });

        // Mark notification as read
        function markAsRead(notificationId) {
            // Ici vous ajouteriez l'appel AJAX pour marquer la notification comme lue
            const notification = document.getElementById('notification-' + notificationId);
            if (notification) {
                notification.classList.remove('new');
                const checkIcon = notification.querySelector('.notification-mark-read .fa-check');
                if (checkIcon) {
                    checkIcon.classList.add('read');
                }
                
                // Mettre à jour le badge de notification
                updateNotificationBadge();
            }
        }

        function updateNotificationBadge() {
            const newNotifications = document.querySelectorAll('.notification-item.new').length;
            const badge = document.querySelector('.notification-badge');
            if (badge) {
                if (newNotifications > 0) {
                    badge.textContent = newNotifications;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }
        }

        // Initialiser la navigation
        document.addEventListener('DOMContentLoaded', function() {
            // Initialiser la page dashboard
            showPage('dashboard');
            
            // Fermer le sidebar sur mobile au clic sur un lien
            document.querySelectorAll('.nav-item').forEach(item => {
                item.addEventListener('click', function() {
                    if (window.innerWidth <= 1024) {
                        document.getElementById('sidebar').classList.remove('active');
                    }
                });
            });
        });