// Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN = '8309178501:AAG472IsYFuWBcZ-ZpD_0uG7c__yrSOo9B8';
const TELEGRAM_CHAT_ID = '6338092457';

// Firebase Configuration
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBJvYkPau8vL61DWWRpSlFV8X_X8pOtJJk",
    authDomain: "supershopnazar.firebaseapp.com",
    projectId: "supershopnazar",
    storageBucket: "supershopnazar.firebasestorage.app",
    messagingSenderId: "306008768856",
    appId: "1:306008768856:web:2b2063041d47dbae13a52d"
};

// EmailJS Configuration - для відправки кодів на пошту
const EMAILJS_CONFIG = {
    serviceId: "service_d60h15g",
    templateId: "template_e1elx8h",
    publicKey: "YYXpfIGctZo23U4MY"
};

// Admin Configuration
const ADMIN_CODE = 'giveacesstoremake227';
// Email власника — автоматичний адмін доступ при вході через Google або email
const OWNER_EMAIL = 'kholiavanazar@gmail.com';
let isAdmin = false;
let db = null;
let firebaseInitialized = false;
let verificationCode = '';
let pendingUserData = null;

// Initialize Firebase
let auth = null;

async function initFirebase() {
    try {
        await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js');

        firebase.initializeApp(FIREBASE_CONFIG);
        db = firebase.firestore();
        auth = firebase.auth();
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        // Мова інтерфейсу Google
        auth.languageCode = 'uk';
        firebaseInitialized = true;
        console.log('✅ Firebase + Auth підключено!');
        return true;
    } catch (error) {
        console.error('Помилка Firebase:', error);
        return false;
    }
}

// Initialize EmailJS
async function initEmailJS() {
    try {
        await loadScript('https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js');
        if (EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY") {
            emailjs.init(EMAILJS_CONFIG.publicKey);
            console.log('✅ EmailJS підключено!');
            return true;
        }
        return false;
    } catch (error) {
        console.error('Помилка ініціалізації EmailJS:', error);
        return false;
    }
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Site Settings
let siteSettings = {
    // Shop name
    shopName: 'Назар Shop',
    
    // Theme
    currentTheme: 'default',
    
    // Hero Section
    heroTitle1: 'Преміум',
    heroTitle2: 'Колекція',
    heroTitle3: String(new Date().getFullYear()),
    heroSubtitle: 'Ексклюзивні товари для вибагливих покупців',
    
    // About Text
    aboutText: `Вітаємо вас у <strong>Назар Shop</strong> - вашому надійному партнері у світі якісних товарів!

Мене звати <strong>Назар</strong>, і я з гордістю представляю наш магазин, який базується в мальовничому селі <strong>Біла, Тернопільська область</strong>. Ми віримо, що якісні товари повинні бути доступні кожному, незалежно від місця проживання.

Наша місія - забезпечити наших клієнтів ексклюзивними товарами за найкращими цінами. Кожен продукт в нашому каталозі проходить ретельний відбір і перевірку якості.`,
    
    aboutValues: [
        { icon: '⭐', title: 'Якість', description: 'Тільки перевірені товари від надійних постачальників' },
        { icon: '🤝', title: 'Довіра', description: 'Прозорі умови співпраці та чесні відгуки' },
        { icon: '💚', title: 'Турбота', description: 'Індивідуальний підхід до кожного клієнта' }
    ],
    
    // About Stats
    aboutStats: [
        { number: '500+', label: 'Задоволених клієнтів' },
        { number: '1000+', label: 'Успішних доставок' },
        { number: '24/7', label: 'Підтримка' }
    ],
    
    // Contacts
    contactPhone: '+380688381886',
    contactEmail: 'kholiavanazar@gmail.com',
    contactAddress: 'село Біла, Тернопільська область, Україна',
    contactSchedule: 'Пн-Нд: 9:00 - 21:00'
};

// Theme configurations
const themes = {
    default: {
        name: '🎨 Звичайний',
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#ec4899',
        icon: '✨'
    },
    christmas: {
        name: '🎄 Новорічний',
        primary: '#dc2626',
        secondary: '#16a34a',
        accent: '#fbbf24',
        icon: '🎅'
    },
    summer: {
        name: '☀️ Літній',
        primary: '#f59e0b',
        secondary: '#06b6d4',
        accent: '#10b981',
        icon: '🏖️'
    },
    spring: {
        name: '🌸 Весняний',
        primary: '#ec4899',
        secondary: '#a855f7',
        accent: '#84cc16',
        icon: '🦋'
    },
    autumn: {
        name: '🍂 Осінній',
        primary: '#ea580c',
        secondary: '#ca8a04',
        accent: '#dc2626',
        icon: '🍁'
    },
    valentine: {
        name: '💝 День закоханих',
        primary: '#ec4899',
        secondary: '#f43f5e',
        accent: '#be123c',
        icon: '💕'
    },
    halloween: {
        name: '🎃 Хеловін',
        primary: '#f97316',
        secondary: '#7c3aed',
        accent: '#000000',
        icon: '👻'
    },
    easter: {
        name: '🐰 Великдень',
        primary: '#a855f7',
        secondary: '#06b6d4',
        accent: '#fbbf24',
        icon: '🥚'
    }
};

// Hero Background configurations
const heroBackgrounds = {
    space: {
        name: '🌌 Космос',
        gradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        particles: true,
        icon: '🌌'
    },
    ocean: {
        name: '🌊 Океан',
        gradient: 'linear-gradient(135deg, #001a33 0%, #003d66 50%, #001a33 100%)',
        particles: true,
        icon: '🌊'
    },
    sunset: {
        name: '🌅 Захід сонця',
        gradient: 'linear-gradient(135deg, #2d1b4e 0%, #7c2d12 50%, #451a03 100%)',
        particles: true,
        icon: '🌅'
    },
    forest: {
        name: '🌲 Ліс',
        gradient: 'linear-gradient(135deg, #052e16 0%, #14532d 50%, #052e16 100%)',
        particles: true,
        icon: '🌲'
    },
    midnight: {
        name: '🌃 Північ',
        gradient: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)',
        particles: true,
        icon: '🌃'
    },
    aurora: {
        name: '✨ Північне сяйво',
        gradient: 'linear-gradient(135deg, #0f172a 0%, #134e4a 50%, #312e81 100%)',
        particles: true,
        icon: '✨'
    },
    custom: {
        name: '🖼️ Свій фон (URL)',
        gradient: '',
        particles: false,
        icon: '🖼️'
    }
};

// Hero Effects configurations
const heroEffects = {
    none: {
        name: '❌ Без ефектів',
        icon: '❌'
    },
    particles: {
        name: '✨ Частинки',
        icon: '✨'
    },
    stars: {
        name: '⭐ Зірки',
        icon: '⭐'
    },
    snow: {
        name: '❄️ Сніг',
        icon: '❄️'
    },
    bubbles: {
        name: '🔵 Бульбашки',
        icon: '🔵'
    },
    waves: {
        name: '🌊 Хвилі',
        icon: '🌊'
    },
    fireflies: {
        name: '🪲 Світлячки',
        icon: '🪲'
    },
    confetti: {
        name: '🎊 Конфетті',
        icon: '🎊'
    }
};

// Hero Text Colors
const heroTextColors = {
    white: {
        name: '⚪ Білий',
        color: '#ffffff',
        icon: '⚪'
    },
    gold: {
        name: '🟡 Золотий',
        color: '#fbbf24',
        icon: '🟡'
    },
    pink: {
        name: '🩷 Рожевий',
        color: '#f472b6',
        icon: '🩷'
    },
    cyan: {
        name: '🔵 Блакитний',
        color: '#22d3ee',
        icon: '🔵'
    },
    green: {
        name: '🟢 Зелений',
        color: '#4ade80',
        icon: '🟢'
    },
    purple: {
        name: '🟣 Фіолетовий',
        color: '#c084fc',
        icon: '🟣'
    },
    orange: {
        name: '🟠 Помаранчевий',
        color: '#fb923c',
        icon: '🟠'
    },
    custom: {
        name: '🎨 Свій колір',
        color: '',
        icon: '🎨'
    }
};

