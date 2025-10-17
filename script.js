// Sayfa yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    // İnteraktif kalp tıklama efekti
    const interactiveHeart = document.getElementById('interactiveHeart');
    
    interactiveHeart.addEventListener('click', function(e) {
        createFloatingHearts();
        showLoveMessage();
        createParticleExplosion();
        createNeonEffect();
        
        // Kalp butonuna basınca ekranın o tarafına iltifatları göster
        const rect = interactiveHeart.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        showDirectionalCompliments(centerX, centerY);
    });
    
    // Telefon için özel touch efektleri
    interactiveHeart.addEventListener('touchstart', function(e) {
        e.preventDefault();
        createTouchEffect(e.touches[0].clientX, e.touches[0].clientY);
        createFloatingHearts();
        showLoveMessage();
        createParticleExplosion();
        createNeonEffect();
        
        // Kalp butonuna basınca ekranın o tarafına iltifatları göster
        const rect = interactiveHeart.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        showDirectionalCompliments(centerX, centerY);
        
        // Telefon için haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
    });
    
    // Mesaj kartlarına hover efekti
    const messageCards = document.querySelectorAll('.message-card');
    messageCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Fotoğrafa tıklama efekti
    const mainPhoto = document.querySelector('.main-photo');
    if (mainPhoto) {
        mainPhoto.addEventListener('click', function() {
            createPhotoEffect();
        });
        
        // Telefon için touch efekti
        mainPhoto.addEventListener('touchstart', handlePhotoTouchStart, { passive: false });
        mainPhoto.addEventListener('touchend', handlePhotoTouchEnd);
    }
    
    // Sayfa scroll efekti
    let lastScrollY = 0;
    let scrollDirection = '';
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const parallax = document.querySelector('.hero');
        if (parallax) {
            parallax.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
        
        // Scroll yönünü belirle
        if (scrolled > lastScrollY) {
            scrollDirection = 'down';
        } else if (scrolled < lastScrollY) {
            scrollDirection = 'up';
        }
        
        lastScrollY = scrolled;
        
        // Yukarı scroll yapınca kalp yağmuru
        if (scrollDirection === 'up' && scrolled > 100) {
            createScrollHeartRain();
        }
    });
    
    // Rastgele kalp yağmuru
    setInterval(createRandomHeart, 3000);
    
    // Sayfa yüklendiğinde hoş geldin mesajı
    setTimeout(showWelcomeMessage, 1000);
});
// Telefon: Uzun basma ile lightbox
let touchTimerId = null;
function handlePhotoTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    createTouchEffect(touch.clientX, touch.clientY);
    if (navigator.vibrate) navigator.vibrate([50]);
    touchTimerId = setTimeout(() => {
        openLightbox();
    }, 500); // 500ms uzun basma
}

function handlePhotoTouchEnd() {
    if (touchTimerId) {
        clearTimeout(touchTimerId);
        touchTimerId = null;
    }
}

