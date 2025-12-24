// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Установка даты мероприятия на 28 февраля 17:00
    // Используем текущий год, чтобы таймер работал правильно
    const currentYear = new Date().getFullYear();
    const eventDate = new Date(currentYear, 1, 28, 17, 0, 0); // Месяцы начинаются с 0, поэтому 1 = февраль
    
    // Элементы DOM
    const ctaButton = document.getElementById('ctaButton');
    const confirmBtn = document.getElementById('confirmBtn');
    const declineBtn = document.getElementById('declineBtn');
    const maybeBtn = document.getElementById('maybeBtn');
    const rsvpResponse = document.getElementById('rsvpResponse');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalOkBtn = document.getElementById('modalOkBtn');
    const musicToggle = document.getElementById('musicToggle');
    const bgMusic = document.getElementById('bgMusic');
    
    // Инициализация
    initCountdown(eventDate);
    initMusicToggle();
    setupEventListeners();
    
    // Функция инициализации обратного отсчета
    function initCountdown(eventDate) {
        const daysElement = document.getElementById('days');
        const hoursElement = document.getElementById('hours');
        const minutesElement = document.getElementById('minutes');
        const secondsElement = document.getElementById('seconds');
        
        function updateCountdown() {
            const now = new Date().getTime();
            const timeLeft = eventDate.getTime() - now;
            
            if (timeLeft < 0) {
                // Если дата уже прошла, берем следующую дату (28 февраля следующего года)
                const nextYearDate = new Date(currentYear + 1, 1, 28, 17, 0, 0);
                const nextYearTimeLeft = nextYearDate.getTime() - now;
                updateDisplay(nextYearTimeLeft);
                return;
            }
            
            updateDisplay(timeLeft);
        }
        
        function updateDisplay(timeLeft) {
            const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            
            daysElement.textContent = days.toString().padStart(2, '0');
            hoursElement.textContent = hours.toString().padStart(2, '0');
            minutesElement.textContent = minutes.toString().padStart(2, '0');
            secondsElement.textContent = seconds.toString().padStart(2, '0');
        }
        
        // Обновляем счетчик каждую секунду
        updateCountdown();
        setInterval(updateCountdown, 1000);
    }
    
    // Функция инициализации управления музыкой
    function initMusicToggle() {
        let isPlaying = false;
        
        // Проверяем, поддерживает ли браузер автовоспроизведение
        bgMusic.volume = 0.3;
        
        musicToggle.addEventListener('click', function() {
            if (isPlaying) {
                bgMusic.pause();
                musicToggle.innerHTML = '<i class="fas fa-music"></i><span class="music-text">Музыка</span>';
                musicToggle.style.opacity = '0.7';
            } else {
                // Пытаемся воспроизвести музыку
                const playPromise = bgMusic.play();
                
                if (playPromise !== undefined) {
                    playPromise.then(() => {
                        // Музыка успешно запущена
                        musicToggle.innerHTML = '<i class="fas fa-pause"></i><span class="music-text">Пауза</span>';
                        musicToggle.style.opacity = '1';
                        isPlaying = true;
                    }).catch(error => {
                        // Автовоспроизведение заблокировано
                        console.log("Автовоспроизведение заблокировано браузером");
                        showMusicAlert();
                    });
                }
            }
        });
        
        // Функция показа предупреждения о музыке
        function showMusicAlert() {
            rsvpResponse.innerHTML = `
                <p><i class="fas fa-exclamation-triangle"></i> Автовоспроизведение музыки заблокировано браузером.</p>
                <p>Нажми на кнопку с музыкой в правом нижнем углу, чтобы включить.</p>
            `;
            
            // Через 5 секунд убираем сообщение
            setTimeout(() => {
                rsvpResponse.innerHTML = '<p>Нажми на одну из кнопок выше, чтобы подтвердить участие</p>';
            }, 5000);
        }
    }
    
    // Функция настройки обработчиков событий
    function setupEventListeners() {
        // Кнопка призыва к действию
        ctaButton.addEventListener('click', function() {
            document.getElementById('mainInfo').scrollIntoView({ 
                behavior: 'smooth' 
            });
        });
        
        // Кнопки подтверждения участия
        confirmBtn.addEventListener('click', function() {
            handleRSVP('confirm', 'Твой подтверждён! Жду тебя на своём 18-летии!');
        });
        
        declineBtn.addEventListener('click', function() {
            handleRSVP('decline', 'Очень жаль, что ты не сможешь прийти. Буду скучать!');
        });
        
        maybeBtn.addEventListener('click', function() {
            handleRSVP('maybe', 'Хорошо, дай знать, как только определишься!');
        });
        
        // Закрытие модального окна
        modalClose.addEventListener('click', closeModal);
        modalOkBtn.addEventListener('click', closeModal);
        
        // Закрытие модального окна по клику на оверлей
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
        
        // Плавная прокрутка для всех внутренних ссылок
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            });
        });
        
        // Анимация элементов при прокрутке
        setupScrollAnimations();
    }
    
    // Функция обработки подтверждения участия
    function handleRSVP(type, message) {
        // Обновляем текст ответа
        let icon, color;
        
        switch(type) {
            case 'confirm':
                icon = 'fas fa-check-circle';
                color = '#4CAF50';
                break;
            case 'decline':
                icon = 'fas fa-times-circle';
                color = '#f44336';
                break;
            case 'maybe':
                icon = 'fas fa-question-circle';
                color = '#FF9800';
                break;
        }
        
        rsvpResponse.innerHTML = `
            <p><i class="${icon}" style="color: ${color}; font-size: 1.5rem; margin-bottom: 10px;"></i></p>
            <p>${message}</p>
        `;
        
        // Запускаем конфетти для подтверждения
        if (type === 'confirm') {
            launchConfetti();
        }
        
        // Показываем модальное окно
        setTimeout(() => {
            showModal(type);
        }, 500);
        
        // Здесь можно отправить данные на сервер
        console.log(`Пользователь ответил: ${type}`);
    }
    
    // Функция показа модального окна
    function showModal(type) {
        const modalTitle = document.querySelector('.modal-title');
        const modalText = document.querySelector('.modal-text');
        const modalIcon = document.querySelector('.modal-icon i');
        
        switch(type) {
            case 'confirm':
                modalTitle.textContent = 'Отлично! Жду тебя!';
                modalText.textContent = 'Твой подтверждён! Жду тебя на своём 18-летии!';
                modalIcon.className = 'fas fa-check-circle';
                break;
            case 'decline':
                modalTitle.textContent = 'Очень жаль';
                modalText.textContent = 'Спасибо, что дал знать. Надеюсь увидеться в другой раз!';
                modalIcon.className = 'fas fa-heart-broken';
                break;
            case 'maybe':
                modalTitle.textContent = 'Понятно';
                modalText.textContent = 'Хорошо, дай знать, как только определишься!';
                modalIcon.className = 'fas fa-question-circle';
                break;
        }
        
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Блокируем прокрутку
    }
    
    // Функция закрытия модального окна
    function closeModal() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto'; // Разблокируем прокрутку
    }
    
    // Функция настройки анимации при прокрутке
    function setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, observerOptions);
        
        // Наблюдаем за элементами для анимации
        document.querySelectorAll('.info-card, .timeline-item, .countdown-container').forEach(el => {
            observer.observe(el);
        });
    }
    
    // Функция запуска конфетти
    function launchConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        const ctx = canvas.getContext('2d');
        
        // Устанавливаем размер холста
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const confettiPieces = [];
        const colors = ['#9c27b0', '#ff4081', '#673ab7', '#2196f3', '#4caf50'];
        
        // Создаем частицы конфетти
        for (let i = 0; i < 150; i++) {
            confettiPieces.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                radius: Math.random() * 10 + 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                speed: Math.random() * 3 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 10 - 5
            });
        }
        
        // Анимация конфетти
        function animateConfetti() {
            requestAnimationFrame(animateConfetti);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            confettiPieces.forEach(piece => {
                // Обновляем позицию
                piece.y += piece.speed;
                piece.x += Math.sin(piece.y * 0.01) * 1;
                piece.rotation += piece.rotationSpeed;
                
                // Если частица упала за пределы экрана, перемещаем её наверх
                if (piece.y > canvas.height) {
                    piece.y = -piece.radius;
                    piece.x = Math.random() * canvas.width;
                }
                
                // Рисуем частицу
                ctx.save();
                ctx.translate(piece.x, piece.y);
                ctx.rotate(piece.rotation * Math.PI / 180);
                ctx.fillStyle = piece.color;
                ctx.fillRect(-piece.radius / 2, -piece.radius / 2, piece.radius, piece.radius);
                ctx.restore();
            });
        }
        
        // Запускаем анимацию на 3 секунды
        animateConfetti();
        setTimeout(() => {
            // Останавливаем анимацию
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            confettiPieces.length = 0;
        }, 3000);
    }
    
    // Обработчик изменения размера окна
    window.addEventListener('resize', function() {
        // Обновляем размер холста конфетти
        const canvas = document.getElementById('confettiCanvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
});