// Products Data
let products = [
    {
        id: 1,
        name: 'Елітний годинник',
        price: 5999,
        oldPrice: 7999,
        images: [
            'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500',
            'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500',
            'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 25,
        description: 'Преміум швейцарський годинник з автоматичним механізмом. Водонепроникний до 100 метрів.'
    },
    {
        id: 2,
        name: 'Бездротові навушники',
        price: 3499,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
            'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Преміум звук з активним шумозаглушенням. Час роботи до 30 годин.'
    },
    {
        id: 3,
        name: 'Шкіряна сумка',
        price: 4299,
        oldPrice: 5999,
        images: [
            'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 28,
        description: 'Італійська натуральна шкіра. Ручна робота. Множина відділень.'
    },
    {
        id: 4,
        name: 'Смарт-годинник Pro',
        price: 8999,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Найновіша модель з AMOLED дисплеєм. Моніторинг здоров\'я 24/7.'
    },
    {
        id: 5,
        name: 'Дизайнерські окуляри',
        price: 2799,
        oldPrice: 3999,
        images: [
            'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 30,
        description: 'Захист UV400. Поляризовані лінзи. Титанова оправа.'
    },
    {
        id: 6,
        name: 'Портативна колонка',
        price: 1999,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Потужний бас. Водонепроникна IPX7. Bluetooth 5.0.'
    },
    {
        id: 7,
        name: 'Пукікакі',
        price: 12345,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500'
        ],
        category: 'special',
        badge: 'new',
        discount: 0,
        description: 'Ексклюзивний преміум товар. Обмежена колекція. Унікальний дизайн та якість.'
    }
];

// State
let cart = [];
let currentUser = null;
let currentFilter = 'all';
let editingProductId = null;
let currentImageIndex = 0;


function scheduleYearUpdate() {
    const now = new Date();
    const cur = now.getFullYear();
    const saved = Number(siteSettings.heroTitle3);
    if (!isNaN(saved) && saved < cur) {
        siteSettings.heroTitle3 = String(cur);
        if (typeof renderHeroSection === 'function') renderHeroSection();
        if (typeof saveSiteSettings === 'function') saveSiteSettings();
    }
    const midnight = new Date(cur, now.getMonth(), now.getDate() + 1, 0, 0, 1);
    setTimeout(scheduleYearUpdate, midnight - now);
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Запуск додатку...');
    
    // CRITICAL: Force remove overlay on page load
    hideOverlay();
    closeModals();
    
    await initFirebase();
    await initEmailJS();
    await loadProducts();
    await loadSiteSettings();
    await checkUserSession();
    createParticles();
    loadCart();
    checkAdminStatus();
    initializeApp();
    
    // Double check overlay is hidden
    setTimeout(() => {
        hideOverlay();
        console.log('✅ Overlay перевірено та прибрано');
    }, 500);

    // Safety: every 2 seconds check if overlay is stuck
    setInterval(() => {
        const overlay = document.getElementById('overlay');
        if (!overlay) return;
        const anyModal = document.querySelector('.modal.active');
        if (!anyModal && overlay.classList.contains('active')) {
            overlay.classList.remove('active');
            console.warn('🔧 Overlay auto-fixed');
        }
    }, 2000);
});

function initializeApp() {
    console.log('🚀 Ініціалізація додатку...');
    
    renderProducts();
    setupEventListeners();
    updateCartUI();
    renderAboutPage();
    renderContactsPage();
    renderHeroSection();
    updateShopName();
    applyTheme();
    applyHeroBackground();
    scheduleYearUpdate();
    
    // CRITICAL: Ensure overlay is hidden after initialization
    hideOverlay();
    
    console.log('✅ Додаток готовий до роботи');
}

// Load/Save Products with Firebase
async function loadProducts() {
    if (firebaseInitialized && db) {
        try {
            const doc = await db.collection('shop').doc('products').get();
            if (doc.exists) {
                const data = doc.data();
                products = data.products || products;
                console.log('✅ Товари завантажено з Firebase');
            } else {
                // Save default products to Firebase
                await saveProducts();
            }
        } catch (error) {
            console.error('Помилка завантаження з Firebase:', error);
            loadProductsFromLocalStorage();
        }
    } else {
        loadProductsFromLocalStorage();
    }
    renderProducts();
}

function loadProductsFromLocalStorage() {
    const saved = localStorage.getItem('products');
    if (saved) {
        try {
            products = JSON.parse(saved);
        } catch (e) {
            console.error('Помилка завантаження товарів:', e);
        }
    }
}

async function saveProducts() {
    // Save to Firebase
    if (firebaseInitialized && db) {
        try {
            await db.collection('shop').doc('products').set({
                products: products,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('✅ Товари збережено в Firebase');
        } catch (error) {
            console.error('Помилка збереження в Firebase:', error);
        }
    }
    
    // Backup to localStorage
    try {
        localStorage.setItem('products', JSON.stringify(products));
        localStorage.setItem('products_backup', JSON.stringify(products));
        localStorage.setItem('products_timestamp', Date.now().toString());
    } catch (e) {
        console.error('Помилка збереження в localStorage:', e);
    }
}

async function loadSiteSettings() {
    if (firebaseInitialized && db) {
        try {
            const doc = await db.collection('shop').doc('settings').get();
            if (doc.exists) {
                const data = doc.data();
                const loadedSettings = data.settings || {};
                
                // Merge with defaults to ensure all properties exist
                siteSettings = {
                    shopName: loadedSettings.shopName || 'Назар Shop',
                    currentTheme: loadedSettings.currentTheme || 'default',
                    heroBackground: loadedSettings.heroBackground || 'space',
                    heroBackgroundImage: loadedSettings.heroBackgroundImage || '',
                    heroEffect: loadedSettings.heroEffect || 'particles',
                    heroTextColor: loadedSettings.heroTextColor || '#ffffff',
                    heroTitle1: loadedSettings.heroTitle1 || 'Преміум',
                    heroTitle2: loadedSettings.heroTitle2 || 'Колекція',
                    heroTitle3: loadedSettings.heroTitle3 || String(new Date().getFullYear()),
                    heroSubtitle: loadedSettings.heroSubtitle || 'Ексклюзивні товари для вибагливих покупців',
                    aboutText: loadedSettings.aboutText || siteSettings.aboutText,
                    aboutValues: loadedSettings.aboutValues || siteSettings.aboutValues,
                    aboutStats: loadedSettings.aboutStats || siteSettings.aboutStats,
                    contactPhone: loadedSettings.contactPhone || '+380688381886',
                    contactEmail: loadedSettings.contactEmail || 'kholiavanazar@gmail.com',
                    contactAddress: loadedSettings.contactAddress || 'село Біла, Тернопільська область, Україна',
                    contactSchedule: loadedSettings.contactSchedule || 'Пн-Нд: 9:00 - 21:00'
                };
                
                console.log('✅ Налаштування завантажено з Firebase:', siteSettings);
            } else {
                console.log('ℹ️ Налаштування не знайдено, використовуємо дефолтні');
                await saveSiteSettings();
            }
        } catch (error) {
            console.error('Помилка завантаження налаштувань:', error);
            loadSettingsFromLocalStorage();
        }
    } else {
        console.log('⚠️ Firebase не підключено, використовується localStorage');
        loadSettingsFromLocalStorage();
    }
    renderAboutPage();
    renderContactsPage();
    if (typeof applyHeroBackground === 'function') applyHeroBackground();
    if (typeof applyTheme === 'function') applyTheme();
    if (typeof renderHeroSection === 'function') renderHeroSection();
    if (typeof updateShopName === 'function') updateShopName();
}

function loadSettingsFromLocalStorage() {
    const saved = localStorage.getItem('siteSettings');
    if (saved) {
        try {
            const loadedSettings = JSON.parse(saved);
            // Merge with defaults to ensure all properties exist
            siteSettings = {
                shopName: loadedSettings.shopName || siteSettings.shopName,
                currentTheme: loadedSettings.currentTheme || siteSettings.currentTheme,
                heroBackground: loadedSettings.heroBackground || 'space',
                heroBackgroundImage: loadedSettings.heroBackgroundImage || '',
                heroEffect: loadedSettings.heroEffect || 'particles',
                heroTextColor: loadedSettings.heroTextColor || '#ffffff',
                heroTitle1: loadedSettings.heroTitle1 || siteSettings.heroTitle1,
                heroTitle2: loadedSettings.heroTitle2 || siteSettings.heroTitle2,
                heroTitle3: loadedSettings.heroTitle3 || siteSettings.heroTitle3,
                heroSubtitle: loadedSettings.heroSubtitle || siteSettings.heroSubtitle,
                aboutText: loadedSettings.aboutText || siteSettings.aboutText,
                aboutValues: loadedSettings.aboutValues || siteSettings.aboutValues,
                aboutStats: loadedSettings.aboutStats || siteSettings.aboutStats,
                contactPhone: loadedSettings.contactPhone || siteSettings.contactPhone,
                contactEmail: loadedSettings.contactEmail || siteSettings.contactEmail,
                contactAddress: loadedSettings.contactAddress || siteSettings.contactAddress,
                contactSchedule: loadedSettings.contactSchedule || siteSettings.contactSchedule
            };
            console.log('✅ Налаштування завантажено з localStorage:', siteSettings);
        } catch (e) {
            console.error('Помилка завантаження налаштувань:', e);
        }
    }
}

async function saveSiteSettings() {
    console.log('💾 Збереження налаштувань...', siteSettings);
    
    // Save to Firebase
    if (firebaseInitialized && db) {
        try {
            await db.collection('shop').doc('settings').set({
                settings: siteSettings,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('✅ Налаштування збережено в Firebase');
        } catch (error) {
            console.error('❌ Помилка збереження в Firebase:', error);
        }
    } else {
        console.warn('⚠️ Firebase не підключено, зберігається тільки в localStorage');
    }
    
    // Backup to localStorage
    try {
        localStorage.setItem('siteSettings', JSON.stringify(siteSettings));
        localStorage.setItem('siteSettings_backup', JSON.stringify(siteSettings));
        console.log('✅ Backup в localStorage створено');
    } catch (e) {
        console.error('❌ Помилка збереження налаштувань в localStorage:', e);
    }
}

function checkAdminStatus() {
    const adminStatus = localStorage.getItem('isAdmin');
    if (adminStatus === 'true') {
        isAdmin = true;
        showAdminPanel();
    }
}

// Particles Animation
function createParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        container.appendChild(particle);
    }
}

// Stars Effect
function createStars() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = Math.random() * 3 + 1;
        star.style.width = size + 'px';
        star.style.height = size + 'px';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 5 + 's';
        star.style.animationDuration = (Math.random() * 3 + 2) + 's';
        container.appendChild(star);
    }
}

// Snow Effect
function createSnow() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    const snowflakes = ['❄', '❅', '❆'];
    for (let i = 0; i < 50; i++) {
        const snow = document.createElement('div');
        snow.className = 'snowflake';
        snow.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];
        snow.style.left = Math.random() * 100 + '%';
        snow.style.fontSize = (Math.random() * 10 + 10) + 'px';
        snow.style.animationDelay = Math.random() * 10 + 's';
        snow.style.animationDuration = (Math.random() * 5 + 5) + 's';
        container.appendChild(snow);
    }
}

// Bubbles Effect
function createBubbles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 30; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        const size = Math.random() * 30 + 10;
        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';
        bubble.style.left = Math.random() * 100 + '%';
        bubble.style.animationDelay = Math.random() * 10 + 's';
        bubble.style.animationDuration = (Math.random() * 8 + 7) + 's';
        container.appendChild(bubble);
    }
}

// Waves Effect
function createWaves() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const wave = document.createElement('div');
        wave.className = 'wave';
        wave.style.animationDelay = (i * 2) + 's';
        wave.style.opacity = 0.3 - (i * 0.1);
        container.appendChild(wave);
    }
}

// Fireflies Effect
function createFireflies() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 40; i++) {
        const firefly = document.createElement('div');
        firefly.className = 'firefly';
        firefly.style.left = Math.random() * 100 + '%';
        firefly.style.top = Math.random() * 100 + '%';
        firefly.style.animationDelay = Math.random() * 5 + 's';
        firefly.style.animationDuration = (Math.random() * 3 + 2) + 's';
        container.appendChild(firefly);
    }
}

// Confetti Effect
function createConfetti() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#ff69b4'];
    for (let i = 0; i < 60; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.animationDelay = Math.random() * 10 + 's';
        confetti.style.animationDuration = (Math.random() * 5 + 5) + 's';
        container.appendChild(confetti);
    }
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            navigateToPage(page);
        });
    });

    // Cart
    document.getElementById('cart-btn').addEventListener('click', toggleCart);
    document.getElementById('close-cart').addEventListener('click', toggleCart);
    
    // Checkout
    document.getElementById('checkout-btn').addEventListener('click', openCheckout);
    
    // Auth
    document.getElementById('user-btn').addEventListener('click', openAuthModal);
    
    // Modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });
    
    document.getElementById('overlay').addEventListener('click', (e) => {
        if (e.target.id === 'overlay') {
            closeModals();
        }
    });
    
    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.currentTarget.dataset.tab;
            switchAuthTab(tabName);
        });
    });

    // Auth switch links
    document.getElementById('go-register')?.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthTab('register');
    });
    document.getElementById('go-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthTab('login');
    });

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = '🙈';
            } else {
                input.type = 'password';
                btn.textContent = '👁';
            }
        });
    });
    
    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
    document.getElementById('contact-form').addEventListener('submit', handleContactForm);
    
    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.target.dataset.filter;
            filterProducts(filter);
        });
    });
    
    // Explore button
    document.getElementById('explore-btn')?.addEventListener('click', () => {
        navigateToPage('catalog');
    });

    // Hamburger menu
    const hamburger = document.getElementById('hamburger-btn');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navLinks.classList.toggle('mobile-open');
            hamburger.classList.toggle('active', isOpen);
        });
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('mobile-open');
                hamburger.classList.remove('active');
            });
        });
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('mobile-open');
                hamburger.classList.remove('active');
            }
        }, { passive: true });
    }
}

// Navigation
function navigateToPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById(`${page}-page`).classList.add('active');
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Products
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    
    let filteredProducts = products;
    
    if (currentFilter === 'sale') {
        filteredProducts = products.filter(p => p.badge === 'sale');
    } else if (currentFilter === 'new') {
        filteredProducts = products.filter(p => p.badge === 'new');
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        grid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    const mainImage = Array.isArray(product.images) ? product.images[0] : (product.image || product.images);
    card.innerHTML = `
        <div class="product-image">
            <img src="${mainImage}" alt="${product.name}">
            ${product.badge ? `<span class="badge badge-${product.badge}">${product.badge === 'sale' ? '-' + product.discount + '%' : 'NEW'}</span>` : ''}
            ${isAdmin ? `<button class="btn-admin-edit" data-id="${product.id}">✏️</button>` : ''}
            <button class="btn-quick-view" data-id="${product.id}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
            </button>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-price">
                <span class="price">${product.price.toLocaleString()} грн</span>
                ${product.oldPrice ? `<span class="old-price">${product.oldPrice.toLocaleString()} грн</span>` : ''}
            </div>
            <button class="btn-add-cart" data-id="${product.id}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                Додати в кошик
            </button>
        </div>
    `;
    
    card.querySelector('.btn-add-cart').addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(product.id);
    });
    
    card.querySelector('.btn-quick-view').addEventListener('click', (e) => {
        e.stopPropagation();
        openProductModal(product.id);
    });
    
    card.querySelector('.product-image').addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-admin-edit') && !e.target.closest('.btn-quick-view')) {
            openProductModal(product.id);
        }
    });
    
    if (isAdmin) {
        card.querySelector('.btn-admin-edit').addEventListener('click', (e) => {
            e.stopPropagation();
            openProductEditor(product.id);
        });
    }
    
    return card;
}

