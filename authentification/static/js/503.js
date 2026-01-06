  // Theme management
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
        }
        
        function enableLightMode() {
            htmlElement.classList.remove('dark-mode');
        }
        
        // Countdown
        function updateCountdown() {
            const targetTime = new Date();
            targetTime.setHours(targetTime.getHours() + 2);
            targetTime.setMinutes(targetTime.getMinutes() + 15);
            
            const now = new Date();
            const diff = targetTime - now;
            
            if (diff <= 0) {
                document.getElementById('hours').textContent = '00';
                document.getElementById('minutes').textContent = '00';
                document.getElementById('seconds').textContent = '00';
                return;
            }
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        }
        
        function checkStatus() {
            const progressFill = document.getElementById('progressFill');
            const progressPercent = document.getElementById('progressPercent');
            
            let progress = parseInt(progressFill.style.width) || 75;
            progress = Math.min(progress + 5, 100);
            
            progressFill.style.width = `${progress}%`;
            progressPercent.textContent = `${progress}%`;
            
            if (progress >= 100) {
                setTimeout(() => {
                    location.reload();
                }, 2000);
            }
        }
        
        // Initialize
        updateCountdown();
        setInterval(updateCountdown, 1000);
        
        // Simulate progress
        setInterval(() => {
            checkStatus();
        }, 30000);