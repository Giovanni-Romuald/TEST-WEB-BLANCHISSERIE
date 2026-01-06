 // Navigation between pages
        document.addEventListener('DOMContentLoaded', function() {
            const navItems = document.querySelectorAll('.nav-item');
            const pageContents = document.querySelectorAll('.page-content');
            
            navItems.forEach(item => {
                item.addEventListener('click', function() {
                    const pageId = this.getAttribute('data-page');
                    
                    // Update navigation
                    navItems.forEach(nav => nav.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Display corresponding page
                    pageContents.forEach(page => {
                        page.classList.remove('active');
                        if (page.id === pageId + '-page') {
                            page.classList.add('active');
                        }
                    });
                    
                    // Update title
                    const pageTitle = document.querySelector('.page-title h1');
                    const pageSubtitle = document.querySelector('.page-title p');
                    
                    switch(pageId) {
                        case 'dashboard':
                            pageTitle.textContent = 'Manager Dashboard';
                            pageSubtitle.textContent = 'Management of branch {{ succursale.nom|default:"Not assigned" }}';
                            break;
                        case 'orders-management':
                            pageTitle.textContent = 'Order Management';
                            pageSubtitle.textContent = 'Process and track orders from your branch';
                            break;
                        case 'profile':
                            pageTitle.textContent = 'My Profile';
                            pageSubtitle.textContent = 'Branch manager information';
                            break;
                    }
                });
            });
            
            // Mobile menu management
            const mobileMenuToggle = document.getElementById('mobileMenuToggle');
            const sidebar = document.getElementById('sidebar');
            
            if (mobileMenuToggle) {
                mobileMenuToggle.addEventListener('click', function() {
                    sidebar.classList.toggle('mobile-open');
                });
            }
        });
        
        // Filter orders by status
        function filterOrders(status) {
            const rows = document.querySelectorAll('#orders-body tr');
            rows.forEach(row => {
                if (status === 'all' || row.getAttribute('data-status') === status) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }


          // Message management (unchanged)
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

    // Automatically close messages after 5 seconds
    document.addEventListener('DOMContentLoaded', function() {
        const messages = document.querySelectorAll('.message-alert');
        messages.forEach((message, index) => {
            setTimeout(() => {
                closeMessage(message.id);
            }, 5000);
        });
    });
        
       