function filterProducts(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    renderProducts();
}

// Product Modal
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    currentImageIndex = 0;
    const productImages = Array.isArray(product.images) ? product.images : [product.image || product.images];
    
    document.getElementById('modal-product-image').src = productImages[0];
    document.getElementById('modal-product-name').textContent = product.name;
    document.getElementById('modal-product-price').textContent = product.price.toLocaleString() + ' грн';
    document.getElementById('modal-product-description').textContent = product.description;
    
    const oldPriceEl = document.getElementById('modal-product-old-price');
    if (product.oldPrice) {
        oldPriceEl.textContent = product.oldPrice.toLocaleString() + ' грн';
        oldPriceEl.style.display = 'inline';
    } else {
        oldPriceEl.style.display = 'none';
    }
    
    const badgesEl = document.getElementById('modal-product-badges');
    badgesEl.innerHTML = product.badge ? `<span class="badge badge-${product.badge}">${product.badge === 'sale' ? 'ЗНИЖКА -' + product.discount + '%' : 'НОВИНКА'}</span>` : '';
    
    // Image gallery
    const imageGallery = document.getElementById('modal-image-gallery');
    if (productImages.length > 1) {
        imageGallery.innerHTML = productImages.map((img, index) => 
            `<img src="${img}" class="${index === 0 ? 'active' : ''}" data-index="${index}">`
        ).join('');
        imageGallery.style.display = 'flex';
        
        imageGallery.querySelectorAll('img').forEach(thumb => {
            thumb.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                currentImageIndex = index;
                document.getElementById('modal-product-image').src = productImages[index];
                imageGallery.querySelectorAll('img').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    } else {
        imageGallery.style.display = 'none';
    }
    
    const addBtn = document.getElementById('modal-add-to-cart');
    addBtn.onclick = () => {
        addToCart(productId);
        closeModals();
    };
    
    document.getElementById('product-modal').classList.add('active');
    showOverlay();
}

// Admin Panel
function showAdminPanel() {
    const nav = document.querySelector('.nav-links');
    if (!document.querySelector('[data-page="admin"]')) {
        const adminLink = document.createElement('a');
        adminLink.href = '#';
        adminLink.className = 'nav-link';
        adminLink.dataset.page = 'admin';
        adminLink.textContent = '⚙️ Адмін';
        adminLink.style.color = '#f59e0b';
        nav.appendChild(adminLink);
        
        adminLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('admin');
        });
        
        createAdminPage();
    }
    renderProducts();
}

