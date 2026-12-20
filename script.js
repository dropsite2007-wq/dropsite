const fallingDrop = document.getElementById('fallingDrop');
const beamGlow = document.getElementById('beamGlow');
const sections = document.querySelectorAll('.story-section');

let currentY = 56;
let targetY = 56;
let currentScale = 1;
let targetScale = 1;

function updateScrollTargets() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

  // Picatura pleaca din hero (56%), sta pe mijloc (48%), iar la contact se opreste deasupra cardului (26%)
  if (progress < 0.14) {
    targetY = 56 - (progress / 0.14) * 8;
  } else if (progress < 0.82) {
    targetY = 48;
  } else {
    targetY = 48 - ((progress - 0.82) / 0.18) * 21;
  }

  targetScale = 1 + Math.sin(progress * Math.PI) * 0.12;
  beamGlow.style.height = `${Math.min(100, progress * 100)}%`;

  // Activeaza nodul sectiunii prin dreptul careia trece picatura
  const midY = window.innerHeight * 0.5;
  sections.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.top < midY && r.bottom > midY) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });
}

function animateDrop() {
  currentY += (targetY - currentY) * 0.09;
  currentScale += (targetScale - currentScale) * 0.09;
  fallingDrop.style.top = `${currentY}%`;
  fallingDrop.style.transform = `translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
  requestAnimationFrame(animateDrop);
}

window.addEventListener('scroll', updateScrollTargets, { passive: true });
window.addEventListener('resize', updateScrollTargets);
updateScrollTargets();
animateDrop();

// Reveal la scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Spotlight care urmareste mouse-ul pe carduri
document.querySelectorAll('.spotlight').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Modal contact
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
