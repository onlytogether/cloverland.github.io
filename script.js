const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.site-nav');
const panels = [...document.querySelectorAll('.tab-panel')];
const links = [...nav.querySelectorAll('a')];
const cursorStarlight = document.querySelector('.cursor-starlight');
const cursorParticleLayer = document.querySelector('.cursor-particle-layer');
let starTargetX = -100;
let starTargetY = -100;
let starX = -100;
let starY = -100;
let starFrame = 0;
let starStopTimer;
let lastParticleX = -100;
let lastParticleY = -100;

function createStarDust(x, y) {
  const distance = Math.hypot(x - lastParticleX, y - lastParticleY);
  if (distance < 10) return;
  lastParticleX = x;
  lastParticleY = y;
  const count = distance > 35 ? 3 : 2;
  const symbols = ['✦', '·', '✧'];
  const colors = ['#fff8b5', '#ffe36e', '#ffffff', '#dff6a5'];
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'cursor-particle';
    particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    particle.style.left = `${x + (Math.random() - .5) * 26}px`;
    particle.style.top = `${y + (Math.random() - .5) * 16}px`;
    particle.style.setProperty('--particle-size', `${5 + Math.random() * 8}px`);
    particle.style.setProperty('--particle-drift', `${(Math.random() - .5) * 38}px`);
    particle.style.setProperty('--particle-fall', `${45 + Math.random() * 65}px`);
    particle.style.setProperty('--particle-duration', `${650 + Math.random() * 550}ms`);
    particle.style.setProperty('--particle-color', colors[Math.floor(Math.random() * colors.length)]);
    cursorParticleLayer.appendChild(particle);
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
  }
}

function animateStarlight() {
  starX += (starTargetX - starX) * 0.18;
  starY += (starTargetY - starY) * 0.18;
  cursorStarlight.style.transform = `translate3d(${starX}px, ${starY}px, 0)`;
  const settled = Math.abs(starTargetX - starX) < 0.1 && Math.abs(starTargetY - starY) < 0.1;
  if (settled && !cursorStarlight.classList.contains('moving')) {
    starFrame = 0;
    return;
  }
  starFrame = requestAnimationFrame(animateStarlight);
}

document.addEventListener('pointermove', event => {
  if (document.body.dataset.page !== 'home' || event.pointerType === 'touch') return;
  const x = Math.min(event.clientX + 12, window.innerWidth - 64);
  const y = Math.min(event.clientY + 12, window.innerHeight - 64);
  starTargetX = Math.max(0, x);
  starTargetY = Math.max(0, y);
  if (!cursorStarlight.classList.contains('visible')) {
    starX = starTargetX;
    starY = starTargetY;
  }
  cursorStarlight.classList.add('visible');
  createStarDust(event.clientX, event.clientY);
  clearTimeout(starStopTimer);
  if (!starFrame) starFrame = requestAnimationFrame(animateStarlight);
});

document.documentElement.addEventListener('mouseleave', () => {
  cursorStarlight.classList.remove('visible');
  clearTimeout(starStopTimer);
});

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

function activateTab(tabName, updateHistory = true) {
  const selected = panels.find(panel => panel.dataset.tab === tabName) || panels[0];
  panels.forEach(panel => panel.classList.toggle('active', panel === selected));
  links.forEach(link => link.classList.toggle('active', link.hash === `#${selected.dataset.tab}`));
  document.body.classList.toggle('inner-page', selected.dataset.tab !== 'home');
  document.body.dataset.page = selected.dataset.tab;
  if (updateHistory) history.pushState({ tab: selected.dataset.tab }, '', `#${selected.dataset.tab}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

links.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  activateTab(link.hash.slice(1));
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('a[href^="#"]').forEach(link => {
  if (link.closest('.site-nav')) return;
  link.addEventListener('click', event => {
    const tabName = link.hash.slice(1);
    if (!panels.some(panel => panel.dataset.tab === tabName)) return;
    event.preventDefault();
    activateTab(tabName);
  });
});

document.querySelectorAll('.character-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.character-card').forEach(item => item.classList.remove('selected'));
    card.classList.add('selected');
  });
});

window.addEventListener('popstate', () => activateTab(location.hash.slice(1) || 'home', false));
activateTab(location.hash.slice(1) || 'home', false);