function openLightbox() {
    const photoEl = document.querySelector('.main-photo');
    if (!photoEl) return;
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';

    const content = document.createElement('div');
    content.className = 'lightbox-content';

    const img = document.createElement('img');
    img.className = 'lightbox-image';
    img.src = photoEl.src;
    img.alt = photoEl.alt || 'Ebrar';

    const caption = document.createElement('div');
    caption.className = 'lightbox-caption';
    caption.textContent = 'Yakınlaştırmak için kaydırın · Kapatmak için dokunun';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', 'Kapat');
    closeBtn.textContent = '✕';

    content.appendChild(img);
    content.appendChild(caption);
    content.appendChild(closeBtn);
    overlay.appendChild(content);
    document.body.appendChild(overlay);

    function close() {
        overlay.remove();
    }
    overlay.addEventListener('click', close);
    closeBtn.addEventListener('click', close);

    // Pinch-to-zoom, çift dokunma zoom ve pan
    let scale = 1;
    let startScale = 1;
    let startDistance = 0;
    let isPanning = false;
    let panStartX = 0;
    let panStartY = 0;
    let translateX = 0;
    let translateY = 0;
    let lastTouchEndTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    img.style.transformOrigin = 'center center';

    function applyTransform() {
        img.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    }

    function getDistance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.hypot(dx, dy);
    }

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function getBounds() {
        const rect = img.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const excessX = Math.max(0, (rect.width * scale - vw) / 2);
        const excessY = Math.max(0, (rect.height * scale - vh) / 2);
        return { x: excessX, y: excessY };
    }

    function onTouchStart(e) {
        if (e.touches.length === 2) {
            startDistance = getDistance(e.touches);
            startScale = scale;
        } else if (e.touches.length === 1) {
            isPanning = scale > 1;
            panStartX = e.touches[0].clientX - translateX;
            panStartY = e.touches[0].clientY - translateY;
        }
    }

    function onTouchMove(e) {
        if (e.touches.length === 2) {
            e.preventDefault();
            const newDistance = getDistance(e.touches);
            const nextScale = clamp((newDistance / startDistance) * startScale, 1, 3);
            scale = nextScale;
            // Ölçek değişirken panni hafif sınırla
            const bounds = getBounds();
            translateX = clamp(translateX, -bounds.x, bounds.x);
            translateY = clamp(translateY, -bounds.y, bounds.y);
            applyTransform();
        } else if (e.touches.length === 1 && isPanning) {
            e.preventDefault();
            const x = e.touches[0].clientX;
            const y = e.touches[0].clientY;
            const bounds = getBounds();
            translateX = clamp(x - panStartX, -bounds.x, bounds.x);
            translateY = clamp(y - panStartY, -bounds.y, bounds.y);
            applyTransform();
        }
    }

    function onTouchEnd(e) {
        // Çift dokunma zoom toggle
        const now = Date.now();
        const dt = now - lastTouchEndTime;
        lastTouchEndTime = now;

        // Tek parmakla aşağı kaydırma kapatma (zoom yokken)
        if (!isPanning && scale === 1 && e.changedTouches && e.changedTouches[0]) {
            const endY = e.changedTouches[0].clientY;
            // Basit eşik: ekranın alt yarısına hızlı iniş ise kapat
            // (Daha gelişmiş hareket takibi gereksiz karmaşık olabilir)
            if (endY > window.innerHeight * 0.8) {
                close();
            }
        }

        // Double-tap: 300ms içinde ikinci dokunuş
        if (dt < 300 && e.changedTouches && e.changedTouches[0]) {
            const tapX = e.changedTouches[0].clientX;
            const tapY = e.changedTouches[0].clientY;
            const toggleTo = scale > 1 ? 1 : 2;
            scale = toggleTo;
            // Yakınlaştırmada pansız merkezle
            if (scale === 1) {
                translateX = 0;
                translateY = 0;
            } else {
                // Dokunulan noktayı merkeze almaya yaklaş
                const centerX = window.innerWidth / 2;
                const centerY = window.innerHeight / 2;
                translateX += (centerX - tapX) * 0.3;
                translateY += (centerY - tapY) * 0.3;
                const b = getBounds();
                translateX = clamp(translateX, -b.x, b.x);
                translateY = clamp(translateY, -b.y, b.y);
            }
            applyTransform();
        }

        if (e.touches && e.touches.length === 0) {
            isPanning = false;
            // Ölçek 1'in altına sarkarsa toparla
            if (scale < 1) scale = 1;
            const b = getBounds();
            translateX = clamp(translateX, -b.x, b.x);
            translateY = clamp(translateY, -b.y, b.y);
            applyTransform();
        }
    }

    // Olay bağlama (passive:false ile kaydırmayı engelleyebilmek için)
    overlay.addEventListener('touchstart', onTouchStart, { passive: false });
    overlay.addEventListener('touchmove', onTouchMove, { passive: false });
    overlay.addEventListener('touchend', onTouchEnd, { passive: false });
}

// Telefon: Sallayınca kalp yağmuru
let lastShakeTime = 0;
let lastAccel = { x: null, y: null, z: null };
const SHAKE_THRESHOLD = 15; // yakl. m/s^2

