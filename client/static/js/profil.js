   // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            
            if (document.body.classList.contains('dark-mode')) {
                document.documentElement.style.setProperty('--primary', 'var(--dark-primary)');
                document.documentElement.style.setProperty('--secondary', 'var(--dark-secondary)');
                document.documentElement.style.setProperty('--accent', 'var(--dark-accent)');
                document.documentElement.style.setProperty('--accent-light', 'var(--dark-accent-light)');
                document.documentElement.style.setProperty('--text', 'var(--dark-text)');
                document.documentElement.style.setProperty('--text-secondary', 'var(--dark-text-secondary)');
                document.documentElement.style.setProperty('--card', 'var(--dark-card)');
                document.documentElement.style.setProperty('--border', 'var(--dark-border)');
                document.documentElement.style.setProperty('--gradient', 'var(--dark-gradient)');
                document.documentElement.style.setProperty('--success', 'var(--dark-success)');
                document.documentElement.style.setProperty('--warning', 'var(--dark-warning)');
                document.documentElement.style.setProperty('--danger', 'var(--dark-danger)');
                document.documentElement.style.setProperty('--info', 'var(--dark-info)');
            } else {
                document.documentElement.style.setProperty('--primary', 'var(--light-primary)');
                document.documentElement.style.setProperty('--secondary', 'var(--light-secondary)');
                document.documentElement.style.setProperty('--accent', 'var(--light-accent)');
                document.documentElement.style.setProperty('--accent-light', 'var(--light-accent-light)');
                document.documentElement.style.setProperty('--text', 'var(--light-text)');
                document.documentElement.style.setProperty('--text-secondary', 'var(--light-text-secondary)');
                document.documentElement.style.setProperty('--card', 'var(--light-card)');
                document.documentElement.style.setProperty('--border', 'var(--light-border)');
                document.documentElement.style.setProperty('--gradient', 'var(--light-gradient)');
                document.documentElement.style.setProperty('--success', 'var(--light-success)');
                document.documentElement.style.setProperty('--warning', 'var(--light-warning)');
                document.documentElement.style.setProperty('--danger', 'var(--light-danger)');
                document.documentElement.style.setProperty('--info', 'var(--light-info)');
            }
        });
        
        // Navigation between sections
        const navItems = document.querySelectorAll('.profile-nav-item');
        const sections = document.querySelectorAll('.profile-section');
        
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                // Remove active class from all items
                navItems.forEach(navItem => navItem.classList.remove('active'));
                sections.forEach(section => section.classList.remove('active'));
                
                // Add active class to clicked item
                item.classList.add('active');
                
                // Show corresponding section
                const sectionId = item.getAttribute('data-section') + '-section';
                document.getElementById(sectionId).classList.add('active');
            });
        });
        
        // Edit profile functionality
        const editProfileBtn = document.getElementById('edit-profile-btn');
        const editProfileForm = document.getElementById('edit-profile-form');
        const cancelEditBtn = document.getElementById('cancel-edit');
        
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', () => {
                editProfileForm.classList.add('active');
                editProfileBtn.style.display = 'none';
            });
        }
        
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                editProfileForm.classList.remove('active');
                editProfileBtn.style.display = 'inline-block';
            });
        }
        
        // Change password functionality
        const changePasswordBtn = document.getElementById('change-password-btn');
        const changePasswordForm = document.getElementById('change-password-form');
        const cancelPasswordBtn = document.getElementById('cancel-password');
        
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => {
                changePasswordForm.classList.add('active');
            });
        }
        
        if (cancelPasswordBtn) {
            cancelPasswordBtn.addEventListener('click', () => {
                changePasswordForm.classList.remove('active');
            });
        }
        
      
       
        // Initialize dark mode toggle
        const darkModeToggle = document.getElementById('dark-mode-toggle');
        if (darkModeToggle) {
            // Check if dark mode is enabled
            if (localStorage.getItem('darkMode') === 'enabled') {
                darkModeToggle.checked = true;
                themeToggle.click(); // Trigger theme toggle
            }
            
            darkModeToggle.addEventListener('change', () => {
                if (darkModeToggle.checked) {
                    localStorage.setItem('darkMode', 'enabled');
                    if (!document.body.classList.contains('dark-mode')) {
                        themeToggle.click();
                    }
                } else {
                    localStorage.setItem('darkMode', 'disabled');
                    if (document.body.classList.contains('dark-mode')) {
                        themeToggle.click();
                    }
                }
            });
        }


 document.addEventListener('DOMContentLoaded', function() {
            // Fermer les messages après 5 secondes
            setTimeout(function() {
                const alerts = document.querySelectorAll('.alert');
                alerts.forEach(function(alert) {
                    const closeBtn = alert.querySelector('.btn-close');
                    if (closeBtn) {
                        closeBtn.click();
                    }
                });
            }, 5000);
            
            // Ajouter un événement de fermeture
            document.querySelectorAll('.btn-close').forEach(function(button) {
                button.addEventListener('click', function() {
                    this.closest('.alert').style.opacity = '0';
                    this.closest('.alert').style.transform = 'translateY(-20px)';
                    setTimeout(() => {
                        this.closest('.alert').remove();
                    }, 300);
                });
            });
        });

        function confirmDeleteAccount() {
    if (confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) {
        window.location.href = "{% url 'delete_account' %}";
    }
}