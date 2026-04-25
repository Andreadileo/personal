// ── CURSOR ───────────────────────────────────────
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx - 6 + 'px';
    cur.style.top = my - 6 + 'px';
});
(function anim() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    ring.style.left = rx - 18 + 'px'; ring.style.top = ry - 18 + 'px';
    requestAnimationFrame(anim);
})();

document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .service-card, .solution-card, .service-full-card, .extra-card, .company-detail-card')) {
        cur.style.transform = 'scale(2.5)';
        ring.style.transform = 'scale(1.5)';
        ring.style.borderColor = 'rgba(232,255,58,0.8)';
    } else {
        cur.style.transform = 'scale(1)';
        ring.style.transform = 'scale(1)';
        ring.style.borderColor = 'rgba(232,255,58,0.4)';
    }
});

// ── TOAST ────────────────────────────────────────
function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3200);
}

// ── CONTACT FORM ─────────────────────────────────
const BACKEND_URL = 'https://mcl-backend-production.up.railway.app';

async function sendContact() {
    const name = document.getElementById('fName').value.trim();
    const email = document.getElementById('fEmail').value.trim();
    const company = document.getElementById('fCompany').value.trim();
    const service = document.getElementById('fService').value.trim();
    const budget = document.getElementById('fBudget').value.trim();
    const message = document.getElementById('fMessage').value.trim();

    if (!name || !email || !message) { showToast('Compila i campi obbligatori'); return; }

    const btn = document.querySelector('[onclick="sendContact()"]');
    const originalText = btn.textContent;
    btn.textContent = 'Invio in corso…';
    btn.disabled = true;

    try {
        const res = await fetch(`${BACKEND_URL}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, company, service, budget, message })
        });
        const data = await res.json();

        if (res.ok) {
            showToast('Richiesta inviata! Ti risponderemo entro 24h');
            ['fName', 'fEmail', 'fCompany', 'fService', 'fBudget', 'fMessage']
                .forEach(id => document.getElementById(id).value = '');
        } else {
            showToast(data.error || 'Errore durante l\'invio. Riprova.');
        }
    } catch {
        showToast('Impossibile contattare il server. Riprova più tardi.');
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
}

// ── SKILL BARS ───────────────────────────────────
function animateSkills() {
    const fills = document.querySelectorAll('.skill-fill');
    fills.forEach((el, i) => {
        el.style.width = '0%';
        setTimeout(() => { el.style.width = el.dataset.width || '80%'; }, 100 + i * 120);
    });
}

// ── FOUNDER PHOTO FALLBACK ───────────────────────
const founderPhoto = document.getElementById('founderPhoto');
if (founderPhoto) {
    founderPhoto.onerror = function () {
        this.style.display = 'none';
        this.parentElement.style.background = 'linear-gradient(135deg, #0a1628 0%, #1a2744 50%, #0d1520 100%)';
        this.parentElement.innerHTML += `
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style="opacity:0.3">
                    <circle cx="60" cy="45" r="28" stroke="#e8ff3a" stroke-width="1.5"/>
                    <path d="M20 110 Q60 80 100 110" stroke="#e8ff3a" stroke-width="1.5" fill="none"/>
                </svg>
                <div style="font-family:'DM Mono',monospace;font-size:10px;letter-spacing:3px;color:rgba(232,255,58,0.5);text-transform:uppercase;text-align:center">
                    Aggiungi andrea.jpg<br>nella cartella del progetto
                </div>
            </div>
        `;
    };
}

// ── SKILL BARS: auto-trigger on chi-siamo page ───
if (document.querySelector('.skill-fill')) {
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateSkills();
                skillObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });

    const skillSection = document.querySelector('.skills-section');
    if (skillSection) skillObserver.observe(skillSection);
}

// ── ACTIVE NAV LINK ──────────────────────────────
(function setActiveNav() {
    const path = window.location.pathname;
    const navLinks = document.querySelectorAll('nav a.nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        if (
            (href.includes('servizi') && path.includes('servizi')) ||
            (href.includes('soluzioni') && path.includes('soluzioni')) ||
            (href.includes('chi-siamo') && path.includes('chi-siamo')) ||
            (href.includes('contatti') && path.includes('contatti'))
        ) {
            link.classList.add('active');
        } else if (
            href === 'index.html' &&
            (path === '/' || path.endsWith('/') || path.endsWith('index.html'))
        ) {
            link.classList.add('active');
        }
    });
})();
