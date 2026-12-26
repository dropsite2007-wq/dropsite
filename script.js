const fallingDrop = document.getElementById('fallingDrop');
const beamGlow = document.getElementById('beamGlow');
const sections = document.querySelectorAll('.story-section');

let currentY = 56;
let targetY = 56;
let currentScale = 1;
let targetScale = 1;
let scrollProgress = 0;

// Poziție mouse normalizată (-1 .. 1)
let mouseX = 0;
let mouseY = 0;
window.addEventListener('pointermove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function updateScrollTargets() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

  if (scrollProgress < 0.14) {
    targetY = 56 - (scrollProgress / 0.14) * 8;
  } else if (scrollProgress < 0.82) {
    targetY = 48;
  } else {
    targetY = 48 - ((scrollProgress - 0.82) / 0.18) * 21;
  }

  targetScale = 1 + Math.sin(scrollProgress * Math.PI) * 0.14;
  beamGlow.style.height = `${Math.min(100, scrollProgress * 100)}%`;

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

function animateDropPosition() {
  currentY += (targetY - currentY) * 0.09;
  currentScale += (targetScale - currentScale) * 0.09;
  fallingDrop.style.top = `${currentY}%`;
  fallingDrop.style.transform = `translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
  requestAnimationFrame(animateDropPosition);
}

window.addEventListener('scroll', updateScrollTargets, { passive: true });
window.addEventListener('resize', updateScrollTargets);
updateScrollTargets();
animateDropPosition();

// =========================
// 1. PICĂTURA 3D (THREE.JS)
// =========================
if (window.THREE) {
  const dropCanvas = document.getElementById('drop3dCanvas');
  const dRenderer = new THREE.WebGLRenderer({ canvas: dropCanvas, alpha: true, antialias: true });
  dRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  dRenderer.setSize(110, 130, false);

  const dScene = new THREE.Scene();
  const dCamera = new THREE.PerspectiveCamera(40, 110 / 130, 0.1, 100);
  dCamera.position.set(0, 0, 5.2);

  // Formă geometrică de picătură (LatheGeometry)
  const points = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = (t - 0.5) * 3.1;
    // îngustată sus, rotunjită jos
    const r = Math.sin(Math.pow(1 - t, 0.72) * Math.PI) * 1.08;
    points.push(new THREE.Vector2(Math.max(0.001, r), y));
  }

  const dropGeo = new THREE.LatheGeometry(points, 12);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    emissive: 0x0b2c78,
    emissiveIntensity: 0.45,
    metalness: 0.35,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    flatShading: true
  });
  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dScene.add(dropMesh);

  // Contur wireframe discret pentru aspect 3D high-tech
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    wireframe: true,
    transparent: true,
    opacity: 0.18
  });
  const wireMesh = new THREE.Mesh(dropGeo, wireMat);
  wireMesh.scale.setScalar(1.012);
  dropMesh.add(wireMesh);

  // Lumini
  dScene.add(new THREE.AmbientLight(0x93c5fd, 0.65));
  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
  keyLight.position.set(4, 5, 5);
  dScene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 3.0, 12);
  rimLight.position.set(-3, -2, 3);
  dScene.add(rimLight);

  // =========================
  // 2. FUNDAL 3D (PARTICULE)
  // =========================
  const bgCanvas = document.getElementById('bgCanvas');
  const bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: false });
  bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  bgRenderer.setSize(window.innerWidth, window.innerHeight);

  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  bgCamera.position.z = 12;

  const particleCount = 160;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 32;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x60a5fa,
    size: 0.085,
    transparent: true,
    opacity: 0.45
  });
  const particles = new THREE.Points(pGeo, pMat);
  bgScene.add(particles);

  window.addEventListener('resize', () => {
    bgCamera.aspect = window.innerWidth / window.innerHeight;
    bgCamera.updateProjectionMatrix();
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function render3D() {
    const t = clock.getElapsedTime();

    // Rotație continuă + scroll + mouse pe picătura 3D
    dropMesh.rotation.y = t * 0.65 + scrollProgress * Math.PI * 3.2;
    dropMesh.rotation.x = Math.sin(t * 0.8) * 0.14 + mouseY * 0.25;
    dropMesh.rotation.z = mouseX * -0.18;
    dRenderer.render(dScene, dCamera);

    // Parallax subtil pe particule
    particles.rotation.y = t * 0.03 + mouseX * 0.08;
    particles.rotation.x = mouseY * 0.05;
    particles.position.y = scrollProgress * 6;
    bgRenderer.render(bgScene, bgCamera);

    requestAnimationFrame(render3D);
  }
  render3D();
}

// =========================
// 3. REVEAL LA SCROLL
// =========================
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// =========================
// 4. SPOTLIGHT + TILT 3D PE CARDURI
// =========================
document.querySelectorAll('.spotlight').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    if (card.classList.contains('tilt-3d') && window.innerWidth > 900) {
      const rx = ((y / r.height) - 0.5) * -8;
      const ry = ((x / r.width) - 0.5) * 8;
      card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    }
  });

  card.addEventListener('pointerleave', () => {
    if (card.classList.contains('tilt-3d')) {
      card.style.transform = '';
    }
  });
});

// =========================
// 5. MODAL CONTACT
// =========================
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