if (typeof window.DeviceMotionEvent !== 'undefined') {
    window.addEventListener('devicemotion', function(event) {
        const acc = event.accelerationIncludingGravity || event.acceleration;
        if (!acc) return;

        const curTime = Date.now();
        if ((curTime - lastShakeTime) < 1000) return; // 1 sn cooldown

        if (lastAccel.x !== null) {
            const deltaX = Math.abs(acc.x - lastAccel.x);
            const deltaY = Math.abs(acc.y - lastAccel.y);
            const deltaZ = Math.abs(acc.z - lastAccel.z);
            const magnitude = deltaX + deltaY + deltaZ;
            if (magnitude > SHAKE_THRESHOLD) {
                lastShakeTime = curTime;
                createHeartRain();
                if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
            }
        }

        lastAccel = { x: acc.x, y: acc.y, z: acc.z };
    });
}


// Uçan kalpler oluşturma fonksiyonu
function createFloatingHearts() {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.innerHTML = '❤️';
    heart.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        font-size: 2rem;
        pointer-events: none;
        z-index: 1000;
        animation: heartFloatUp 2s ease-out forwards;
    `;
    
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 2000);
}

// Aşk mesajı gösterme fonksiyonu
function showLoveMessage() {
    const messages = [
        "Ebrar, sen benim her şeyimsin! ❤️",
        "Seni seviyorum canım! 💕",
        "Gözlerin yıldızlar kadar güzel! ✨",
        "Sen benim kalbimin sahibisin! 💖",
        "Her gün seni düşünmek beni mutlu ediyor! 🌹",
        "Sen bir meleksin Ebrar! 👼",
        "Aşkım sonsuz! 💝",
        "Sen benim rüyam! 💭"
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = randomMessage;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20%;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(255, 107, 157, 0.9);
        color: white;
        padding: 20px 30px;
        border-radius: 50px;
        font-size: 1.2rem;
        font-weight: bold;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: messageSlideIn 0.5s ease-out;
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'messageSlideOut 0.5s ease-in forwards';
        setTimeout(() => {
            messageDiv.remove();
        }, 500);
    }, 3000);
}

// Fotoğraf efekti
function createPhotoEffect() {
    const photo = document.querySelector('.main-photo');
    if (photo) {
        photo.style.animation = 'photoGlow 1s ease-in-out';
        setTimeout(() => {
            photo.style.animation = '';
        }, 1000);
    }
}

// Rastgele kalp oluşturma
function createRandomHeart() {
    const heart = document.createElement('div');
    heart.innerHTML = '💕';
    heart.style.cssText = `
        position: fixed;
        top: 100vh;
        left: ${Math.random() * 100}vw;
        font-size: ${Math.random() * 20 + 15}px;
        pointer-events: none;
        z-index: 100;
        animation: heartRain ${Math.random() * 3 + 2}s linear forwards;
        opacity: ${Math.random() * 0.5 + 0.5};
    `;
    
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 5000);
}

// Hoş geldin mesajı
function showWelcomeMessage() {
    const welcomeDiv = document.createElement('div');
    welcomeDiv.innerHTML = 'Ebrar\'a Hoş Geldin! ❤️';
    welcomeDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(45deg, #ff6b9d, #ff9ec7);
        color: white;
        padding: 30px 50px;
        border-radius: 20px;
        font-size: 1.5rem;
        font-weight: bold;
        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        z-index: 1002;
        animation: welcomeFadeIn 1s ease-out;
    `;
    
    document.body.appendChild(welcomeDiv);
    
    setTimeout(() => {
        welcomeDiv.style.animation = 'welcomeFadeOut 1s ease-in forwards';
        setTimeout(() => {
            welcomeDiv.remove();
        }, 1000);
    }, 3000);
}

