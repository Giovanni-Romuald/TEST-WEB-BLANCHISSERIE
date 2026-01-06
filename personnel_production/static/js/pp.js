  // Gestion du thème clair/sombre
        const themeToggle = document.getElementById('themeToggle');
        const htmlElement = document.documentElement;
        
        const savedTheme = localStorage.getItem('theme') || 'light';
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (savedTheme === 'system' && systemPrefersDark)) {
            enableDarkMode();
        } else {
            enableLightMode();
        }
        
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
            htmlElement.style.setProperty('--accent-light', 'var(--dark-accent-light)');
            htmlElement.style.setProperty('--text', 'var(--dark-text)');
            htmlElement.style.setProperty('--text-secondary', 'var(--dark-text-secondary)');
            htmlElement.style.setProperty('--card', 'var(--dark-card)');
            htmlElement.style.setProperty('--border', 'var(--dark-border)');
            htmlElement.style.setProperty('--gradient', 'var(--dark-gradient)');
            htmlElement.style.setProperty('--success', 'var(--dark-success)');
            htmlElement.style.setProperty('--warning', 'var(--dark-warning)');
            htmlElement.style.setProperty('--danger', 'var(--dark-danger)');
            htmlElement.style.setProperty('--info', 'var(--dark-info)');
        }
        
        function enableLightMode() {
            htmlElement.classList.remove('dark-mode');
            htmlElement.style.setProperty('--primary', 'var(--light-primary)');
            htmlElement.style.setProperty('--secondary', 'var(--light-secondary)');
            htmlElement.style.setProperty('--accent', 'var(--light-accent)');
            htmlElement.style.setProperty('--accent-light', 'var(--light-accent-light)');
            htmlElement.style.setProperty('--text', 'var(--light-text)');
            htmlElement.style.setProperty('--text-secondary', 'var(--light-text-secondary)');
            htmlElement.style.setProperty('--card', 'var(--light-card)');
            htmlElement.style.setProperty('--border', 'var(--light-border)');
            htmlElement.style.setProperty('--gradient', 'var(--light-gradient)');
            htmlElement.style.setProperty('--success', 'var(--light-success)');
            htmlElement.style.setProperty('--warning', 'var(--light-warning)');
            htmlElement.style.setProperty('--danger', 'var(--light-danger)');
            htmlElement.style.setProperty('--info', 'var(--light-info)');
        }
        
        // Gestion de la succursale
        const branchSelector = document.getElementById('branchSelector');
        const branchTitle = document.getElementById('branch-title');
        const currentBranch = document.getElementById('current-branch');
        
        branchSelector.addEventListener('change', function() {
            const branchName = this.options[this.selectedIndex].text;
            branchTitle.textContent = branchName + ' - Production';
            currentBranch.textContent = branchName.split(' ')[1] || branchName;
            localStorage.setItem('selectedBranch', this.value);
            
            // Simuler le chargement des commandes de la succursale
            showNotification('Chargement des commandes pour ' + branchName, 'success');
        });
        
        // Charger la succursale sauvegardée
        const savedBranch = localStorage.getItem('selectedBranch') || 'succursale-paris';
        branchSelector.value = savedBranch;
        branchSelector.dispatchEvent(new Event('change'));
        
        // Navigation entre pages
        const navItems = document.querySelectorAll('.nav-item');
        const pageContents = document.querySelectorAll('.page-content');
        const quickActionBtns = document.querySelectorAll('.quick-action-btn');
        
        function showPage(pageId) {
            // Désactiver toutes les pages
            pageContents.forEach(page => {
                page.classList.remove('active');
            });
            
            // Activer la page cible
            const targetPage = document.getElementById(pageId + '-page');
            if (targetPage) {
                targetPage.classList.add('active');
            }
            
            // Mettre à jour l'état actif de la navigation
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('data-page') === pageId) {
                    item.classList.add('active');
                }
            });
            
            // Fermer le menu mobile si ouvert
            sidebar.classList.remove('active');
        }
        
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const pageId = item.getAttribute('data-page');
                showPage(pageId);
            });
        });
        
        quickActionBtns.forEach(btn => {
            if (btn.getAttribute('data-page')) {
                btn.addEventListener('click', () => {
                    const pageId = btn.getAttribute('data-page');
                    showPage(pageId);
                });
            }
        });
        
        // Gestion du menu mobile
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.getElementById('sidebar');
        
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
        
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 && 
                !sidebar.contains(e.target) && 
                !mobileMenuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
        
        // Gestion des modals
        const newOrderBtn = document.getElementById('newOrderBtn');
        const newOrderModal = document.getElementById('newOrderModal');
        
        if (newOrderBtn) {
            newOrderBtn.addEventListener('click', () => {
                newOrderModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }
        
        function hideModal(modalId) {
            const modal = document.getElementById(modalId);
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
        
        // Fermer modal en cliquant à l'extérieur
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }
            });
        });
        
        // Fonctions pour gérer les commandes
        function updateOrderStatus(orderId, newStatus) {
            const statusMap = {
                'washing': { text: 'En lavage', class: 'status-washing' },
                'ironing': { text: 'En repassage', class: 'status-ironing' },
                'packing': { text: 'En préparation', class: 'status-packing' },
                'completed': { text: 'Terminé', class: 'status-completed' }
            };
            
            const status = statusMap[newStatus];
            
            // Mettre à jour l'interface
            const orderRows = document.querySelectorAll('.data-table strong');
            orderRows.forEach(row => {
                if (row.textContent === '#' + orderId || row.textContent === orderId) {
                    const statusCell = row.closest('tr').querySelector('.status-badge');
                    if (statusCell) {
                        statusCell.className = 'status-badge ' + status.class;
                        statusCell.textContent = status.text;
                    }
                }
            });
            
            // Mettre à jour les cartes de processus
            const processCards = document.querySelectorAll('.process-title');
            processCards.forEach(card => {
                if (card.textContent.includes(orderId)) {
                    const statusBadge = card.closest('.process-card').querySelector('.status-badge');
                    if (statusBadge) {
                        statusBadge.className = 'status-badge ' + status.class;
                        statusBadge.textContent = status.text;
                    }
                }
            });
            
            // Incrémenter le compteur de commandes traitées
            const ordersProcessedElement = document.getElementById('orders-processed');
            if (ordersProcessedElement && newStatus === 'completed') {
                let currentCount = parseInt(ordersProcessedElement.textContent);
                ordersProcessedElement.textContent = currentCount + 1;
            }
            
            showNotification(`Statut de la commande #${orderId} mis à jour: ${status.text}`, 'success');
        }
        
        function showOrderDetails(orderId) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay active';
            modal.innerHTML = `
                <div class="modal">
                    <div class="modal-header">
                        <h3>Détails de la commande #${orderId}</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove(); document.body.style.overflow='auto';">&times;</button>
                    </div>
                    <div style="padding: 20px;">
                        <h4 style="margin-bottom: 20px;">Détails de la commande #${orderId}</h4>
                        <div style="margin-bottom: 20px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                <span>Client:</span>
                                <span style="font-weight: 600;">M. Durand</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                <span>Service:</span>
                                <span>Express</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                <span>Date dépôt:</span>
                                <span>15/03 10:00</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                <span>Échéance:</span>
                                <span style="color: var(--danger);">15/03 14:00</span>
                            </div>
                            <div style="margin-top: 15px;">
                                <div style="font-weight: 600; margin-bottom: 5px;">Articles:</div>
                                <ul style="padding-left: 20px; color: var(--text-secondary);">
                                    <li>2 chemises</li>
                                    <li>1 pantalon</li>
                                    <li>1 veste</li>
                                    <li>1 t-shirt</li>
                                </ul>
                            </div>
                            <div style="margin-top: 15px;">
                                <div style="font-weight: 600; margin-bottom: 5px;">Instructions:</div>
                                <p style="color: var(--text-secondary);">Repassage délicat pour les chemises</p>
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn" style="flex: 1;" onclick="this.closest('.modal-overlay').remove(); document.body.style.overflow='auto';">
                                <i class="fas fa-times"></i> Fermer
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            document.body.style.overflow = 'hidden';
        }
        
        function assignToMachine(process, machineName) {
            showNotification(`Commande assignée à ${machineName}`, 'success');
        }
        
        function completeWashing(orderId) {
            updateOrderStatus(orderId, 'ironing');
            showNotification(`Lavage terminé pour la commande #${orderId}`, 'success');
        }
        
        function completeIroning(orderId) {
            updateOrderStatus(orderId, 'packing');
            showNotification(`Repassage terminé pour la commande #${orderId}`, 'success');
        }
        
        function completePacking(orderId) {
            updateOrderStatus(orderId, 'completed');
            showNotification(`Préparation terminée pour la commande #${orderId}`, 'success');
        }
        
        function startPacking(orderId) {
            showNotification(`Démarrage de la préparation pour la commande #${orderId}`, 'success');
        }
        
        function startQualityCheck(orderId) {
            showNotification(`Contrôle qualité démarré pour la commande #${orderId}`, 'success');
        }
        
        function createNewOrder() {
            const orderNumber = document.getElementById('orderNumber').value;
            if (orderNumber) {
                showNotification(`Nouvelle commande ${orderNumber} créée`, 'success');
                hideModal('newOrderModal');
            } else {
                showNotification('Veuillez saisir un numéro de commande', 'warning');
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
        
        setInterval(updateTime, 60000);
        updateTime();
        
        // Fonction pour afficher des notifications toast
        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 30px;
                padding: 15px 20px;
                background-color: ${type === 'success' ? 'var(--success)' : type === 'warning' ? 'var(--warning)' : 'var(--accent)'};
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
            updateTime();
            
            setTimeout(() => {
                showNotification('Bienvenue sur le tableau de bord Production', 'success');
            }, 1000);
        });