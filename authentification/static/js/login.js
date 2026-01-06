 // Gestion du bouton retour
        const btnRetour = document.getElementById('btnRetour');
        btnRetour.addEventListener('click', () => {
            // Retour à la page précédente
            if (document.referrer && document.referrer !== window.location.href) {
                window.history.back();
            } else {
                // Si aucune page précédente, rediriger vers l'accueil
                window.location.href = '/';
            }
        });
        
        // Gestion du thème clair/sombre
        const themeToggle = document.getElementById('themeToggle');
        const htmlElement = document.documentElement;
        
        // Vérifier le thème sauvegardé ou la préférence système
        const savedTheme = localStorage.getItem('theme') || 'light';
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        // Appliquer le thème initial
        if (savedTheme === 'dark' || (savedTheme === 'system' && systemPrefersDark)) {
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
            htmlElement.style.setProperty('--text-secondary', 'var(--dark-text-secondary)');
            htmlElement.style.setProperty('--card', 'var(--dark-card)');
            htmlElement.style.setProperty('--border', 'var(--dark-border)');
            htmlElement.style.setProperty('--gradient', 'var(--dark-gradient)');
            htmlElement.style.setProperty('--gradient-light', 'var(--dark-gradient-light)');
        }
        
        function enableLightMode() {
            htmlElement.classList.remove('dark-mode');
            htmlElement.style.setProperty('--primary', 'var(--light-primary)');
            htmlElement.style.setProperty('--secondary', 'var(--light-secondary)');
            htmlElement.style.setProperty('--accent', 'var(--light-accent)');
            htmlElement.style.setProperty('--text', 'var(--light-text)');
            htmlElement.style.setProperty('--text-secondary', 'var(--light-text-secondary)');
            htmlElement.style.setProperty('--card', 'var(--light-card)');
            htmlElement.style.setProperty('--border', 'var(--light-border)');
            htmlElement.style.setProperty('--gradient', 'var(--light-gradient)');
            htmlElement.style.setProperty('--gradient-light', 'var(--light-gradient-light)');
        }
        
        // Toggle password visibility
        const passwordToggle = document.getElementById('passwordToggle');
        const passwordInput = document.getElementById('password');
        
        passwordToggle.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Change icon
            const icon = passwordToggle.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
        
        // Form submission
        const loginForm = document.getElementById('loginForm');
        const errorMessage = document.getElementById('errorMessage');
        const successMessage = document.getElementById('successMessage');
        
       
       
       
       
        
        // Helper functions
        function isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        }
        
        function showError(message) {
            document.getElementById('errorText').textContent = message;
            errorMessage.style.display = 'flex';
            successMessage.style.display = 'none';
            
            // Auto hide after 5 seconds
            setTimeout(() => {
                errorMessage.style.display = 'none';
            }, 5000);
        }
        
        function showSuccess(message) {
            document.getElementById('successText').textContent = message;
            successMessage.style.display = 'flex';
            errorMessage.style.display = 'none';
            
            // Auto hide after 5 seconds
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        }
        
        // Add some visual feedback on form inputs
        const formInputs = document.querySelectorAll('.form-input');
        formInputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.style.borderRadius = 'var(--radius)';
            });
            
            input.addEventListener('blur', () => {
                input.parentElement.style.borderRadius = 'var(--radius)';
            });
        });
        
        // Animation for feature items on page load
        window.addEventListener('load', () => {
            const featureItems = document.querySelectorAll('.feature-item');
            featureItems.forEach((item, index) => {
                item.style.opacity = '0';
                item.style.transform = 'translateX(-20px)';
                item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateX(0)';
                }, 300 + (index * 200));
            });
            
            // Animate stats
            const statValues = document.querySelectorAll('.stat-value');
            statValues.forEach((stat, index) => {
                stat.style.opacity = '0';
                stat.style.transform = 'translateY(20px)';
                stat.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                
                setTimeout(() => {
                    stat.style.opacity = '1';
                    stat.style.transform = 'translateY(0)';
                }, 800 + (index * 200));
            });
            
            // Animation du formulaire
            const loginCard = document.querySelector('.login-card');
            loginCard.style.opacity = '0';
            loginCard.style.transform = 'translateX(30px)';
            loginCard.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            
            setTimeout(() => {
                loginCard.style.opacity = '1';
                loginCard.style.transform = 'translateX(0)';
            }, 300);
            
            // Animation du bouton retour
            const btnRetour = document.getElementById('btnRetour');
            btnRetour.style.opacity = '0';
            btnRetour.style.transform = 'translateX(-20px)';
            btnRetour.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            
            setTimeout(() => {
                btnRetour.style.opacity = '1';
                btnRetour.style.transform = 'translateX(0)';
            }, 200);
        });