function createAdminPage() {
    const adminPage = document.createElement('section');
    adminPage.id = 'admin-page';
    adminPage.className = 'page';
    
    const firebaseStatus = firebaseInitialized ? 
        '<span style="color: #10b981;">✅ Firebase підключено</span>' : 
        '<span style="color: #f59e0b;">⚠️ Використовується localStorage</span>';
    
    adminPage.innerHTML = `
        <div class="admin-container">
            <h2 class="section-title">Панель адміністратора</h2>
            <div class="firebase-status">${firebaseStatus}</div>
            <div class="admin-tabs">
                <button class="admin-tab-btn active" data-tab="products">🛍️ Товари</button>
                <button class="admin-tab-btn" data-tab="settings">⚙️ Налаштування</button>
                <button class="admin-tab-btn" data-tab="hero">🏠 Головна</button>
                <button class="admin-tab-btn" data-tab="background">🎨 Фон</button>
                <button class="admin-tab-btn" data-tab="about">📄 Про нас</button>
                <button class="admin-tab-btn" data-tab="contacts">📞 Контакти</button>
                <button class="admin-tab-btn" data-tab="backup">💾 Backup</button>
                <button class="admin-tab-btn" data-tab="emailjs">📧 EmailJS</button>
                ${!firebaseInitialized ? '<button class="admin-tab-btn" data-tab="firebase">🔥 Firebase</button>' : ''}
            </div>
            
            <div class="admin-tab-content active" id="admin-products-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="add-product-btn">➕ Додати товар</button>
                    <button class="btn-secondary" id="test-clicks-btn">🔍 Тест кліків</button>
                    <button class="btn-danger" id="logout-admin-btn">🚪 Вийти з адмін-панелі</button>
                </div>
                <div class="admin-products-list" id="admin-products-list"></div>
            </div>
            
            <div class="admin-tab-content" id="admin-settings-tab">
                <div class="settings-section">
                    <h3>🏪 Назва магазину</h3>
                    <div class="form-group">
                        <input type="text" id="shop-name-input" value="${siteSettings.shopName || 'Назар Shop'}" placeholder="Назва магазину">
                        <button class="btn-primary" id="save-shop-name-btn">💾 Зберегти назву</button>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h3>🎨 Стиль сайту</h3>
                    <p class="settings-desc">Оберіть тему оформлення для вашого магазину</p>
                    <div class="theme-grid">
                        ${Object.keys(themes).map(key => `
                            <div class="theme-card ${siteSettings.currentTheme === key ? 'active' : ''}" data-theme="${key}">
                                <div class="theme-icon">${themes[key].icon}</div>
                                <div class="theme-name">${themes[key].name}</div>
                                <div class="theme-colors">
                                    <span style="background: ${themes[key].primary}"></span>
                                    <span style="background: ${themes[key].secondary}"></span>
                                    <span style="background: ${themes[key].accent}"></span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-hero-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-hero-btn">✏️ Редагувати головну сторінку</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточний вигляд:</h3>
                    <div id="hero-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-background-tab">
                <div class="settings-section">
                    <h3>🎨 Фон головної сторінки</h3>
                    <p class="settings-desc">Оберіть фон для вашого магазину</p>
                    <div class="background-grid">
                        ${Object.keys(heroBackgrounds).map(key => `
                            <div class="background-card ${siteSettings.heroBackground === key ? 'active' : ''}" data-bg="${key}">
                                <div class="background-icon">${heroBackgrounds[key].icon}</div>
                                <div class="background-name">${heroBackgrounds[key].name}</div>
                                <div class="background-preview" style="background: ${heroBackgrounds[key].gradient || '#333'}"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="settings-section" id="custom-bg-section" style="${siteSettings.heroBackground === 'custom' ? '' : 'display:none;'}">
                    <h3>🖼️ Свій фон (URL зображення)</h3>
                    <div class="form-group">
                        <input type="text" id="custom-bg-url" value="${siteSettings.heroBackgroundImage || ''}" placeholder="https://example.com/image.jpg">
                        <button class="btn-primary" id="save-custom-bg-btn">💾 Зберегти фон</button>
                    </div>
                </div>

                <div class="settings-section">
                    <h3>✨ Ефекти на фоні</h3>
                    <p class="settings-desc">Оберіть анімаційний ефект</p>
                    <div class="effect-grid">
                        ${Object.keys(heroEffects).map(key => `
                            <div class="effect-card ${siteSettings.heroEffect === key ? 'active' : ''}" data-effect="${key}">
                                <div class="effect-icon">${heroEffects[key].icon}</div>
                                <div class="effect-name">${heroEffects[key].name}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="settings-section">
                    <h3>📝 Колір тексту</h3>
                    <p class="settings-desc">Оберіть колір для заголовків</p>
                    <div class="text-color-grid">
                        ${Object.keys(heroTextColors).map(key => `
                            <div class="text-color-card ${siteSettings.heroTextColor === heroTextColors[key].color || (siteSettings.heroTextColor && !heroTextColors[key].color && key === 'custom') ? 'active' : ''}" data-color="${key}">
                                <div class="text-color-icon" style="color: ${heroTextColors[key].color || '#fff'}">${heroTextColors[key].icon}</div>
                                <div class="text-color-name">${heroTextColors[key].name}</div>
                                <div class="text-color-preview" style="background: ${heroTextColors[key].color || 'linear-gradient(45deg, #ff0000, #00ff00, #0000ff)'}; width: 30px; height: 30px; border-radius: 50%; margin: 0 auto;"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="settings-section" id="custom-text-color-section" style="${siteSettings.heroTextColor && !Object.values(heroTextColors).some(c => c.color === siteSettings.heroTextColor) ? '' : 'display:none;'}">
                    <h3>🎨 Свій колір тексту</h3>
                    <div class="form-group">
                        <input type="color" id="custom-text-color" value="${siteSettings.heroTextColor || '#ffffff'}">
                        <button class="btn-primary" id="save-custom-text-color-btn">💾 Зберегти колір</button>
                    </div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-about-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-about-btn">✏️ Редагувати "Про нас"</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточний текст:</h3>
                    <div id="about-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-contacts-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-contacts-btn">✏️ Редагувати контакти</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточні контакти:</h3>
                    <div id="contacts-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-backup-tab">
                <div class="admin-backup-section">
                    <h3>📥 Експорт даних</h3>
                    <p>Збережіть всі товари та налаштування у файл</p>
                    <button class="btn-primary" id="export-data-btn">💾 Експортувати дані</button>
                </div>
                <div class="admin-backup-section">
                    <h3>📤 Імпорт даних</h3>
                    <p>Завантажте раніше збережені дані</p>
                    <input type="file" id="import-file-input" accept=".json" style="display: none;">
                    <button class="btn-primary" id="import-data-btn">📂 Імпортувати дані</button>
                </div>
                ${!firebaseInitialized ? `
                <div class="admin-backup-section">
                    <h3>⚠️ Відновлення з резервної копії</h3>
                    <p>Відновити останню автоматичну резервну копію</p>
                    <button class="btn-danger" id="restore-backup-btn">🔄 Відновити з backup</button>
                </div>
                ` : ''}
            </div>
            
            ${!firebaseInitialized ? `
            <div class="admin-tab-content" id="admin-firebase-tab">
                <div class="firebase-setup">
                    <h3>🔥 Налаштування Firebase</h3>
                    <p class="firebase-info">Firebase забезпечує постійне збереження даних на сервері. Після налаштування всі зміни будуть автоматично синхронізуватись.</p>
                    
                    <div class="setup-steps">
                        <h4>Як налаштувати:</h4>
                        <ol>
                            <li>Перейди на <a href="https://console.firebase.google.com/" target="_blank">Firebase Console</a></li>
                            <li>Створи новий проект або обери існуючий</li>
                            <li>Перейди в: Build → Firestore Database → Create database</li>
                            <li>Обери режим: "Start in test mode" (для тесту)</li>
                            <li>Перейди в: Project Settings (⚙️) → General</li>
                            <li>Прокрути до "Your apps" → Web app (</>) → Register app</li>
                            <li>Скопіюй конфігурацію та вставте нижче</li>
                        </ol>
                    </div>
                    
                    <div class="firebase-config-display">
                        <p><strong>Відкрий script.js та знайди цей блок на початку файлу:</strong></p>
                        <pre><code>const FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};</code></pre>
                        <p><strong>Заміни значення на свої з Firebase Console</strong></p>
                    </div>
                    
                    <div class="firebase-benefits">
                        <h4>Переваги Firebase:</h4>
                        <ul>
                            <li>✅ Дані зберігаються назавжди</li>
                            <li>✅ Доступ з будь-якого пристрою/браузера</li>
                            <li>✅ Автоматична синхронізація</li>
                            <li>✅ Безкоштовно до 1GB даних</li>
                            <li>✅ Резервне копіювання</li>
                        </ul>
                    </div>
                </div>
            </div>
            ` : ''}
            
            <div class="admin-tab-content" id="admin-emailjs-tab">
                <div class="firebase-setup">
                    <h3>📧 Налаштування EmailJS</h3>
                    <p class="firebase-info">EmailJS дозволяє відправляти коди підтвердження на пошту користувачів для безпечної реєстрації.</p>
                    
                    <div class="emailjs-status">
                        <p><strong>Поточний статус:</strong></p>
                        <span style="color: #10b981;">✅ EmailJS налаштовано і працює</span>
                    </div>
                    
                    <div class="setup-steps">
                        <h4>Швидке налаштування (5 хвилин):</h4>
                        <ol>
                            <li>Перейди на <a href="https://www.emailjs.com/" target="_blank">EmailJS.com</a></li>
                            <li>Зареєструйся через Google (найпростіше)</li>
                            <li>Add New Service → Gmail → Connect Account</li>
                            <li>Скопіюй <strong>Service ID</strong> (типу service_xxxxx)</li>
                            <li>Email Templates → Create New Template</li>
                            <li>Назва: "Verification Code", скопіюй <strong>Template ID</strong></li>
                            <li>В Template вставте: <code>Ваш код: {{verification_code}}</code></li>
                            <li>Account → General → скопіюй <strong>Public Key</strong></li>
                        </ol>
                    </div>
                    
                    <div class="firebase-config-display">
                        <p><strong>Відкрий script.js та знайди (близько рядка 10):</strong></p>
                        <pre><code>const EMAILJS_CONFIG = {
    serviceId: "service_gmail",
    templateId: "template_verify",
    publicKey: "YOUR_PUBLIC_KEY"
};</code></pre>
                        <p><strong>Вставте свої значення з EmailJS</strong></p>
                    </div>
                    
                    <div class="firebase-benefits">
                        <h4>Що дає EmailJS:</h4>
                        <ul>
                            <li>✅ Реальна відправка кодів на пошту</li>
                            <li>✅ Захист від фейкових реєстрацій</li>
                            <li>✅ 200 листів/місяць безкоштовно</li>
                            <li>✅ Професійний вигляд</li>
                            <li>✅ Без тестових модалок з кодом</li>
                        </ul>
                    </div>
                    
                    <div class="test-mode-warning">
                        <h4>⚠️ Тестовий режим</h4>
                        <p>Поки EmailJS не налаштовано, код підтвердження буде показуватись у спеціальному вікні. Це нормально для розробки!</p>
                        <p>Після налаштування EmailJS коди будуть приходити на пошту користувачів.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.querySelector('body').appendChild(adminPage);
    
    document.getElementById('add-product-btn').addEventListener('click', () => openProductEditor(null));
    document.getElementById('logout-admin-btn').addEventListener('click', logoutAdmin);

    // Background selection
    document.querySelectorAll('.background-card').forEach(card => {
        card.addEventListener('click', () => {
            const bg = card.dataset.bg;
            changeHeroBackground(bg);
        });
    });

    // Custom background save
    const saveCustomBgBtn = document.getElementById('save-custom-bg-btn');
    if (saveCustomBgBtn) {
        saveCustomBgBtn.addEventListener('click', saveCustomBackground);
    }

    // Effect selection
    document.querySelectorAll('.effect-card').forEach(card => {
        card.addEventListener('click', () => {
            const effect = card.dataset.effect;
            changeHeroEffect(effect);
        });
    });

    // Text color selection
    document.querySelectorAll('.text-color-card').forEach(card => {
        card.addEventListener('click', () => {
            const colorKey = card.dataset.color;
            changeHeroTextColor(colorKey);
        });
    });

    // Custom text color save
    const saveCustomTextColorBtn = document.getElementById('save-custom-text-color-btn');
    if (saveCustomTextColorBtn) {
        saveCustomTextColorBtn.addEventListener('click', saveCustomTextColor);
    }
    
    const testClicksBtn = document.getElementById('test-clicks-btn');
    if (testClicksBtn) {
        testClicksBtn.addEventListener('click', () => {
            console.log('🔍 ДІАГНОСТИКА:');
            console.log('1. Overlay:', document.getElementById('overlay')?.classList.contains('active') ? '❌ АКТИВНИЙ (БЛОКУЄ!)' : '✅ Неактивний');
            console.log('2. Modals:', document.querySelectorAll('.modal.active').length > 0 ? '❌ Є активні' : '✅ Немає активних');
            console.log('3. Z-indexes:', {
                particles: window.getComputedStyle(document.getElementById('particles-container')).zIndex,
                overlay: window.getComputedStyle(document.getElementById('overlay')).zIndex,
                cart: window.getComputedStyle(document.getElementById('cart-sidebar')).zIndex
            });
            console.log('4. Pointer events:', {
                overlay: window.getComputedStyle(document.getElementById('overlay')).pointerEvents,
                body: window.getComputedStyle(document.body).pointerEvents
            });
            console.log('5. Firebase:', firebaseInitialized ? '✅ Підключено' : '❌ Не підключено');
            console.log('6. Налаштування:', siteSettings);
            
            // Force fix
            const overlay = document.getElementById('overlay');
            if (overlay?.classList.contains('active')) {
                overlay.classList.remove('active');
                showNotification('✅ Overlay видалено!');
            } else {
                showNotification('✅ Все працює нормально!');
            }
        });
    }
    
    // Settings handlers
    const saveShopNameBtn = document.getElementById('save-shop-name-btn');
    if (saveShopNameBtn) {
        saveShopNameBtn.addEventListener('click', saveShopName);
    }
    
    const themeCards = document.querySelectorAll('.theme-card');
    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            const theme = card.dataset.theme;
            changeTheme(theme);
        });
    });
    
    const editHeroBtn = document.getElementById('edit-hero-btn');
    if (editHeroBtn) {
        editHeroBtn.addEventListener('click', openHeroEditor);
    }
    
    const editAboutBtn = document.getElementById('edit-about-btn');
    if (editAboutBtn) {
        editAboutBtn.addEventListener('click', openAboutEditor);
    }
    
    const editContactsBtn = document.getElementById('edit-contacts-btn');
    if (editContactsBtn) {
        editContactsBtn.addEventListener('click', openContactsEditor);
    }
    
    document.getElementById('export-data-btn').addEventListener('click', exportData);
    document.getElementById('import-data-btn').addEventListener('click', () => document.getElementById('import-file-input').click());
    document.getElementById('import-file-input').addEventListener('change', importData);
    
    if (!firebaseInitialized) {
        const restoreBtn = document.getElementById('restore-backup-btn');
        if (restoreBtn) {
            restoreBtn.addEventListener('click', restoreBackup);
        }
    }
    
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.currentTarget.dataset.tab;
            if (tab) switchAdminTab(tab);
        });
    });
    
    renderAdminProducts();
    renderHeroPreview();
    renderAboutPreview();
    renderContactsPreview();
}

function renderHeroPreview() {
    const preview = document.getElementById('hero-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-hero">
            <h2 class="preview-hero-title">
                ${siteSettings.heroTitle1}<br>
                ${siteSettings.heroTitle2}<br>
                ${siteSettings.heroTitle3}
            </h2>
            <p class="preview-hero-subtitle">${siteSettings.heroSubtitle}</p>
        </div>
    `;
}

function openHeroEditor() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'hero-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>Редагувати головну сторінку</h3>
            <form id="hero-editor-form">
                <h4>Заголовок (3 рядки)</h4>
                <div class="form-group">
                    <label>Рядок 1</label>
                    <input type="text" name="heroTitle1" value="${siteSettings.heroTitle1}" required>
                </div>
                <div class="form-group">
                    <label>Рядок 2</label>
                    <input type="text" name="heroTitle2" value="${siteSettings.heroTitle2}" required>
                </div>
                <div class="form-group">
                    <label>Рядок 3</label>
                    <input type="text" name="heroTitle3" value="${siteSettings.heroTitle3}" required>
                </div>
                
                <div class="form-group">
                    <label>Підзаголовок</label>
                    <input type="text" name="heroSubtitle" value="${siteSettings.heroSubtitle}" required>
                </div>
                
                <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    showOverlay();
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('hero-editor-form').addEventListener('submit', handleHeroSave);
}

function handleHeroSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    siteSettings.heroTitle1 = formData.get('heroTitle1');
    siteSettings.heroTitle2 = formData.get('heroTitle2');
    siteSettings.heroTitle3 = formData.get('heroTitle3');
    siteSettings.heroSubtitle = formData.get('heroSubtitle');
    
    saveSiteSettings();
    renderHeroSection();
    renderHeroPreview();
    document.getElementById('hero-editor-modal').remove();
    closeModals();
    showNotification('Головну сторінку оновлено!');
}

function exportData() {
    const data = {
        products: products,
        siteSettings: siteSettings,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `nazar-shop-backup-${Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('Дані експортовано успішно! 📥');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.products && Array.isArray(data.products)) {
                products = data.products;
                saveProducts();
                renderProducts();
                renderAdminProducts();
            }
            
            if (data.siteSettings) {
                siteSettings = data.siteSettings;
                saveSiteSettings();
                renderAboutPage();
                renderContactsPage();
                renderAboutPreview();
                renderContactsPreview();
            }
            
            showNotification('Дані імпортовано успішно! 📤');
        } catch (error) {
            console.error('Помилка імпорту:', error);
            alert('Помилка імпорту даних! Перевірте файл.');
        }
    };
    
    reader.readAsText(file);
    e.target.value = ''; // Reset input
}

function restoreBackup() {
    if (!confirm('Відновити дані з останньої резервної копії? Поточні дані будуть замінені.')) {
        return;
    }
    
    try {
        const productsBackup = localStorage.getItem('products_backup');
        const settingsBackup = localStorage.getItem('siteSettings_backup');
        
        if (productsBackup) {
            products = JSON.parse(productsBackup);
            saveProducts();
            renderProducts();
            renderAdminProducts();
        }
        
        if (settingsBackup) {
            siteSettings = JSON.parse(settingsBackup);
            saveSiteSettings();
            renderAboutPage();
            renderContactsPage();
            renderAboutPreview();
            renderContactsPreview();
        }
        
        showNotification('Дані відновлено з резервної копії! 🔄');
    } catch (error) {
        console.error('Помилка відновлення:', error);
        alert('Помилка відновлення даних!');
    }
}

function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(content => content.classList.remove('active'));
    
    const activeBtn = document.querySelector(`#admin-page [data-tab="${tab}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    const activeContent = document.getElementById(`admin-${tab}-tab`);
    if (activeContent) activeContent.classList.add('active');
}

function renderAboutPreview() {
    const preview = document.getElementById('about-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-text">${siteSettings.aboutText}</div>
        <div class="preview-values">
            ${siteSettings.aboutValues.map(v => `
                <div class="value-preview-item">
                    <div>${v.icon}</div>
                    <h4>${v.title}</h4>
                    <p>${v.description}</p>
                </div>
            `).join('')}
        </div>
        <h4 style="margin-top: 2rem; color: var(--primary);">Статистика:</h4>
        <div class="preview-stats">
            ${siteSettings.aboutStats.map(s => `
                <div class="stat-preview-item">
                    <div class="stat-preview-number">${s.number}</div>
                    <div class="stat-preview-label">${s.label}</div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderContactsPreview() {
    const preview = document.getElementById('contacts-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-item"><strong>Телефон:</strong> ${siteSettings.contactPhone}</div>
        <div class="preview-item"><strong>Email:</strong> ${siteSettings.contactEmail}</div>
        <div class="preview-item"><strong>Адреса:</strong> ${siteSettings.contactAddress}</div>
        <div class="preview-item"><strong>Графік:</strong> ${siteSettings.contactSchedule}</div>
    `;
}

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');
    if (!list) return;
    
    list.innerHTML = products.map(product => {
        const mainImage = Array.isArray(product.images) ? product.images[0] : (product.image || product.images);
        return `
        <div class="admin-product-item">
            <img src="${mainImage}" alt="${product.name}">
            <div class="admin-product-info">
                <h3>${product.name}</h3>
                <p>${product.price.toLocaleString()} грн</p>
            </div>
            <div class="admin-product-actions">
                <button class="btn-edit" onclick="openProductEditor(${product.id})">✏️ Редагувати</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Видалити</button>
            </div>
        </div>
    `}).join('');
}

function openAboutEditor() {
    console.log('openAboutEditor викликано');
    console.log('siteSettings:', siteSettings);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'about-editor-modal';
    
    try {
        modal.innerHTML = `
            <div class="modal-content modal-large">
                <button class="btn-close modal-close">✕</button>
                <h3>Редагувати "Про нас"</h3>
                <form id="about-editor-form">
                    <div class="form-group">
                        <label>Основний текст (можна використовувати HTML теги)</label>
                        <textarea name="aboutText" rows="10" required>${siteSettings.aboutText || ''}</textarea>
                    </div>
                    
                    <h4>Цінності (до 3 штук)</h4>
                    ${(siteSettings.aboutValues || []).map((v, i) => `
                        <div class="value-editor">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Іконка (emoji)</label>
                                    <input type="text" name="value_icon_${i}" value="${v.icon || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Заголовок</label>
                                    <input type="text" name="value_title_${i}" value="${v.title || ''}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Опис</label>
                                <input type="text" name="value_desc_${i}" value="${v.description || ''}" required>
                            </div>
                        </div>
                    `).join('')}
                    
                    <h4>Статистика (до 3 пунктів)</h4>
                    ${(siteSettings.aboutStats || []).map((s, i) => `
                        <div class="value-editor">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Число/текст (наприклад: 500+, 24/7)</label>
                                    <input type="text" name="stat_number_${i}" value="${s.number || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Підпис</label>
                                    <input type="text" name="stat_label_${i}" value="${s.label || ''}" required>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                    
                    <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        document.getElementById('overlay').classList.add('active');
        
        console.log('Modal додано до DOM');
        
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
            closeModals();
        });
        
        document.getElementById('about-editor-form').addEventListener('submit', handleAboutSave);
    } catch (error) {
        console.error('Помилка при створенні модалки:', error);
        showNotification('❌ Помилка відкриття редактора');
    }
}

function handleAboutSave(e) {
    e.preventDefault();
    const form = e.target;
    
    siteSettings.aboutText = form.querySelector('[name="aboutText"]').value;
    
    siteSettings.aboutValues = [0, 1, 2].map(i => {
        const icon = form.querySelector(`[name="value_icon_${i}"]`);
        const title = form.querySelector(`[name="value_title_${i}"]`);
        const desc = form.querySelector(`[name="value_desc_${i}"]`);
        
        return {
            icon: icon ? icon.value : '',
            title: title ? title.value : '',
            description: desc ? desc.value : ''
        };
    });
    
    siteSettings.aboutStats = [0, 1, 2].map(i => {
        const number = form.querySelector(`[name="stat_number_${i}"]`);
        const label = form.querySelector(`[name="stat_label_${i}"]`);
        
        return {
            number: number ? number.value : '',
            label: label ? label.value : ''
        };
    });
    
    saveSiteSettings();
    renderAboutPage();
    renderAboutPreview();
    document.getElementById('about-editor-modal').remove();
    closeModals();
    showNotification('Інформацію "Про нас" оновлено!');
}

function openContactsEditor() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'contacts-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>Редагувати контакти</h3>
            <form id="contacts-editor-form">
                <div class="form-group">
                    <label>Телефон</label>
                    <input type="tel" name="contactPhone" value="${siteSettings.contactPhone}" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="contactEmail" value="${siteSettings.contactEmail}" required>
                </div>
                <div class="form-group">
                    <label>Адреса</label>
                    <input type="text" name="contactAddress" value="${siteSettings.contactAddress}" required>
                </div>
                <div class="form-group">
                    <label>Графік роботи</label>
                    <input type="text" name="contactSchedule" value="${siteSettings.contactSchedule}" required>
                </div>
                <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('contacts-editor-form').addEventListener('submit', handleContactsSave);
}

function handleContactsSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    siteSettings.contactPhone = formData.get('contactPhone');
    siteSettings.contactEmail = formData.get('contactEmail');
    siteSettings.contactAddress = formData.get('contactAddress');
    siteSettings.contactSchedule = formData.get('contactSchedule');
    
    saveSiteSettings();
    renderContactsPage();
    renderContactsPreview();
    document.getElementById('contacts-editor-modal').remove();
    closeModals();
    showNotification('Контактну інформацію оновлено!');
}

