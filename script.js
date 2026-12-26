// Smooth Scroll Lenis
if (window.Lenis) {
  const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
  function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
}

const oSlot = document.querySelector('.o-slot');
const beamGlow = document.getElementById('beamGlow');
const progressBar = document.getElementById('scrollProgress');
const floatSearch = document.getElementById('floatSearch');
const floatLaptop = document.getElementById('floatLaptop');
const sections = document.querySelectorAll('.story-section');

// Creăm bila unică de sticlă care pornește fix din "o"
let dropBall = document.getElementById('scrollDropBall');
if (!dropBall) {
  dropBall = document.createElement('div');
  dropBall.id = 'scrollDropBall';
  document.body.appendChild(dropBall);
}

let mouseX = 0, mouseY = 0;
let smoothMX = 0, smoothMY = 0;
let startRect = { cx: window.innerWidth / 2, cy: window.innerHeight * 0.42, size: 68 };

function measureOSlot() {
  if (!oSlot) return;
  const r = oSlot.getBoundingClientRect();
  // Poziția literei "o" la scrollY = 0
  startRect = {
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2 + window.scrollY,
    size: Math.max(44, Math.min(96, r.height * 0.72))
  };
}

let scrollProgress = 0;
let curX = startRect.cx, curY = startRect.cy, curSize = startRect.size;

window.addEventListener('pointermove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function updateScrollTargets() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

  if (progressBar) progressBar.style.width = `${scrollProgress * 100}%`;
  if (beamGlow) beamGlow.style.height = `${scrollProgress * 100}%`;

  const midY = window.innerHeight * 0.5;
  sections.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    sec.classList.toggle('active', r.top < midY && r.bottom > midY);
  });
}

function animateUI() {
  smoothMX += (mouseX - smoothMX) * 0.06;
  smoothMY += (mouseY - smoothMY) * 0.06;

  // Faza 0 -> 1 pe primii ~380px de scroll: "o" se desprinde din logo și intră pe axul central
  const detachT = Math.min(1, Math.max(0, window.scrollY / 380));
  const easeDetach = detachT * detachT * (3 - 2 * detachT); // smoothstep

  const isMobile = window.innerWidth <= 900;
  const centerX = isMobile ? 22 : document.documentElement.clientWidth / 2;
  const targetY = window.innerHeight * 0.5;

  // Punctul de plecare urmărește cuvântul "Dropsite" cât e încă vizibil
  const oStartX = startRect.cx;
  const oStartY = startRect.cy - window.scrollY;

  const goalX = oStartX + (centerX - oStartX) * easeDetach;
  const goalY = oStartY + (targetY - oStartY) * easeDetach;

  // Cât e în logo are mărimea literei "o", iar când cade devine o picătură elegantă de 44px
  const fallSize = isMobile ? 28 : 44;
  const goalSize = startRect.size + (fallSize - startRect.size) * easeDetach;

  // Ușoară întindere verticală când cade (efect de picătură lichidă)
  const stretch = 1 + Math.sin(easeDetach * Math.PI) * 0.22;

  curX += (goalX - curX) * 0.14;
  curY += (goalY - curY) * 0.14;
  curSize += (goalSize - curSize) * 0.14;

  dropBall.style.left = `${curX}px`;
  dropBall.style.top = `${curY}px`;
  dropBall.style.width = `${curSize}px`;
  dropBall.style.height = `${curSize}px`;
  dropBall.style.transform = `translate(-50%, -50%) scaleY(${stretch.toFixed(3)}) scaleX(${(1 / Math.sqrt(stretch)).toFixed(3)})`;

  // Parallax ușor pe elementele din sticlă din Hero
  if (floatSearch) {
    floatSearch.style.transform = `translate(${smoothMX * 18}px, ${smoothMY * 12}px)`;
  }
  if (floatLaptop) {
    floatLaptop.style.transform = `perspective(900px) rotateY(${-18 + smoothMX * 8}deg) rotateX(${8 - smoothMY * 6}deg) translate(${smoothMX * -20}px, ${smoothMY * -10}px)`;
  }

  requestAnimationFrame(animateUI);
}

window.addEventListener('scroll', updateScrollTargets, { passive: true });
window.addEventListener('resize', () => { measureOSlot(); updateScrollTargets(); });
window.addEventListener('load', () => { measureOSlot(); updateScrollTargets(); });

measureOSlot();
curX = startRect.cx;
curY = startRect.cy - window.scrollY;
curSize = startRect.size;
updateScrollTargets();
animateUI();

// GSAP ScrollTrigger
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-kicker, .wordmark, .hero-bottom-box', {
    y: 36, opacity: 0, duration: 1.0, stagger: 0.12, ease: 'power3.out',
    onComplete: measureOSlot
  });
  document.querySelectorAll('.info-card, .impact-box').forEach((el) => {
    gsap.from(el, {
      y: 44, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none none' }
    });
  });
}

// Spotlight + Tilt 3D
document.querySelectorAll('.spotlight').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    if (card.classList.contains('tilt-3d') && window.innerWidth > 900) {
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    }
  });
  card.addEventListener('pointerleave', () => {
    if (card.classList.contains('tilt-3d')) card.style.transform = '';
  });
});

// Butoane magnetice
document.querySelectorAll('.magnetic').forEach((btn) => {
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1)}px)`;
  });
  btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
});

// Modal
const modal = document.getElementById('leadModal');
const form = document.getElementById('leadForm');
const statusEl = document.getElementById('formStatus');
const openModal = () => { modal.classList.add('active'); modal.setAttribute('aria-hidden', 'false'); };
const closeModal = () => { modal.classList.remove('active'); modal.setAttribute('aria-hidden', 'true'); statusEl.textContent = ''; };
document.getElementById('openModalBtn').addEventListener('click', openModal);
document.getElementById('contactCtaBtn').addEventListener('click', openModal);
document.getElementById('closeModalBtn').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('leadName').value.trim();
  statusEl.textContent = `Mulțumim, ${name}! Cererea ta a fost înregistrată.`;
  setTimeout(() => { form.reset(); closeModal(); }, 1600);
});

