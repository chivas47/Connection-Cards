        let currentLevel = 1;
        let cardsDrawn = 0;
        let usedQuestions = {1: [], 2: [], 3: [], 4: []};
        let currentCard = null; // { level, question } of the card on display

        const translations = {
            en: {
                title: "Deep Connection Cards",
                subtitle: "Get to know each other on a deeper level",
                howToTitle: "How to play:",
                howTo: "Pick a level, draw a card, and both answer honestly. Take turns picking cards. The deeper you go, the more you'll connect! 💜",
                level: "Level",
                level1: "Warm-Up",
                level2: "Getting Real",
                level3: "Deep Dive",
                level4: "Soul Level",
                start: 'Tap "Draw Card" to begin!',
                draw: "Draw Card",
                cardsDrawn: "Cards Drawn",
                currentLevel: "Current Level",
                levelsAria: "Difficulty level",
                cardAria: "Current card",
                soundAria: "Toggle sound",
                statsAria: "Game statistics",
                switchTo: "Deutsch"
            },
            de: {
                title: "Deep Connection Cards",
                subtitle: "Lernt euch auf einer tieferen Ebene kennen",
                howToTitle: "So geht's:",
                howTo: "Wählt ein Level, zieht eine Karte und antwortet beide ehrlich. Zieht abwechselnd. Je tiefer ihr geht, desto näher kommt ihr euch! 💜",
                level: "Level",
                level1: "Aufwärmen",
                level2: "Jetzt mal ehrlich",
                level3: "Tiefgang",
                level4: "Seelenebene",
                start: "Tippe auf „Karte ziehen“, um zu beginnen!",
                draw: "Karte ziehen",
                cardsDrawn: "Gezogene Karten",
                currentLevel: "Aktuelles Level",
                levelsAria: "Schwierigkeitsgrad",
                cardAria: "Aktuelle Karte",
                soundAria: "Ton ein- oder ausschalten",
                statsAria: "Spielstatistik",
                switchTo: "English"
            }
        };
        let currentLang = getInitialLang();

        // Saved choice first, then the browser language. Storage can be blocked.
        function getInitialLang() {
            try {
                const saved = localStorage.getItem('lang');
                if (saved === 'en' || saved === 'de') return saved;
            } catch (e) { /* ignore */ }
            return (navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en';
        }

        function toggleLanguage() {
            currentLang = currentLang === 'en' ? 'de' : 'en';
            try { localStorage.setItem('lang', currentLang); } catch (e) { /* ignore */ }
            applyLanguage();
        }

        function applyLanguage() {
            const t = translations[currentLang];
            document.documentElement.lang = currentLang;
            document.title = t.title;
            document.querySelectorAll('[data-i18n]').forEach(el => {
                el.textContent = t[el.dataset.i18n];
            });
            document.querySelectorAll('[data-i18n-aria]').forEach(el => {
                el.setAttribute('aria-label', t[el.dataset.i18nAria]);
            });
            document.getElementById('langLabel').lang = currentLang === 'en' ? 'de' : 'en';
            renderCard();
        }

        function renderCard() {
            const t = translations[currentLang];
            const level = currentCard ? currentCard.level : currentLevel;
            document.getElementById('cardLevel').textContent = `${t.level} ${level}: ${t['level' + level]}`;
            document.getElementById('cardQuestion').textContent = currentCard ? currentCard.question[currentLang] : t.start;
        }

        let soundEnabled = true;
        let audioCtx = null;

        function getAudioContext() {
            if (!audioCtx) {
                const Ctor = window.AudioContext || window.webkitAudioContext;
                if (Ctor) audioCtx = new Ctor();
            }
            return audioCtx;
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            const soundBtn = document.getElementById('soundBtn');
            soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
            soundBtn.setAttribute('aria-pressed', String(soundEnabled));

            if (soundEnabled) {
                playSound('level');
            }
        }

        function playSound(type) {
            if (!soundEnabled) return;

            const ctx = getAudioContext();
            if (!ctx) return;

            if (ctx.state === 'suspended') ctx.resume();

            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            if (type === 'draw') {
                oscillator.frequency.setValueAtTime(400, ctx.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
                gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.3);
            } else if (type === 'level') {
                oscillator.frequency.setValueAtTime(523.25, ctx.currentTime);
                oscillator.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                oscillator.start(ctx.currentTime);
                oscillator.stop(ctx.currentTime + 0.4);
            }
        }

        function createSparkles(element) {
            const rect = element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            for (let i = 0; i < 8; i++) {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';

                const angle = (Math.PI * 2 * i) / 8;
                const distance = 50;
                const x = centerX + Math.cos(angle) * distance;
                const y = centerY + Math.sin(angle) * distance;

                sparkle.style.left = x + 'px';
                sparkle.style.top = y + 'px';
                sparkle.style.position = 'fixed';

                document.body.appendChild(sparkle);
                setTimeout(() => sparkle.remove(), 1000);
            }
        }

        function createConfetti() {
            const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

            for (let i = 0; i < 20; i++) {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.top = '-10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animation = `confettiFall ${2 + Math.random() * 2}s linear forwards`;
                confetti.style.animationDelay = Math.random() * 0.3 + 's';

                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 4000);
            }
        }

        function selectLevel(level) {
            currentLevel = level;
            document.getElementById('currentLevel').textContent = level;

            playSound('level');

            document.querySelectorAll('.level-btn').forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });

            const activeBtn = document.querySelector(`.level-${level}-btn`);
            activeBtn.classList.add('active');
            activeBtn.setAttribute('aria-pressed', 'true');

            createSparkles(activeBtn);

            if (level === 4 && cardsDrawn > 0) {
                createConfetti();
            }
        }

        function drawCard() {
            const availableQuestions = questions[currentLevel].filter(
                (q, index) => !usedQuestions[currentLevel].includes(index)
            );

            if (availableQuestions.length === 0) {
                usedQuestions[currentLevel] = [];
                return drawCard();
            }

            const randomIndex = Math.floor(Math.random() * availableQuestions.length);
            const question = availableQuestions[randomIndex];
            const originalIndex = questions[currentLevel].indexOf(question);

            usedQuestions[currentLevel].push(originalIndex);
            cardsDrawn++;

            const card = document.getElementById('questionCard');
            const level = currentLevel;

            playSound('draw');
            createSparkles(card);

            card.classList.add('flipping');

            setTimeout(() => {
                card.className = `card level-${level}`;
                currentCard = { level, question };
                renderCard();

                const statsNumber = document.getElementById('cardsDrawn');
                statsNumber.textContent = cardsDrawn;
                statsNumber.classList.add('pulse');
                setTimeout(() => statsNumber.classList.remove('pulse'), 500);

                setTimeout(() => card.classList.remove('flipping'), 100);
            }, 300);

            if (cardsDrawn === 10 || cardsDrawn === 25 || cardsDrawn === 50) {
                setTimeout(() => createConfetti(), 400);
            }
        }

        window.onload = function() {
            applyLanguage();
            drawCard();
        };