function saveShopName() {
    const input = document.getElementById('shop-name-input');
    const newName = input.value.trim();
    
    if (!newName) {
        showNotification('❌ Введіть назву магазину!');
        return;
    }
    
    siteSettings.shopName = newName;
    saveSiteSettings();
    updateShopName();
    showNotification('✅ Назву магазину оновлено!');
}

function updateShopName() {
    // Update logo
    const logoText = document.querySelector('.logo-text');
    if (logoText) {
        logoText.textContent = siteSettings.shopName || 'Назар Shop';
    }
    
    // Update page title
    document.title = siteSettings.shopName || 'Назар Shop';
}

function changeTheme(themeName) {
    const theme = themes[themeName];
    if (!theme) return;
    
    siteSettings.currentTheme = themeName;
    saveSiteSettings();
    
    // Apply theme colors
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);
    root.style.setProperty('--accent', theme.accent);
    
    // Update active theme card
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('active');
        if (card.dataset.theme === themeName) {
            card.classList.add('active');
        }
    });
    
    // Update logo icon
    const logoIcon = document.querySelector('.logo-icon');
    if (logoIcon) {
        logoIcon.textContent = theme.icon;
    }
    
    showNotification(`✅ Тему змінено на ${theme.name}!`);
}

function changeHeroBackground(bgKey) {
    siteSettings.heroBackground = bgKey;
    saveSiteSettings();
    applyHeroBackground();

    // Update UI
    document.querySelectorAll('.background-card').forEach(card => {
        card.classList.toggle('active', card.dataset.bg === bgKey);
    });

    // Show/hide custom URL input
    const customSection = document.getElementById('custom-bg-section');
    if (customSection) {
        customSection.style.display = bgKey === 'custom' ? 'block' : 'none';
    }

    showNotification('✅ Фон оновлено!');
}

function saveCustomBackground() {
    const urlInput = document.getElementById('custom-bg-url');
    const url = urlInput.value.trim();

    if (!url) {
        showNotification('❌ Введіть URL зображення');
        return;
    }

    siteSettings.heroBackgroundImage = url;
    saveSiteSettings();
    applyHeroBackground();
    showNotification('✅ Кастомний фон збережено!');
}

function applyHeroBackground() {
    const bg = heroBackgrounds[siteSettings.heroBackground];
    if (!bg) return;

    const body = document.body;

    if (siteSettings.heroBackground === 'custom' && siteSettings.heroBackgroundImage) {
        // Custom image background
        body.style.background = `url('${siteSettings.heroBackgroundImage}') no-repeat center center fixed`;
        body.style.backgroundSize = 'cover';
    } else {
        // Gradient background
        body.style.background = bg.gradient;
        body.style.backgroundSize = '';
    }

    // Apply effect
    applyHeroEffect();

    // Apply text color
    applyHeroTextColor();
}

function changeHeroEffect(effectKey) {
    siteSettings.heroEffect = effectKey;
    saveSiteSettings();
    applyHeroEffect();

    // Update UI
    document.querySelectorAll('.effect-card').forEach(card => {
        card.classList.toggle('active', card.dataset.effect === effectKey);
    });

    showNotification('✅ Ефект оновлено!');
}

function applyHeroEffect() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    // Clear existing effects
    container.innerHTML = '';
    container.className = '';

    const effect = siteSettings.heroEffect || 'particles';

    switch(effect) {
        case 'none':
            // No effect
            break;
        case 'particles':
            createParticles();
            break;
        case 'stars':
            createStars();
            break;
        case 'snow':
            createSnow();
            break;
        case 'bubbles':
            createBubbles();
            break;
        case 'waves':
            createWaves();
            break;
        case 'fireflies':
            createFireflies();
            break;
        case 'confetti':
            createConfetti();
            break;
    }
}

function changeHeroTextColor(colorKey) {
    if (colorKey === 'custom') {
        document.getElementById('custom-text-color-section').style.display = 'block';
        return;
    }

    const colorConfig = heroTextColors[colorKey];
    if (!colorConfig) return;

    siteSettings.heroTextColor = colorConfig.color;
    saveSiteSettings();
    applyHeroTextColor();

    // Update UI
    document.querySelectorAll('.text-color-card').forEach(card => {
        card.classList.toggle('active', card.dataset.color === colorKey);
    });

    document.getElementById('custom-text-color-section').style.display = 'none';
    showNotification('✅ Колір тексту оновлено!');
}

function saveCustomTextColor() {
    const colorInput = document.getElementById('custom-text-color');
    const color = colorInput.value;

    siteSettings.heroTextColor = color;
    saveSiteSettings();
    applyHeroTextColor();
    showNotification('✅ Кастомний колір збережено!');
}

function applyHeroTextColor() {
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');

    const color = siteSettings.heroTextColor || '#ffffff';
    document.documentElement.style.setProperty('--text', color);

    if (heroTitle) {
        heroTitle.style.background = 'none';
        heroTitle.style.webkitBackgroundClip = 'initial';
        heroTitle.style.webkitTextFillColor = color;
        heroTitle.style.color = color;
    }

    if (heroSubtitle) {
        heroSubtitle.style.color = color;
        heroSubtitle.style.opacity = '0.9';
    }
}

function applyTheme() {
    const themeName = siteSettings.currentTheme || 'default';
    const theme = themes[themeName];
    
    if (theme) {
        const root = document.documentElement;
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--secondary', theme.secondary);
        root.style.setProperty('--accent', theme.accent);
        
        const logoIcon = document.querySelector('.logo-icon');
        if (logoIcon) {
            logoIcon.textContent = theme.icon;
        }
    }
}

// ✅ ВИПРАВЛЕНО: функція renderHeroSection тепер правильно оголошена
function renderHeroSection() {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const titleLines = heroTitle.querySelectorAll('.title-line');
        if (titleLines.length >= 3) {
            titleLines[0].textContent = siteSettings.heroTitle1 || 'Преміум';
            titleLines[1].textContent = siteSettings.heroTitle2 || 'Колекція';
            titleLines[2].textContent = siteSettings.heroTitle3 || '2025';
        }
    }
    
    const subtitle = document.querySelector('.hero-subtitle');
    if (subtitle) {
        subtitle.textContent = siteSettings.heroSubtitle || 'Ексклюзивні товари для вибагливих покупців';
    }
}