// CSS animasyonları ekleme
const style = document.createElement('style');
style.textContent = `
    @keyframes heartFloatUp {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        50% {
            transform: translate(-50%, -150%) scale(1.2);
            opacity: 0.8;
        }
        100% {
            transform: translate(-50%, -300%) scale(0.5);
            opacity: 0;
        }
    }
    
    @keyframes messageSlideIn {
        0% {
            transform: translateX(-50%) translateY(-50px);
            opacity: 0;
        }
        100% {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }
    
    @keyframes messageSlideOut {
        0% {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        100% {
            transform: translateX(-50%) translateY(-50px);
            opacity: 0;
        }
    }
    
    @keyframes photoGlow {
        0%, 100% {
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        50% {
            box-shadow: 0 10px 30px rgba(255,107,157,0.8), 0 0 50px rgba(255,107,157,0.5);
        }
    }
    
    @keyframes heartRain {
        0% {
            transform: translateY(0) rotate(0deg);
        }
        100% {
            transform: translateY(-100vh) rotate(360deg);
        }
    }
    
    @keyframes welcomeFadeIn {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0;
        }
        100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
    }
    
    @keyframes welcomeFadeOut {
        0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Klavye tuşları ile özel efektler
document.addEventListener('keydown', function(e) {
    if (e.key === ' ') { // Boşluk tuşu
        e.preventDefault();
        createFloatingHearts();
    } else if (e.key === 'Enter') { // Enter tuşu
        e.preventDefault();
        showLoveMessage();
    }
});

// Mouse hareketi ile kalp efekti
let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Rastgele kalp oluşturma (çok sık olmaması için)
    if (Math.random() < 0.01) {
        const heart = document.createElement('div');
        heart.innerHTML = '💖';
        heart.style.cssText = `
            position: fixed;
            top: ${mouseY}px;
            left: ${mouseX}px;
            font-size: 15px;
            pointer-events: none;
            z-index: 100;
            animation: mouseHeart 1s ease-out forwards;
        `;
        
        document.body.appendChild(heart);
        
        setTimeout(() => {
            heart.remove();
        }, 1000);
    }
});

// Mouse kalp animasyonu
const mouseStyle = document.createElement('style');
mouseStyle.textContent = `
    @keyframes mouseHeart {
        0% {
            transform: scale(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: scale(1.5) rotate(180deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(mouseStyle);

// Partikül patlaması efekti
function createParticleExplosion() {
    const colors = ['#ff6b9d', '#ff9ec7', '#ffb6c1', '#ffc0cb', '#ff69b4'];
    const symbols = ['💕', '💖', '💗', '💝', '💘', '💞', '💓', '💟'];
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
        particle.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            font-size: ${Math.random() * 20 + 15}px;
            pointer-events: none;
            z-index: 1000;
            animation: particleExplosion ${Math.random() * 2 + 1}s ease-out forwards;
            color: ${colors[Math.floor(Math.random() * colors.length)]};
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 3000);
    }
}

// Neon efekt
function createNeonEffect() {
    const neonDiv = document.createElement('div');
    neonDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: radial-gradient(circle, rgba(255,107,157,0.1) 0%, transparent 70%);
        pointer-events: none;
        z-index: 999;
        animation: neonFlash 1s ease-out;
    `;
    
    document.body.appendChild(neonDiv);
    
    setTimeout(() => {
        neonDiv.remove();
    }, 1000);
}

// Arda'ya özel mesajlar
function showArdaMessage() {
    const ardaMessages = [
        "Arda'dan Ebrar'a sonsuz aşk! 💕",
        "Sevgilim Ebrar, sen benim her şeyimsin! 💖",
        "Arda'nın kalbi sadece senin için atıyor! 💗",
        "Ebrar, sen benim rüyam, aşkım, her şeyimsin! 💝",
        "Arda'dan Ebrar'a: Seni seviyorum canım! 💘",
        "Sevgilim, gözlerin yıldızlar kadar güzel! ✨",
        "Arda'nın aşkı sonsuz, sadece senin için! 💞"
    ];
    
    const randomMessage = ardaMessages[Math.floor(Math.random() * ardaMessages.length)];
    
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = randomMessage;
    messageDiv.style.cssText = `
        position: fixed;
        top: 30%;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(45deg, #ff6b9d, #ff9ec7);
        color: white;
        padding: 25px 40px;
        border-radius: 50px;
        font-size: 1.3rem;
        font-weight: bold;
        box-shadow: 0 15px 40px rgba(255,107,157,0.4);
        z-index: 1001;
        animation: ardaMessageSlide 0.6s ease-out;
        border: 2px solid rgba(255,255,255,0.3);
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'ardaMessageSlideOut 0.6s ease-in forwards';
        setTimeout(() => {
            messageDiv.remove();
        }, 600);
    }, 4000);
}

// Yönlü iltifatlar - kalp butonuna basınca ekranın o tarafına göster
function showDirectionalCompliments(centerX, centerY) {
    const compliments = [
        "Ebrar, sen bir meleksin! 👼",
        "Gözlerin yıldızlar kadar parlak! ✨",
        "Sen benim kalbimin sahibisin! 💖",
        "Gülüşün güneş kadar sıcak! ☀️",
        "Sen benim rüyam, aşkım! 💕",
        "Her gün seni düşünmek beni mutlu ediyor! 🌹",
        "Sen benim her şeyimsin! 💝",
        "Aşkım sonsuz, sadece senin için! 💘",
        "Sen bir prensessin! 👑",
        "Güzelliğin beni büyülüyor! 🪄"
    ];
    
    // Ekranın farklı bölgelerine iltifatları dağıt
    const positions = [
        { x: centerX - 200, y: centerY - 100, text: compliments[0] },
        { x: centerX + 200, y: centerY - 100, text: compliments[1] },
        { x: centerX - 150, y: centerY + 100, text: compliments[2] },
        { x: centerX + 150, y: centerY + 100, text: compliments[3] },
        { x: centerX - 250, y: centerY, text: compliments[4] },
        { x: centerX + 250, y: centerY, text: compliments[5] }
    ];
    
    positions.forEach((pos, index) => {
        setTimeout(() => {
            const complimentDiv = document.createElement('div');
            complimentDiv.innerHTML = pos.text;
            complimentDiv.style.cssText = `
                position: fixed;
                top: ${pos.y}px;
                left: ${pos.x}px;
                background: linear-gradient(45deg, #ff6b9d, #ff9ec7);
                color: white;
                padding: 15px 25px;
                border-radius: 25px;
                font-size: 1rem;
                font-weight: bold;
                box-shadow: 0 10px 25px rgba(255,107,157,0.4);
                z-index: 1001;
                animation: directionalCompliment 3s ease-out forwards;
                border: 2px solid rgba(255,255,255,0.3);
                max-width: 200px;
                text-align: center;
            `;
            
            document.body.appendChild(complimentDiv);
            
            setTimeout(() => {
                complimentDiv.remove();
            }, 3000);
        }, index * 200);
    });
}

// Gelişmiş animasyonlar
const advancedStyle = document.createElement('style');
advancedStyle.textContent = `
    @keyframes particleExplosion {
        0% {
            transform: translate(-50%, -50%) scale(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translate(calc(-50% + ${Math.random() * 400 - 200}px), calc(-50% + ${Math.random() * 400 - 200}px)) scale(1.5) rotate(720deg);
            opacity: 0;
        }
    }
    
    @keyframes neonFlash {
        0% {
            opacity: 0;
            transform: scale(0.5);
        }
        50% {
            opacity: 0.3;
            transform: scale(1.2);
        }
        100% {
            opacity: 0;
            transform: scale(1.5);
        }
    }
    
    @keyframes ardaMessageSlide {
        0% {
            transform: translateX(-50%) translateY(-100px) scale(0.5);
            opacity: 0;
        }
        100% {
            transform: translateX(-50%) translateY(0) scale(1);
            opacity: 1;
        }
    }
    
    @keyframes ardaMessageSlideOut {
        0% {
            transform: translateX(-50%) translateY(0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translateX(-50%) translateY(-100px) scale(0.5);
            opacity: 0;
        }
    }
    
    @keyframes directionalCompliment {
        0% {
            transform: translate(-50%, -50%) scale(0) rotate(0deg);
            opacity: 0;
        }
        20% {
            transform: translate(-50%, -50%) scale(1.1) rotate(5deg);
            opacity: 1;
        }
        80% {
            transform: translate(-50%, -50%) scale(1) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(0.8) rotate(-5deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(advancedStyle);

// Arda'nın özel imzası için özel efekt
setInterval(() => {
    if (Math.random() < 0.1) {
        showArdaMessage();
    }
}, 5000);

// Telefon için özel çift dokunma efekti
let lastTouchTime = 0;
document.addEventListener('touchend', function(e) {
    const currentTime = new Date().getTime();
    const touchTime = currentTime - lastTouchTime;
    
    if (touchTime < 500 && touchTime > 0) {
        // Çift dokunma - özel efekt
        createDoubleTouchEffect(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        
        // Telefon için haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100, 50, 100]);
        }
    }
    
    lastTouchTime = currentTime;
});

// Çift dokunma efekti
function createDoubleTouchEffect(x, y) {
    // Kalp patlaması
    for (let i = 0; i < 10; i++) {
        const heart = document.createElement('div');
        heart.innerHTML = ['💕', '💖', '💗', '💝', '💘'][Math.floor(Math.random() * 5)];
        heart.style.cssText = `
            position: fixed;
            top: ${y}px;
            left: ${x}px;
            font-size: ${Math.random() * 15 + 20}px;
            pointer-events: none;
            z-index: 1000;
            animation: doubleTouchExplosion 1.5s ease-out forwards;
            color: ${['#ff6b9d', '#ff9ec7', '#ffb6c1'][Math.floor(Math.random() * 3)]};
        `;
        
        document.body.appendChild(heart);
        
        setTimeout(() => {
            heart.remove();
        }, 1500);
    }
    
    // Özel mesaj
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = '💕 Çift Dokunma Aşkı! 💕';
    messageDiv.style.cssText = `
        position: fixed;
        top: ${y - 50}px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(45deg, #ff6b9d, #ff9ec7);
        color: white;
        padding: 15px 25px;
        border-radius: 25px;
        font-size: 1.1rem;
        font-weight: bold;
        box-shadow: 0 10px 25px rgba(255,107,157,0.4);
        z-index: 1001;
        animation: doubleTouchMessage 2s ease-out;
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 2000);
}

