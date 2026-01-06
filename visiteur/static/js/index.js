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
        }
        
        // Animation pour les cartes de fonctionnalités au défilement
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
        
        // Observer les cartes de fonctionnalités et témoignages
        document.querySelectorAll('.feature-card, .testimonial-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(card);
        });
        
        // Animation pour le hero au chargement
        window.addEventListener('load', () => {
            const heroText = document.querySelector('.hero-text');
            const heroVisual = document.querySelector('.hero-visual');
            
            heroText.style.opacity = '0';
            heroText.style.transform = 'translateX(-20px)';
            heroText.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            
            heroVisual.style.opacity = '0';
            heroVisual.style.transform = 'translateX(20px)';
            heroVisual.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            
            setTimeout(() => {
                heroText.style.opacity = '1';
                heroText.style.transform = 'translateX(0)';
                heroVisual.style.opacity = '1';
                heroVisual.style.transform = 'translateX(0)';
            }, 300);
        });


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


        