function renderAboutPage() {
    const aboutText = document.querySelector('#about-page .about-text');
    if (aboutText) {
        aboutText.innerHTML = `
            <p class="about-intro">${siteSettings.aboutText.split('\n\n')[0]}</p>
            ${siteSettings.aboutText.split('\n\n').slice(1).map(p => `<p>${p}</p>`).join('')}
            <div class="about-values">
                ${siteSettings.aboutValues.map(v => `
                    <div class="value-item">
                        <div class="value-icon">${v.icon}</div>
                        <h3>${v.title}</h3>
                        <p>${v.description}</p>
                    </div>
                `).join('')}
            </div>
            <p class="about-cta">Дякуємо, що обрали нас! Разом ми створюємо спільноту свідомих покупців, які цінують якість та сервіс.</p>
        `;
    }
    
    // Render stats
    const statsContainer = document.querySelector('.about-stats');
    if (statsContainer && siteSettings.aboutStats) {
        statsContainer.innerHTML = siteSettings.aboutStats.map(stat => `
            <div class="stat">
                <div class="stat-number">${stat.number}</div>
                <div class="stat-label">${stat.label}</div>
            </div>
        `).join('');
    }
}

function renderContactsPage() {
    const contactCards = document.querySelector('#contacts-page .contacts-grid');
    if (contactCards) {
        contactCards.innerHTML = `
            <div class="contact-card">
                <div class="contact-icon">📱</div>
                <h3>Телефон</h3>
                <a href="tel:${siteSettings.contactPhone}" class="contact-link">${siteSettings.contactPhone}</a>
                <p class="contact-desc">Дзвоніть нам у будь-який час</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">📧</div>
                <h3>Email</h3>
                <a href="mailto:${siteSettings.contactEmail}" class="contact-link">${siteSettings.contactEmail}</a>
                <p class="contact-desc">Пишіть нам на пошту</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">📍</div>
                <h3>Адреса</h3>
                <p class="contact-link">${siteSettings.contactAddress.split(',')[0]}</p>
                <p class="contact-desc">${siteSettings.contactAddress.split(',').slice(1).join(',').trim()}</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">⏰</div>
                <h3>Графік роботи</h3>
                <p class="contact-link">${siteSettings.contactSchedule}</p>
                <p class="contact-desc">Без вихідних</p>
            </div>
        `;
    }
    renderContactForm();
}

function renderContactForm() {
    const wrap = document.getElementById('contact-form-wrap');
    if (!wrap) return;

    const sentCount = parseInt(sessionStorage.getItem('contactMsgCount') || '0');
    const remaining = Math.max(0, 3 - sentCount);

    if (!currentUser) {
        // Не залогінений — показуємо заглушку
        wrap.innerHTML = `
            <div class="contact-login-prompt">
                <div class="contact-lock-icon">🔒</div>
                <h4>Увійдіть щоб написати нам</h4>
                <p>Для надсилання повідомлень потрібен акаунт</p>
                <button class="btn-primary" onclick="openAuthModal()">Увійти / Зареєструватися</button>
            </div>
        `;
        return;
    }

    if (sentCount >= 3) {
        // Ліміт вичерпано
        wrap.innerHTML = `
            <div class="contact-login-prompt">
                <div class="contact-lock-icon">🚫</div>
                <h4>Ліміт повідомлень вичерпано</h4>
                <p>Ви вже надіслали 3 повідомлення. Зв'яжіться з нами через телефон або email.</p>
            </div>
        `;
        return;
    }

    // Залогінений і є ліміт — показуємо форму без зайвих полів
    wrap.innerHTML = `
        <form id="contact-form" class="contact-form">
            <div class="contact-user-info">
                <span>✉️ Від: <strong>${currentUser.name}</strong> (${currentUser.email})</span>
                <span class="msg-counter">${remaining}/3 повідомлень</span>
            </div>
            <div class="form-group">
                <label for="contact-message">Повідомлення</label>
                <textarea id="contact-message" name="contact-message" placeholder="Напишіть ваше питання або пропозицію..." rows="5" required></textarea>
            </div>
            <button type="submit" class="btn-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                Надіслати
            </button>
        </form>
    `;

    document.getElementById('contact-form').addEventListener('submit', handleContactForm);
}


function openProductEditor(productId) {
    editingProductId = productId;
    const product = productId ? products.find(p => p.id === productId) : null;
    const productImages = product ? (Array.isArray(product.images) ? product.images : [product.image || product.images]) : ['', '', '', '', ''];
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'product-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>${product ? 'Редагувати товар' : 'Додати товар'}</h3>
            <form id="product-editor-form" class="product-editor-form">
                <div class="form-group">
                    <label>Назва товару</label>
                    <input type="text" name="name" value="${product ? product.name : ''}" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Ціна (грн)</label>
                        <input type="number" name="price" value="${product ? product.price : ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Стара ціна (грн, опціонально)</label>
                        <input type="number" name="oldPrice" value="${product && product.oldPrice ? product.oldPrice : ''}">
                    </div>
                </div>
                
                <h4>Зображення товару (до 5 фото)</h4>
                <div class="images-editor">
                    ${[0, 1, 2, 3, 4].map(i => `
                        <div class="form-group">
                            <label>Фото ${i + 1} ${i === 0 ? '(обов\'язкове)' : ''}</label>
                            <input type="url" name="image_${i}" value="${productImages[i] || ''}" ${i === 0 ? 'required' : ''} placeholder="https://example.com/image.jpg">
                        </div>
                    `).join('')}
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Категорія</label>
                        <select name="category" required>
                            <option value="electronics" ${product && product.category === 'electronics' ? 'selected' : ''}>Електроніка</option>
                            <option value="accessories" ${product && product.category === 'accessories' ? 'selected' : ''}>Аксесуари</option>
                            <option value="special" ${product && product.category === 'special' ? 'selected' : ''}>Спеціальне</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Бейдж</label>
                        <select name="badge">
                            <option value="" ${!product || !product.badge ? 'selected' : ''}>Немає</option>
                            <option value="sale" ${product && product.badge === 'sale' ? 'selected' : ''}>Знижка</option>
                            <option value="new" ${product && product.badge === 'new' ? 'selected' : ''}>Новинка</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Знижка (%)</label>
                    <input type="number" name="discount" value="${product ? product.discount : 0}" min="0" max="100">
                </div>
                <div class="form-group">
                    <label>Опис</label>
                    <textarea name="description" rows="4" required>${product ? product.description : ''}</textarea>
                </div>
                <button type="submit" class="btn-primary btn-large">${product ? '💾 Зберегти зміни' : '➕ Додати товар'}</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('product-editor-form').addEventListener('submit', handleProductSave);
}

function handleProductSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const images = [];
    for (let i = 0; i < 5; i++) {
        const img = formData.get(`image_${i}`);
        if (img && img.trim()) {
            images.push(img.trim());
        }
    }
    
    const productData = {
        name: formData.get('name'),
        price: parseInt(formData.get('price')),
        oldPrice: formData.get('oldPrice') ? parseInt(formData.get('oldPrice')) : null,
        images: images,
        category: formData.get('category'),
        badge: formData.get('badge') || null,
        discount: parseInt(formData.get('discount')) || 0,
        description: formData.get('description')
    };
    
    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        products[index] = { ...products[index], ...productData };
    } else {
        const newId = Math.max(...products.map(p => p.id)) + 1;
        products.push({ id: newId, ...productData });
    }
    
    saveProducts();
    renderProducts();
    renderAdminProducts();
    document.getElementById('product-editor-modal').remove();
    closeModals();
    showNotification(editingProductId ? 'Товар оновлено!' : 'Товар додано!');
}

function deleteProduct(productId) {
    if (confirm('Ви впевнені, що хочете видалити цей товар?')) {
        products = products.filter(p => p.id !== productId);
        saveProducts();
        renderProducts();
        renderAdminProducts();
        showNotification('Товар видалено!');
    }
}

function logoutAdmin() {
    if (confirm('Вийти з адмін-панелі?')) {
        isAdmin = false;
        localStorage.removeItem('isAdmin');
        location.reload();
    }
}

// Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showNotification('Товар додано в кошик!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const cartItems = document.getElementById('cart-items');
    const cartBadge = document.querySelector('.cart-badge');
    const totalPrice = document.querySelector('.total-price');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalCost = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartBadge.textContent = totalItems;
    totalPrice.textContent = totalCost.toLocaleString() + ' грн';
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <p>Ваш кошик порожній</p>
            </div>
        `;
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = cart.map(item => {
            const itemImage = Array.isArray(item.images) ? item.images[0] : (item.image || item.images || 'https://via.placeholder.com/80');
            return `
            <div class="cart-item">
                <img src="${itemImage}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">${item.price.toLocaleString()} грн</p>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="btn-remove" onclick="removeFromCart(${item.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `}).join('');
        checkoutBtn.disabled = false;
    }
}

