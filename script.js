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
    const savedEl = document.getElementById('aak-saved');
    const wlListEl = document.getElementById('aak-wl-list');
    const lrListEl = document.getElementById('aak-lr-list');
    if (!statusEl || !controlsEl) return;

    let currentState = null;
    let saveTimer = null;
    const ids = ['enabled', 'spoof', 'strict', 'debug', 'float'];
    const mapKey = { enabled: 'enabled', spoof: 'spoof', strict: 'strict', debug: 'debug', float: 'floatBtn' };

    const showSaved = () => {
        if (!savedEl) return;
        savedEl.hidden = false;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            savedEl.hidden = true;
        }, 1800);
    };

    const renderDomainChips = (container, domains, onRemove) => {
        if (!container) return;
        container.replaceChildren();
        domains.forEach(domain => {
            const chip = document.createElement('span');
            chip.className = 'domain-chip';
            chip.setAttribute('role', 'listitem');

            const label = document.createElement('span');
            label.textContent = domain;

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'domain-chip-remove';
            removeBtn.setAttribute('aria-label', `Remove ${domain}`);
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', () => onRemove(domain));

            chip.append(label, removeBtn);
            container.appendChild(chip);
        });
    };

    const render = (state) => {
        currentState = state;
        statusEl.textContent = `Connected to AakScript X v${state.version || '4.7.0'}`;
        statusEl.className = 'settings-status connected';
        controlsEl.hidden = false;
        ids.forEach(k => {
            const el = document.getElementById(`opt-${k}`);
            if (el) el.checked = Boolean(state.settings[mapKey[k]]);
        });
        const whitelist = state.settings.whitelist || [];
        const learned = state.settings.learned || {};
        const learnedDomains = Object.keys(learned);

        document.getElementById('aak-wl-count').textContent = `Whitelisted sites: ${whitelist.length}`;
        document.getElementById('aak-lr-count').textContent = `Learned sites: ${learnedDomains.length}`;

        renderDomainChips(wlListEl, whitelist, (domain) => {
            pushSettings({ whitelist: whitelist.filter(d => d !== domain) });
        });
        renderDomainChips(lrListEl, learnedDomains, (domain) => {
            const next = { ...learned };
            delete next[domain];
            pushSettings({ learned: next });
        });
    };

    const pushSettings = (patch) => {
        if (!currentState) return;
        window.postMessage({ type: 'AAK_SET_SETTINGS', settings: { ...currentState.settings, ...patch } }, '*');
        showSaved();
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