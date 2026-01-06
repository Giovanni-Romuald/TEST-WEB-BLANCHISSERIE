  // Navigation
        document.addEventListener('DOMContentLoaded', function() {
            initNavigation();
            initReportPeriodSelector();
            initMobileMenu();
            autoCloseMessages();
        });
        
        // Initialize navigation
        function initNavigation() {
            const navItems = document.querySelectorAll('.nav-item');
            const pageContents = document.querySelectorAll('.page-content');
            
            navItems.forEach(item => {
                item.addEventListener('click', function() {
                    const pageId = this.getAttribute('data-page');
                    
                    // Update navigation
                    navItems.forEach(nav => nav.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Show corresponding page
                    pageContents.forEach(page => {
                        page.classList.remove('active');
                        if (page.id === pageId + '-page') {
                            page.classList.add('active');
                        }
                    });
                    
                    // Update page title
                    updatePageTitle(pageId);
                });
            });
        }
        
        // Update page title
        function updatePageTitle(pageId) {
            const pageTitle = document.querySelector('.page-title h1');
            const pageSubtitle = document.querySelector('.page-title p');
            
            const titles = {
                'dashboard': {
                    main: 'Accountant Dashboard',
                    sub: 'Financial and payment management'
                },
                'payments': {
                    main: 'Payment Management',
                    sub: 'Validate and manage all platform payments'
                },
                'reports': {
                    main: 'Financial Reports',
                    sub: 'Analyze financial performance'
                },
                'profile': {
                    main: 'My Profile',
                    sub: 'Accountant information'
                }
            };
            
            if (titles[pageId]) {
                pageTitle.textContent = titles[pageId].main;
                pageSubtitle.textContent = titles[pageId].sub;
            }
        }
        
        // Initialize report period selector
        function initReportPeriodSelector() {
            const reportPeriod = document.getElementById('reportPeriod');
            const customDateRange = document.getElementById('customDateRange');
            
            if (reportPeriod) {
                reportPeriod.addEventListener('change', function() {
                    customDateRange.style.display = this.value === 'custom' ? 'block' : 'none';
                });
            }
        }
        
        // Initialize mobile menu
        function initMobileMenu() {
            const mobileMenuToggle = document.getElementById('mobileMenuToggle');
            const sidebar = document.getElementById('sidebar');
            
            if (mobileMenuToggle && sidebar) {
                mobileMenuToggle.addEventListener('click', function() {
                    sidebar.classList.toggle('mobile-open');
                });
            }
        }
        
       function applyFilters() {
    const status = document.getElementById('statusFilter').value;
    const rows = document.querySelectorAll('#payments-body tr');

    rows.forEach(row => {
        const rowStatus = row.getAttribute('data-status');
        row.style.display = (status === 'all' || rowStatus === status) ? '' : 'none';
    });
}

        
        // Show payment details modal
        function showPaymentDetails(paymentId) {
            const modal = document.getElementById('paymentModal');
            const details = document.getElementById('paymentDetails');
            
            // In a real application, this would be an AJAX call
            details.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h4 style="color: var(--color-gray-600); margin-bottom: 10px;">Payment Information</h4>
                    <p><strong>ID:</strong> #${paymentId}</p>
                    <p><strong>Amount:</strong> €150.00</p>
                    <p><strong>Date:</strong> 15/03/2024 14:30</p>
                    <p><strong>Method:</strong> Credit Card</p>
                    <p><strong>Status:</strong> <span class="status-badge status-pending">Pending</span></p>
                </div>
                <div style="margin-bottom: 20px;">
                    <h4 style="color: var(--color-gray-600); margin-bottom: 10px;">Order Information</h4>
                    <p><strong>Order ID:</strong> #12345</p>
                    <p><strong>Client:</strong> Jean Dupont</p>
                    <p><strong>Services:</strong> Complete Cleaning</p>
                </div>
                <div>
                    <h4 style="color: var(--color-gray-600); margin-bottom: 10px;">Payment Proof</h4>
                    <p>No document attached</p>
                </div>
            `;
            
            modal.style.display = 'flex';
        }
        
        // Close modal
        function closeModal() {
            document.getElementById('paymentModal').style.display = 'none';
        }
        
        // Generate report
        function generateReport() {
            const period = document.getElementById('reportPeriod').value;
            alert(`Report generated for period: ${period}`);
            // AJAX call would go here
        }
        /*
        // Export payments
        function exportPayments() {
            alert('Exporting payments...');
            // Export implementation would go here
        }
        
        // Export report
        function exportReport() {
            alert('Exporting PDF report...');
            // PDF export implementation would go here
        }
            */
        
        // Message handling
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

        // Auto-close messages
        function autoCloseMessages() {
            const messages = document.querySelectorAll('.message-alert');
            messages.forEach((message, index) => {
                setTimeout(() => {
                    closeMessage(message.id);
                }, 5000);
            });
        }

// Données Django