// Cart
function toggleCart() {
    const cartSidebarEl = document.getElementById('cart-sidebar');
    const isActive = cartSidebarEl.classList.contains('active');
    
    if (isActive) {
        cartSidebarEl.classList.remove('active');
    } else {
        cartSidebarEl.classList.add('active');
        // НЕ показуємо overlay для кошика — він бокова панель
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Auth
function openAuthModal() {
    document.getElementById('auth-modal').classList.add('active');
    // Overlay не потрібен для auth modal - він має власний backdrop
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    const activeTab = document.querySelector(`.auth-tab[data-tab="${tab}"]`);
    if (activeTab) activeTab.classList.add('active');

    // Скидаємо помилки
    const loginErr = document.getElementById('login-error');
    const regErr = document.getElementById('register-error');
    if (loginErr) loginErr.style.display = 'none';
    if (regErr) regErr.style.display = 'none';

    if (tab === 'login') {
        document.getElementById('login-form').style.display = 'block';
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('auth-title').textContent = 'Вхід до акаунту';
        const sub = document.getElementById('auth-subtitle');
        if (sub) sub.textContent = 'Раді бачити вас знову!';
    } else {
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
        document.getElementById('auth-title').textContent = 'Створити акаунт';
        const sub = document.getElementById('auth-subtitle');
        if (sub) sub.textContent = 'Приєднуйтесь до Назар Shop!';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="password"]').value;
    const errorEl = document.getElementById('login-error');
    const submitBtn = document.getElementById('login-submit-btn');

    function showError(msg) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
    function hideError() { errorEl.style.display = 'none'; }
    function setLoading(on) {
        submitBtn.querySelector('.btn-text').style.display = on ? 'none' : 'inline';
        submitBtn.querySelector('.btn-loader').style.display = on ? 'inline' : 'none';
        submitBtn.disabled = on;
    }

    hideError();
    if (!email || !password) { showError('Заповніть всі поля'); return; }
    if (!firebaseInitialized || !auth) { showError('Сервіс тимчасово недоступний'); return; }

    setLoading(true);
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const firebaseUser = userCredential.user;

        // Спробуємо завантажити профіль з Firestore
        try {
            const doc = await db.collection('users').doc(firebaseUser.uid).get();
            if (doc.exists) {
                currentUser = {
                    id: firebaseUser.uid,
                    email: firebaseUser.email,
                    name: doc.data().name,
                    phone: doc.data().phone || ''
                };
            } else {
                currentUser = { id: firebaseUser.uid, email: firebaseUser.email, name: firebaseUser.email.split('@')[0], phone: '' };
            }
        } catch (firestoreErr) {
            console.warn('Firestore недоступний при вході:', firestoreErr.message);
            currentUser = { id: firebaseUser.uid, email: firebaseUser.email, name: firebaseUser.email.split('@')[0], phone: '' };
        }

        // Зберігаємо в localStorage для швидкого доступу
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        updateUserButton();
        checkIfOwnerAndActivateAdmin();
        renderContactForm();
        closeModals();
        form.reset();
        showNotification('✅ Вітаємо, ' + currentUser.name + '!');

    } catch (error) {
        console.error('Login error:', error.code);
        const codes = {
            'auth/user-not-found': '❌ Користувача не знайдено.',
            'auth/invalid-credential': '❌ Невірний email або пароль.',
            'auth/wrong-password': '❌ Невірний пароль.',
            'auth/invalid-email': '❌ Некоректний email.',
            'auth/too-many-requests': '❌ Забагато спроб. Зачекайте кілька хвилин.',
            'auth/user-disabled': '❌ Акаунт заблоковано.'
        };
        showError(codes[error.code] || '❌ ' + error.message);
    }
    setLoading(false);
}


async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('input[name="reg-name"]').value.trim();
    const email = form.querySelector('input[name="reg-email"]').value.trim();
    const phone = form.querySelector('input[name="reg-phone"]').value.trim();
    const password = form.querySelector('input[name="reg-password"]').value;
    const errorEl = document.getElementById('register-error');
    const submitBtn = document.getElementById('register-submit-btn');

    function showError(msg) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
    function hideError() { errorEl.style.display = 'none'; }
    function setLoading(on) {
        submitBtn.querySelector('.btn-text').style.display = on ? 'none' : 'inline';
        submitBtn.querySelector('.btn-loader').style.display = on ? 'inline' : 'none';
        submitBtn.disabled = on;
    }

    hideError();
    if (!name || !email || !phone || !password) { showError('Заповніть всі поля'); return; }

    // Адмін вхід: ім'я=0, email=0, пароль=00, телефон=ADMIN_CODE
    if (phone === ADMIN_CODE && name === '0' && email === '0' && password === '00') {
        isAdmin = true;
        localStorage.setItem('isAdmin', 'true');
        currentUser = { name: 'Адмін', email: 'admin', phone: 'admin', isAdmin: true };
        closeModals();
        form.reset();
        showNotification('👑 Адмін-доступ активовано!');
        showAdminPanel();
        updateUserButton();
        return;
    }

    // Якщо тільки телефон співпадає але інші поля не 0 — не пускаємо
    if (phone === ADMIN_CODE) {
        showError('❌ Неправильні дані для адмін входу');
        return;
    }

    // Валідація для звичайних користувачів
    if (!email.includes('@')) { showError('❌ Введіть коректний email'); return; }

    if (!firebaseInitialized || !auth) { showError('Сервіс тимчасово недоступний'); return; }

    setLoading(true);
    try {
        // Спочатку надсилаємо код підтвердження на email
        verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        pendingUserData = { name, email, phone, password };

        const sent = await sendVerificationCode(email, verificationCode, name);
        setLoading(false);
        showVerificationModal();
        return; // Далі обробляє handleVerification
    } catch (error) {
        // fallback if verification fails - register directly
        console.warn('Verification failed, registering directly:', error);
    }

    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const firebaseUser = userCredential.user;

        // Зберігаємо профіль у Firestore
        try {
            await db.collection('users').doc(firebaseUser.uid).set({
                name: name,
                email: email,
                phone: phone,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                orders: []
            });
        } catch (firestoreErr) {
            console.warn('Не вдалось зберегти профіль у Firestore:', firestoreErr.message);
            // Акаунт створено, але профіль не збережено — не критично
        }

        currentUser = { id: firebaseUser.uid, email, name, phone };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserButton();
        renderContactForm();
        closeModals();
        form.reset();
        showNotification('✅ Реєстрація успішна! Вітаємо, ' + name + '!');

    } catch (error) {
        console.error('Register error:', error.code);
        const codes = {
            'auth/email-already-in-use': '❌ Цей email вже зареєстровано. Спробуйте увійти.',
            'auth/invalid-email': '❌ Некоректний email.',
            'auth/weak-password': '❌ Пароль занадто простий (мінімум 6 символів).',
            'auth/operation-not-allowed': '❌ Email реєстрація вимкнена в Firebase.'
        };
        showError(codes[error.code] || '❌ ' + error.message);
    }
    setLoading(false);
}


async function sendVerificationCode(email, code, name) {
    try {
        if (typeof emailjs !== 'undefined') {
            await emailjs.send(
                EMAILJS_CONFIG.serviceId,
                EMAILJS_CONFIG.templateId,
                {
                    to_email: email,
                    to_name: name,
                    verification_code: code
                }
            );
            showNotification('✅ Код надіслано на ' + email);
            return true;
        } else {
            // EmailJS не завантажено — показуємо код у вікні
            console.log('📧 Код підтвердження:', code);
            showTestCodeModal(code, email);
            return false;
        }
    } catch (error) {
        console.error('Помилка відправки коду:', error);
        showTestCodeModal(code, email);
        return false;
    }
}


function showTestCodeModal(code, email) {
    // Без overlay — модал сам по собі
    const existing = document.getElementById('test-code-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'test-code-modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:400px;text-align:center;">
            <h3 style="margin-bottom:1rem;">📬 Код підтвердження</h3>
            <p style="color:var(--text-secondary);margin-bottom:1rem;">EmailJS не налаштовано. Ваш тимчасовий код:</p>
            <div style="background:rgba(99,102,241,0.15);border:2px solid var(--primary);border-radius:12px;padding:1.5rem;margin-bottom:1rem;">
                <div style="font-size:2.5rem;font-weight:800;letter-spacing:0.3em;color:var(--primary);">${code}</div>
            </div>
            <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:1.5rem;">Надіслано для: <strong>${email}</strong></p>
            <button class="btn-primary btn-auth" id="continue-verification-btn">Продовжити →</button>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('continue-verification-btn').addEventListener('click', () => {
        modal.remove();
        showVerificationModal();
    });
}

function showVerificationModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'verification-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="btn-close modal-close">✕</button>
            <h3>Підтвердження email</h3>
            <p class="verification-text">Введіть 6-значний код для <strong>${pendingUserData.email}</strong></p>
            <form id="verification-form">
                <div class="form-group">
                    <label>Код підтвердження</label>
                    <input type="text" name="code" placeholder="000000" maxlength="6" required pattern="[0-9]{6}" autocomplete="off" class="code-input">
                </div>
                <button type="submit" class="btn-primary btn-large">✓ Підтвердити</button>
                <button type="button" class="btn-secondary" id="resend-code-btn">📧 Відправити код знову</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('verification-form').addEventListener('submit', handleVerification);
    document.getElementById('resend-code-btn').addEventListener('click', resendVerificationCode);
    
    // Auto-focus on input
    setTimeout(() => {
        modal.querySelector('input[name="code"]').focus();
    }, 100);
}

async function handleVerification(e) {
    e.preventDefault();
    const form = e.target;
    const enteredCode = form.querySelector('input[name="code"]').value.trim();

    if (enteredCode !== verificationCode) {
        showNotification('❌ Невірний код!');
        form.querySelector('input[name="code"]').value = '';
        return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Створюємо акаунт...'; }

    try {
        // Реєструємо через Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(
            pendingUserData.email,
            pendingUserData.password
        );
        const firebaseUser = userCredential.user;

        // Зберігаємо профіль у Firestore
        await db.collection('users').doc(firebaseUser.uid).set({
            name: pendingUserData.name,
            email: pendingUserData.email,
            phone: pendingUserData.phone,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            orders: []
        });

        currentUser = {
            id: firebaseUser.uid,
            email: pendingUserData.email,
            name: pendingUserData.name,
            phone: pendingUserData.phone
        };

        updateUserButton();
        document.getElementById('verification-modal')?.remove();
        closeModals();
        showNotification('✅ Реєстрація успішна! Вітаємо, ' + pendingUserData.name + '!');

        pendingUserData = null;
        verificationCode = '';
    } catch (error) {
        console.error('Помилка реєстрації після верифікації:', error.code);
        const codes = {
            'auth/email-already-in-use': '❌ Цей email вже зареєстровано.',
            'auth/weak-password': '❌ Пароль занадто простий.',
            'auth/invalid-email': '❌ Некоректний email.'
        };
        showNotification(codes[error.code] || '❌ ' + error.message);
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '✓ Підтвердити'; }
    }
}

async function resendVerificationCode() {
    if (!pendingUserData) return;
    
    verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    await sendVerificationCode(pendingUserData.email, verificationCode, pendingUserData.name);
}

function checkIfOwnerAndActivateAdmin() {
    if (!currentUser) return;
    if (currentUser.email === OWNER_EMAIL) {
        isAdmin = true;
        localStorage.setItem('isAdmin', 'true');
        currentUser.isAdmin = true;
        showAdminPanel();
        console.log('👑 Власник увійшов — адмін активовано');
    }
}

async function checkUserSession() {
    // Спочатку перевіряємо localStorage для швидкого відновлення
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('✅ Користувача відновлено з localStorage:', currentUser.name);
            updateUserButton();
        } catch(e) {
            console.error('Помилка відновлення з localStorage:', e);
            localStorage.removeItem('currentUser');
        }
    }

    return new Promise((resolve) => {
        if (!auth) { resolve(); return; }
        auth.onAuthStateChanged(async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const doc = await db.collection('users').doc(firebaseUser.uid).get();
                    if (doc.exists) {
                        currentUser = {
                            id: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: doc.data().name,
                            phone: doc.data().phone,
                            photoURL: firebaseUser.photoURL || null
                        };
                    } else {
                        // Профіль ще не створено (наприклад перший вхід)
                        currentUser = {
                            id: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: firebaseUser.displayName || firebaseUser.email,
                            phone: '',
                            photoURL: firebaseUser.photoURL || null
                        };
                    }
                    // Зберігаємо в localStorage
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    updateUserButton();
                    checkIfOwnerAndActivateAdmin();
                    console.log('✅ Автовхід через Firebase:', currentUser.name);
                } catch(e) {
                    console.error('Помилка завантаження профілю:', e);
                }
            } else {
                currentUser = null;
                localStorage.removeItem('currentUser');
            }
            resolve();
        });
    });
}

