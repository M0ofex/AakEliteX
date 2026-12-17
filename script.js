/**
 * Anti-Adblock Elite X - Landing Page Engine
 * Handles animations, stats, and clipboard logic
 */

document.addEventListener('DOMContentLoaded', () => {
    initStatsCounter();
    initScrollAnimations();
});

/**
 * intersectionObserver for the Stats Counter
 */
function initStatsCounter() {
    const stats = document.querySelectorAll('.stat-value[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => observer.observe(stat));
}

function animateNumber(element) {
    const target = parseInt(element.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    const duration = 1200;
    const stepTime = 30;
    const increment = target / (duration / stepTime);
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            clearInterval(timer);
            element.innerText = String(target);
        } else {
            element.innerText = String(Math.floor(current));
        }
    }, stepTime);
}

/**
 * Reveal effects for cards on scroll
 */
function initScrollAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const elements = document.querySelectorAll('.feature-card, .mini-card, .filter-card');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => {
        el.style.opacity = "0";
        el.style.transform = "translateY(20px)";
        el.style.transition = "all 0.5s ease-out";
        revealObserver.observe(el);
    });
}

/**
 * Handles the Manual URL Copy feature
 */
function copyFilterUrl() {
    const url = document.querySelector('.manual-box code')?.textContent.trim();
    if (!url || !navigator.clipboard?.writeText) {
        console.error('Clipboard API unavailable');
        return;
    }

    navigator.clipboard.writeText(url).then(() => {
        const btn = document.querySelector('.copy-btn');
        const icon = btn.querySelector('i');
        
        icon.className = 'fas fa-check';
        btn.style.color = "#10b981";
        
        setTimeout(() => {
            icon.className = 'far fa-copy';
            btn.style.color = "#4cc9f0";
        }, 2000);
    }).catch(err => {
        console.error('Copy failed', err);
    });
}