// Telefon için özel animasyonlar
const doubleTouchStyle = document.createElement('style');
doubleTouchStyle.textContent = `
    @keyframes doubleTouchExplosion {
        0% {
            transform: translate(-50%, -50%) scale(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translate(calc(-50% + ${Math.random() * 200 - 100}px), calc(-50% + ${Math.random() * 200 - 100}px)) scale(1.5) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes doubleTouchMessage {
        0% {
            transform: translateX(-50%) translateY(-20px) scale(0.8);
            opacity: 0;
        }
        50% {
            transform: translateX(-50%) translateY(0) scale(1.1);
            opacity: 1;
        }
        100% {
            transform: translateX(-50%) translateY(0) scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(doubleTouchStyle);

// Telefon için özel touch efekti
function createTouchEffect(x, y) {
    const touchEffect = document.createElement('div');
    touchEffect.style.cssText = `
        position: fixed;
        top: ${y}px;
        left: ${x}px;
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(255,107,157,0.6) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        z-index: 1000;
        animation: touchRipple 1s ease-out forwards;
        transform: translate(-50%, -50%);
    `;
    
    document.body.appendChild(touchEffect);
    
    setTimeout(() => {
        touchEffect.remove();
    }, 1000);
}

// Telefon için özel swipe efektleri
let startY = 0;
let startX = 0;

document.addEventListener('touchstart', function(e) {
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
});

document.addEventListener('touchend', function(e) {
    const endY = e.changedTouches[0].clientY;
    const endX = e.changedTouches[0].clientX;
    const diffY = startY - endY;
    const diffX = startX - endX;
    
    // Yukarı swipe - kalp yağmuru
    if (diffY > 50) {
        createHeartRain();
        // Telefon için haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }
    }
    
    // Aşağı swipe - aşk mesajı (kaldırıldı)
    // if (diffY < -50) {
    //     showArdaMessage();
    //     // Telefon için haptic feedback
    //     if (navigator.vibrate) {
    //         navigator.vibrate([150, 75, 150]);
    //     }
    // }
    
    // Sağa swipe - partikül efekti
    if (diffX > 50) {
        createParticleExplosion();
        // Telefon için haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100, 50, 100]);
        }
    }
    
    // Sola swipe - neon efekt
    if (diffX < -50) {
        createNeonEffect();
        // Telefon için haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([75, 25, 75, 25, 75]);
        }
    }
});

// Kalp yağmuru efekti
function createHeartRain() {
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.innerHTML = ['💕', '💖', '💗', '💝', '💘'][Math.floor(Math.random() * 5)];
            heart.style.cssText = `
                position: fixed;
                top: -50px;
                left: ${Math.random() * window.innerWidth}px;
                font-size: ${Math.random() * 20 + 15}px;
                pointer-events: none;
                z-index: 100;
                animation: heartRainFall 3s linear forwards;
            `;
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.remove();
            }, 3000);
        }, i * 100);
    }
}

// Scroll ile tetiklenen kalp yağmuru
let scrollHeartCooldown = false;

function createScrollHeartRain() {
    if (scrollHeartCooldown) return;
    
    scrollHeartCooldown = true;
    
    // Daha fazla kalp ile yağmur efekti
    for (let i = 0; i < 25; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            const heartTypes = ['💕', '💖', '💗', '💝', '💘', '💞', '💓', '💟', '💌', '💋'];
            heart.innerHTML = heartTypes[Math.floor(Math.random() * heartTypes.length)];
            
            heart.style.cssText = `
                position: fixed;
                top: -50px;
                left: ${Math.random() * window.innerWidth}px;
                font-size: ${Math.random() * 25 + 20}px;
                pointer-events: none;
                z-index: 100;
                animation: scrollHeartRain 4s linear forwards;
                color: ${['#ff6b9d', '#ff9ec7', '#ffb6c1', '#ffc0cb', '#ff69b4'][Math.floor(Math.random() * 5)]};
            `;
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.remove();
            }, 4000);
        }, i * 50);
    }
    
    // Cooldown süresi
    setTimeout(() => {
        scrollHeartCooldown = false;
    }, 2000);
}

// Telefon için özel animasyonlar
const phoneStyle = document.createElement('style');
phoneStyle.textContent = `
    @keyframes touchRipple {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
        }
    }
    
    @keyframes heartRainFall {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes scrollHeartRain {
        0% {
            transform: translateY(0) rotate(0deg) scale(0.5);
            opacity: 1;
        }
        20% {
            transform: translateY(20vh) rotate(72deg) scale(1);
            opacity: 0.9;
        }
        50% {
            transform: translateY(50vh) rotate(180deg) scale(1.2);
            opacity: 0.7;
        }
        80% {
            transform: translateY(80vh) rotate(288deg) scale(0.8);
            opacity: 0.4;
        }
        100% {
            transform: translateY(100vh) rotate(360deg) scale(0.3);
            opacity: 0;
        }
    }
    
    /* Telefon için özel hover efektleri */
    @media (hover: none) and (pointer: coarse) {
        .message-card:active {
            transform: translateY(-5px) scale(1.02);
            transition: transform 0.1s ease;
            box-shadow: 0 20px 50px rgba(255,107,157,0.3);
        }
        
        .interactive-heart:active {
            transform: scale(1.3);
            transition: transform 0.1s ease;
            box-shadow: 0 10px 30px rgba(255,107,157,0.6);
        }
        
        .main-photo:active {
            transform: scale(1.15);
            transition: transform 0.1s ease;
            box-shadow: 0 15px 40px rgba(255,107,157,0.4);
        }
        
        .footer:active {
            transform: scale(1.02);
            transition: transform 0.1s ease;
        }
    }
    
    /* Telefon için özel touch animasyonları */
    @keyframes phoneTouch {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.1);
        }
        100% {
            transform: scale(1);
        }
    }
    
    @keyframes phoneShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-2px); }
        75% { transform: translateX(2px); }
    }
    
    @keyframes phoneGlow {
        0% {
            box-shadow: 0 0 5px rgba(255,107,157,0.3);
        }
        50% {
            box-shadow: 0 0 20px rgba(255,107,157,0.8);
        }
        100% {
            box-shadow: 0 0 5px rgba(255,107,157,0.3);
        }
    }
`;
document.head.appendChild(phoneStyle);