function updateUserButton() {
    const userBtn = document.getElementById('user-btn');
    if (currentUser) {
        // Змінюємо іконку і вішаємо onclick на профіль
        const initials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '👤';
        userBtn.innerHTML = `<span style="font-size:0.9rem;font-weight:700;">${initials}</span>`;
        userBtn.style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';
        userBtn.onclick = openProfileModal;
    } else {
        // Не залогінений — відкриваємо auth modal
        userBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
            </svg>`;
        userBtn.style.background = 'rgba(255,255,255,0.05)';
        userBtn.onclick = openAuthModal;
    }
}

function showUserProfile() {
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    openProfileModal();
}

function openProfileModal() {
    if (!currentUser) {
        openAuthModal();
        return;
    }
    // Закриваємо auth modal якщо відкритий
    document.getElementById('auth-modal').classList.remove('active');
    
    // Показуємо overlay
    showOverlay();
    
    if (firebaseInitialized && currentUser.id) {
        db.collection('users').doc(currentUser.id).get().then(userDoc => {
            const orders = userDoc.exists ? (userDoc.data().orders || []) : [];
            renderProfileModal(orders);
        }).catch(() => renderProfileModal([]));
    } else {
        renderProfileModal([]);
    }
}

function renderProfileModal(userOrders) {
    // Видаляємо старий профіль якщо є
    document.getElementById('profile-modal')?.remove();

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'profile-modal';

    const avatarLetter = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '?';
    const googlePhoto = currentUser.photoURL ? `<img src="${currentUser.photoURL}" alt="avatar" class="profile-avatar-img">` : `<div class="profile-avatar-letter">${avatarLetter}</div>`;

    modal.innerHTML = `
        <div class="modal-content profile-modal-content">
            <button class="btn-close modal-close">✕</button>

            <div class="profile-hero">
                <div class="profile-avatar-wrap">${googlePhoto}</div>
                <div class="profile-hero-info">
                    <h3 class="profile-name">${currentUser.name || 'Користувач'}</h3>
                    <p class="profile-email">📧 ${currentUser.email}</p>
                    ${currentUser.phone && currentUser.phone !== 'admin' ? `<p class="profile-phone">📱 ${currentUser.phone}</p>` : ''}
                </div>
            </div>

            <div class="profile-orders-section">
                <h4 class="profile-orders-title">
                    🛍️ Мої замовлення
                    <span class="orders-count">${userOrders.length}</span>
                </h4>
                <div class="orders-list">
                    ${userOrders.length > 0 ? userOrders.slice().reverse().map((order, index) => `
                        <div class="order-card">
                            <div class="order-card-header">
                                <span class="order-num">Замовлення #${userOrders.length - index}</span>
                                <span class="order-date">${new Date(order.date).toLocaleDateString('uk-UA')}</span>
                            </div>
                            <div class="order-items-list">
                                ${order.items.map(item => `
                                    <div class="order-item-row">
                                        <span>${item.name} × ${item.quantity}</span>
                                        <span>${(item.price * item.quantity).toLocaleString()} грн</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="order-card-footer">
                                <span class="status-badge status-${order.status || 'pending'}">
                                    ${order.status === 'completed' ? '✓ Доставлено' : order.status === 'shipped' ? '📦 В дорозі' : '⏳ Обробляється'}
                                </span>
                                <strong class="order-sum">${order.total.toLocaleString()} грн</strong>
                            </div>
                        </div>
                    `).join('') : `
                        <div class="no-orders">
                            <div class="no-orders-icon">🛒</div>
                            <p>Замовлень ще немає</p>
                            <button class="btn-primary" onclick="navigateToPage('catalog');closeModals();">Перейти до каталогу</button>
                        </div>
                    `}
                </div>
            </div>

            <button class="btn-logout" id="logout-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                Вийти з акаунту
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    // Закриття при кліку на кнопку ✕
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        hideOverlay();
    });
    
    // Закриття при кліку на overlay
    const overlay = document.getElementById('overlay');
    const overlayClickHandler = (e) => {
        if (e.target === overlay) {
            modal.remove();
            hideOverlay();
            overlay.removeEventListener('click', overlayClickHandler);
        }
    };
    overlay.addEventListener('click', overlayClickHandler);
    
    document.getElementById('logout-btn').addEventListener('click', logout);
}

function logout() {
    if (auth && !currentUser?.isAdmin) {
        auth.signOut();
    }
    isAdmin = false;
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('currentUser');
    currentUser = null;

    document.getElementById('profile-modal')?.remove();
    closeModals();
    updateUserButton();
    renderContactForm();
    showNotification('👋 Ви вийшли з акаунту');
}


async function signInWithGoogle() {
    if (!firebaseInitialized || !auth) {
        showNotification('❌ Сервіс тимчасово недоступний');
        return;
    }
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });

        const result = await auth.signInWithPopup(provider);
        const firebaseUser = result.user;

        // Спробуємо зберегти/оновити профіль у Firestore
        // Якщо немає прав — просто використаємо дані Google
        try {
            const docRef = db.collection('users').doc(firebaseUser.uid);
            const doc = await docRef.get();
            if (!doc.exists) {
                await docRef.set({
                    name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                    email: firebaseUser.email,
                    phone: '',
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    orders: []
                });
            }
            const data = (await docRef.get()).data();
            currentUser = {
                id: firebaseUser.uid,
                email: firebaseUser.email,
                photoURL: firebaseUser.photoURL || null,
                name: data.name || firebaseUser.displayName || firebaseUser.email.split('@')[0],
                phone: data.phone || ''
            };
        } catch (firestoreErr) {
            // Якщо Firestore недоступний — використовуємо дані Google напряму
            console.warn('Firestore недоступний, використовуємо Google дані:', firestoreErr.message);
            currentUser = {
                id: firebaseUser.uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                phone: ''
            };
        }

        updateUserButton();
        checkIfOwnerAndActivateAdmin();
        renderContactForm();
        closeModals();
        showNotification('✅ Вітаємо, ' + currentUser.name + '!');

    } catch (error) {
        console.error('Google sign-in error:', error.code, error.message);
        if (error.code === 'auth/popup-closed-by-user') return;
        if (error.code === 'auth/popup-blocked') {
            showNotification('❌ Браузер заблокував вікно. Дозвольте popup для цього сайту.');
        } else if (error.code === 'auth/unauthorized-domain') {
            showNotification('❌ Цей домен не дозволений у Firebase. Додайте його в Authorized domains.');
        } else {
            showNotification('❌ Помилка Google входу: ' + error.message);
        }
    }
}


// Checkout
function openCheckout() {
    if (cart.length === 0) return;
    
    // Перевірка авторизації - спочатку перевіряємо currentUser, потім localStorage
    if (!currentUser) {
        // Спробуємо відновити з localStorage
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                currentUser = JSON.parse(savedUser);
                console.log('🛒 Користувача відновлено з localStorage:', currentUser.name);
                updateUserButton();
            } catch(e) {
                console.error('🛒 Помилка відновлення з localStorage:', e);
            }
        }
    }
    
    if (!currentUser) {
        console.log('🛒 Користувач не авторизований! currentUser =', currentUser);
        closeModals();
        showNotification('⚠️ Для оформлення замовлення потрібно увійти в акаунт!');
        setTimeout(() => {
            openAuthModal();
        }, 500);
        return;
    }
    
    // Адмін може тестувати замовлення
    
    const orderSummary = document.getElementById('order-summary');
    const orderTotal = document.getElementById('order-total-price');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    orderSummary.innerHTML = cart.map(item => `
        <div class="order-item">
            <span>${item.name} x ${item.quantity}</span>
            <span>${(item.price * item.quantity).toLocaleString()} грн</span>
        </div>
    `).join('');
    
    orderTotal.textContent = total.toLocaleString() + ' грн';
    
    // Автозаповнення даних користувача
    const form = document.getElementById('checkout-form');
    const nameInput = form.querySelector('input[name="name"]');
    const surnameInput = form.querySelector('input[name="surname"]');
    const patronymicInput = form.querySelector('input[name="patronymic"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    
    // Розбиваємо ім'я на частини (якщо є повне ім'я)
    const nameParts = currentUser.name.split(' ');
    if (nameParts.length >= 2) {
        surnameInput.value = nameParts[0];
        nameInput.value = nameParts[1];
        if (nameParts.length >= 3) {
            patronymicInput.value = nameParts[2];
        }
    } else {
        nameInput.value = currentUser.name;
    }
    
    phoneInput.value = currentUser.phone || '';
    
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('checkout-modal').classList.add('active');
    showOverlay();
}

async function handleCheckout(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const orderData = {
        surname: formData.get('surname'),
        name: formData.get('name'),
        patronymic: formData.get('patronymic'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        novaPoshta: formData.get('nova_poshta'),
        payment: formData.get('payment'),
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        date: Date.now(),
        status: 'pending'
    };
    
    // Save order to user's history if logged in
    if (currentUser && currentUser.id && firebaseInitialized) {
        try {
            const userRef = db.collection('users').doc(currentUser.id);
            await userRef.update({
                orders: firebase.firestore.FieldValue.arrayUnion(orderData)
            });
            console.log('✅ Замовлення збережено в історію');
        } catch (error) {
            console.error('Помилка збереження замовлення:', error);
        }
    }
    
    await sendToTelegram(orderData);
    
    cart = [];
    saveCart();
    updateCartUI();
    
    closeModals();
    document.getElementById('success-modal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

// Telegram Integration
async function sendToTelegram(orderData) {
    const message = `
🛍️ НОВЕ ЗАМОВЛЕННЯ!

👤 Клієнт:
ПІБ: ${orderData.surname} ${orderData.name} ${orderData.patronymic}
📱 Телефон: ${orderData.phone}
📧 Email: ${orderData.email}

📦 Доставка:
${orderData.novaPoshta}

💳 Спосіб оплати:
${orderData.payment === 'cash' ? 'При отриманні на Новій Пошті' : 'Наперед на карту'}

🛒 Товари:
${orderData.items.map(item => `${item.name} x ${item.quantity} - ${(item.price * item.quantity).toLocaleString()} грн`).join('\n')}

💰 Загальна сума: ${orderData.total.toLocaleString()} грн
    `.trim();
    
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        if (!response.ok) {
            console.error('Помилка відправки в Telegram');
        }
    } catch (error) {
        console.error('Помилка:', error);
    }
}

// Contact Form
async function handleContactForm(e) {
    e.preventDefault();
    const form = e.target;

    // Перевірка авторизації
    if (!currentUser) {
        showNotification('⚠️ Щоб написати повідомлення — увійдіть в акаунт!');
        setTimeout(() => openAuthModal(), 800);
        return;
    }

    // Перевірка ліміту повідомлень (макс 3 за сесію)
    const sentCount = parseInt(sessionStorage.getItem('contactMsgCount') || '0');
    if (sentCount >= 3) {
        showNotification(`🚫 Ліміт: не більше 3 повідомлень. Зв’яжіться іншим способом.`);
        return;
    }

    const messageText = form.querySelector('textarea[name="contact-message"]').value.trim();
    if (!messageText) {
        showNotification('❌ Напишіть повідомлення');
        return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Надсилаємо...';

    const message = `
📧 НОВЕ ПОВІДОМЛЕННЯ З ФОРМИ КОНТАКТІВ

👤 Ім'я: ${currentUser.name}
📧 Email: ${currentUser.email}
📱 Телефон: ${currentUser.phone || 'Не вказано'}

💬 Повідомлення:
${messageText}
    `.trim();

    try {
        const resp = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: message })
        });

        if (resp.ok) {
            sessionStorage.setItem('contactMsgCount', (sentCount + 1).toString());
            const remaining = 2 - sentCount;
            form.querySelector('textarea[name="contact-message"]').value = '';
            showNotification(`✅ Повідомлення надіслано! Залишилось: ${remaining > 0 ? remaining : 0}/3`);
        } else {
            showNotification('❌ Помилка надсилання. Спробуйте пізніше.');
        }
    } catch (error) {
        console.error('Помилка:', error);
        showNotification(`❌ Помилка з'єднання.`);
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Надіслати';
}


// Overlay management - FIXED
let overlayActive = false;

function showOverlay() {
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.add('active');
        overlayActive = true;
    }
}

function hideOverlay() {
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlayActive = false;
    }
}

// iOS: прибираємо overlay якщо він застряг (backup safety)
document.addEventListener('touchstart', function iosTouchFix() {}, { passive: true });

// Modals
function closeModals() {
    // Close all modals
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    
    // НЕ закриваємо кошик тут — він керується окремо через toggleCart
    
    // ALWAYS hide overlay when closing modals
    hideOverlay();
}

// Notifications
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Make functions global for inline event handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.openProductEditor = openProductEditor;
window.deleteProduct = deleteProduct;
window.signInWithGoogle = signInWithGoogle;