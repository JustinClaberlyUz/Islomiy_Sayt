// Local Storage Functions
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.log('LocalStorage not available');
    }
}

function loadFromStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
        console.log('LocalStorage not available');
        return defaultValue;
    }
}

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!hamburger.contains(event.target) && !navMenu.contains(event.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // Load saved preferences
    loadUserPreferences();
    
    // Load tasbeh state if on tasbeh page
    if (window.location.pathname.includes('tasbeh.html')) {
        loadTasbehState();
    }
});

// Save and load user preferences
function loadUserPreferences() {
    // Load scroll position
    const savedScrollPosition = loadFromStorage('scrollPosition', 0);
    if (savedScrollPosition > 0) {
        setTimeout(() => {
            window.scrollTo(0, savedScrollPosition);
        }, 100);
    }

    // Load last visited section
    const lastSection = loadFromStorage('lastSection');
    if (lastSection) {
        const section = document.querySelector(lastSection);
        if (section) {
            setTimeout(() => {
                section.scrollIntoView({ behavior: 'smooth' });
            }, 500);
        }
    }
}

function saveUserPreferences() {
    // Save current scroll position
    saveToStorage('scrollPosition', window.scrollY);
    
    // Save current page
    saveToStorage('lastPage', window.location.pathname);
}

// Tasbeh State Management
function loadTasbehState() {
    if (typeof counter !== 'undefined') {
        // Load saved tasbeh data
        const savedCounter = loadFromStorage('tasbehCounter', 0);
        const savedZikrIndex = loadFromStorage('tasbehZikrIndex', 0);
        const savedCycleCount = loadFromStorage('tasbehCycleCount', 0);
        const savedSoundEnabled = loadFromStorage('tasbehSoundEnabled', true);
        const savedIsInfiniteMode = loadFromStorage('tasbehInfiniteMode', false);

        // Apply saved values
        counter = savedCounter;
        currentZikrIndex = savedZikrIndex;
        cycleCount = savedCycleCount;
        soundEnabled = savedSoundEnabled;
        isInfiniteMode = savedIsInfiniteMode;

        // Update UI
        updateTasbehUI();
    }
}

function saveTasbehState() {
    if (typeof counter !== 'undefined') {
        saveToStorage('tasbehCounter', counter);
        saveToStorage('tasbehZikrIndex', currentZikrIndex);
        saveToStorage('tasbehCycleCount', cycleCount);
        saveToStorage('tasbehSoundEnabled', soundEnabled);
        saveToStorage('tasbehInfiniteMode', isInfiniteMode);
    }
}

function updateTasbehUI() {
    // Update counter display
    const counterElement = document.getElementById('counter');
    if (counterElement) {
        counterElement.textContent = counter;
    }

    // Update cycle count
    const cycleCountElement = document.getElementById('cycleCount');
    if (cycleCountElement) {
        cycleCountElement.textContent = cycleCount;
    }

    // Update zikr text and meaning
    if (typeof zikrList !== 'undefined' && zikrList[currentZikrIndex]) {
        const zikrTextElement = document.getElementById('tasbehText');
        const zikrMeaningElement = document.getElementById('zikrMeaning');
        
        if (zikrTextElement) {
            zikrTextElement.textContent = zikrList[currentZikrIndex].arabic;
        }
        if (zikrMeaningElement) {
            zikrMeaningElement.textContent = zikrList[currentZikrIndex].meaning;
        }
    }

    // Update sound icon
    const soundIcon = document.getElementById('soundIcon');
    if (soundIcon) {
        soundIcon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    }

    // Update mode display
    const modeIcon = document.getElementById('modeIcon');
    const modeText = document.getElementById('modeText');
    const cycleInfo = document.getElementById('cycleInfo');
    
    if (modeIcon && modeText) {
        if (isInfiniteMode) {
            modeIcon.className = 'fas fa-infinity';
            modeText.textContent = 'Cheksiz rejim';
            if (cycleInfo) cycleInfo.style.display = 'block';
        } else {
            modeIcon.className = 'fas fa-stop';
            modeText.textContent = '33 rejim';
            if (cycleInfo) cycleInfo.style.display = 'none';
        }
    }

    // Update beads visual
    updateBeadsVisual();
}

// Auto-save tasbeh state every 5 seconds
setInterval(() => {
    if (window.location.pathname.includes('tasbeh.html')) {
        saveTasbehState();
    }
}, 5000);

// Save preferences when page unloads
window.addEventListener('beforeunload', function() {
    saveUserPreferences();
    if (window.location.pathname.includes('tasbeh.html')) {
        saveTasbehState();
    }
});

// Save scroll position periodically
let scrollTimeout;
window.addEventListener('scroll', function() {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        saveToStorage('scrollPosition', window.scrollY);
    }, 1000);
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // Save the section for later
            saveToStorage('lastSection', this.getAttribute('href'));
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(26, 77, 46, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'linear-gradient(135deg, #1a4d2e 0%, #2d5a3d 100%)';
            header.style.backdropFilter = 'none';
        }
    }
});

// Animate elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animateElements = document.querySelectorAll('.feature-card, .content-card, .quote-card');
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Copy text functionality for Arabic texts
document.querySelectorAll('.arabic-text').forEach(element => {
    element.style.cursor = 'pointer';
    element.title = 'Matnni nusxalash uchun bosing';
    
    element.addEventListener('click', function() {
        const text = this.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Matn nusxalandi!');
            }).catch(() => {
                fallbackCopyText(text);
            });
        } else {
            fallbackCopyText(text);
        }
    });
});

// Fallback copy function for older browsers
function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showNotification('Matn nusxalandi!');
    } catch (err) {
        showNotification('Nusxalashda xatolik yuz berdi');
    }
    
    document.body.removeChild(textArea);
}

// Show notification
function showNotification(message) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 15px 25px;
        border-radius: 25px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 500;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(212, 175, 55, 0.3);
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Add loading animation
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Add hover effects to cards
document.querySelectorAll('.feature-card, .content-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Add ripple effect to buttons
document.querySelectorAll('.btn, .tasbeh-button, .control-btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        // Add ripple animation if not exists
        if (!document.querySelector('#ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(4);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    // ESC key to close mobile menu
    if (e.key === 'Escape') {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        if (hamburger && navMenu) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }
});

// Add focus management for accessibility
document.querySelectorAll('a, button, input, textarea, select').forEach(element => {
    element.addEventListener('focus', function() {
        this.style.outline = '2px solid var(--secondary-color)';
        this.style.outlineOffset = '2px';
    });
    
    element.addEventListener('blur', function() {
        this.style.outline = 'none';
    });
});

// Performance optimization: Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Reading Progress Indicator
function createReadingProgress() {
    const progressBar = document.createElement('div');
    progressBar.id = 'reading-progress';
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: var(--secondary-color);
        z-index: 9999;
        transition: width 0.3s ease;
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// Initialize reading progress on content pages
if (window.location.pathname.includes('.html') && !window.location.pathname.includes('index.html')) {
    document.addEventListener('DOMContentLoaded', createReadingProgress);
}