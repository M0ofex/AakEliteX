/**
 * Anti-Adblock Elite X - Landing Page Engine
 * Handles animations, stats, and clipboard logic
 */

document.addEventListener('DOMContentLoaded', () => {
    initStatsCounter();
    initScrollAnimations();
    initSettingsBridge();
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

function initSettingsBridge() {
    const statusEl = document.getElementById('aak-status');
    const controlsEl = document.getElementById('aak-controls');
    if (!statusEl || !controlsEl) return;

    let currentState = null;
    const ids = ['enabled', 'spoof', 'strict', 'debug', 'float'];
    const mapKey = { enabled: 'enabled', spoof: 'spoof', strict: 'strict', debug: 'debug', float: 'floatBtn' };

    const render = (state) => {
        currentState = state;
        statusEl.textContent = `Connected to AakScript X v${state.version || '4.7.0'}`;
        statusEl.className = 'settings-status connected';
        controlsEl.hidden = false;
        ids.forEach(k => {
            const el = document.getElementById(`opt-${k}`);
            if (el) el.checked = Boolean(state.settings[mapKey[k]]);
        });
        document.getElementById('aak-wl-count').textContent = `Whitelisted sites: ${(state.settings.whitelist || []).length}`;
        document.getElementById('aak-lr-count').textContent = `Learned sites: ${Object.keys(state.settings.learned || {}).length}`;
    };

    const pushSettings = (patch) => {
        if (!currentState) return;
        window.postMessage({ type: 'AAK_SET_SETTINGS', settings: { ...currentState.settings, ...patch } }, '*');
    };

    ids.forEach(k => {
        document.getElementById(`opt-${k}`)?.addEventListener('change', (e) => {
            pushSettings({ [mapKey[k]]: e.target.checked });
        });
    });

    document.getElementById('aak-clear-wl')?.addEventListener('click', () => pushSettings({ whitelist: [] }));
    document.getElementById('aak-clear-lr')?.addEventListener('click', () => pushSettings({ learned: {} }));

    window.addEventListener('message', (e) => {
        if (e.source === window && e.data?.type === 'AAK_STATE') render(e.data);
    });

    window.postMessage({ type: 'AAK_GET_STATE' }, '*');
    setTimeout(() => {
        if (!currentState) {
            statusEl.textContent = 'Userscript not detected — install AakScript X (Step 2) to manage settings here.';
            statusEl.className = 'settings-status offline';
        }
    }, 800);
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