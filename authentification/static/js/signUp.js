  // Gestion du bouton retour
        const btnRetour = document.getElementById('btnRetour');
        btnRetour.addEventListener('click', () => {
            if (document.referrer && document.referrer !== window.location.href) {
                window.history.back();
            } else {
                window.location.href = '/';
            }
        });
        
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
        const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        
        passwordToggle.addEventListener('click', () => {
            togglePasswordVisibility(passwordInput, passwordToggle);
        });
        
        confirmPasswordToggle.addEventListener('click', () => {
            togglePasswordVisibility(confirmPasswordInput, confirmPasswordToggle);
        });
        
        function togglePasswordVisibility(input, toggle) {
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            
            const icon = toggle.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        }
        
        // Password strength indicator
        const passwordStrengthBar = document.getElementById('passwordStrengthBar');
        const passwordStrengthText = document.getElementById('passwordStrengthText');
        
        passwordInput.addEventListener('input', () => {
            const password = passwordInput.value;
            updatePasswordStrength(password);
        });
        
        function updatePasswordStrength(password) {
            let strength = 0;
            let text = 'Force du mot de passe';
            
            // Check password length
            if (password.length >= 8) strength++;
            if (password.length >= 12) strength++;
            
            // Check for mixed case
            if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
            
            // Check for numbers
            if (/\d/.test(password)) strength++;
            
            // Check for special characters
            if (/[^A-Za-z0-9]/.test(password)) strength++;
            
            // Update UI
            passwordStrengthBar.className = 'password-strength-bar';
            
            if (password.length === 0) {
                passwordStrengthBar.style.width = '0%';
                passwordStrengthText.textContent = 'Force du mot de passe';
            } else if (strength <= 2) {
                passwordStrengthBar.classList.add('strength-weak');
                passwordStrengthText.textContent = 'Faible';
                passwordStrengthText.style.color = '#ef4444';
            } else if (strength <= 3) {
                passwordStrengthBar.classList.add('strength-medium');
                passwordStrengthText.textContent = 'Moyen';
                passwordStrengthText.style.color = '#f59e0b';
            } else {
                passwordStrengthBar.classList.add('strength-strong');
                passwordStrengthText.textContent = 'Fort';
                passwordStrengthText.style.color = '#10b981';
            }
        }
        
        // Form validation and submission
        const registerForm = document.getElementById('registerForm');
        const errorMessage = document.getElementById('errorMessage');
        const successMessage = document.getElementById('successMessage');
        const submitBtn = document.getElementById('submitBtn');
        
     
        
        // Email validation
        function isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        }
        
        // Phone validation (basic)
        function isValidPhone(phone) {
            // Basic phone validation - accepts various formats
            const phoneRegex = /^[\+]?[0-9\s\-\(\)\.]{8,20}$/;
            return phoneRegex.test(phone);
        }
        
        // Helper functions for messages
        function showError(message) {
            document.getElementById('errorText').textContent = message;
            errorMessage.style.display = 'flex';
            successMessage.style.display = 'none';
            
            setTimeout(() => {
                errorMessage.style.display = 'none';
            }, 5000);
        }
        
        function showSuccess(message) {
            document.getElementById('successText').textContent = message;
            successMessage.style.display = 'flex';
            errorMessage.style.display = 'none';
            
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        }
        
        function hideMessages() {
            errorMessage.style.display = 'none';
            successMessage.style.display = 'none';
        }
        
        // Auto-format phone number
        const phoneInput = document.getElementById('telephone');
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 0) {
                if (value.startsWith('33')) {
                    value = '+33 ' + value.substring(2);
                } else if (value.startsWith('0')) {
                    value = '+33 ' + value.substring(1);
                }
                
                // Format with spaces
                if (value.length > 3) {
                    value = value.substring(0, 3) + ' ' + value.substring(3);
                }
                if (value.length > 6) {
                    value = value.substring(0, 6) + ' ' + value.substring(6);
                }
                if (value.length > 9) {
                    value = value.substring(0, 9) + ' ' + value.substring(9);
                }
                if (value.length > 12) {
                    value = value.substring(0, 12) + ' ' + value.substring(12);
                }
            }
            
            e.target.value = value;
        });
        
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
        
        // Animation on page load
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
            const registerCard = document.querySelector('.register-card');
            registerCard.style.opacity = '0';
            registerCard.style.transform = 'translateX(30px)';
            registerCard.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            
            setTimeout(() => {
                registerCard.style.opacity = '1';
                registerCard.style.transform = 'translateX(0)';
            }, 300);
            
            // Animation du bouton retour
            btnRetour.style.opacity = '0';
            btnRetour.style.transform = 'translateX(-20px)';
            btnRetour.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            
            setTimeout(() => {
                btnRetour.style.opacity = '1';
                btnRetour.style.transform = 'translateX(0)';
            }, 200);
        });