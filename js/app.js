/* ═══════════════════════════════════════════
   ALBATROSS ARCHITECTURE — MAIN APPLICATION
   Lokesh Singh | +91 7300564949
   ══════════════════════════════════════════ */

'use strict';

// ─── State ─────────────────────────────────
let currentPage = 'home';
let currentFilter = 'all';
let heroSlideIndex = 0;
let heroInterval;

// ─── Init ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initHeroSlider();
  initBeforeAfterSlider('ba-handle', 'ba-after-clip', 'home-ba-slider');
  initBeforeAfterSlider('portfolio-ba-handle', 'portfolio-ba-clip', 'portfolio-ba-slider');
  initPortfolioFilters();
  initContactForm();
  initRevealObserver();
  renderPortfolio();
});

// ─── Navigation ─────────────────────────────
function navigate(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target
  const target = document.getElementById(`page-${page}`);
  if (target) {
    target.classList.add('active');
  }

  // Update nav links
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Close mobile nav
  closeMobileNav();

  currentPage = page;

  // Re-init before/after if portfolio
  if (page === 'portfolio') {
    setTimeout(() => {
      initBeforeAfterSlider('portfolio-ba-handle', 'portfolio-ba-clip', 'portfolio-ba-slider');
    }, 100);
  }

  // Re-trigger reveals on new page
  setTimeout(checkReveals, 100);
}

// ─── Mobile Nav ─────────────────────────────
function toggleMobileNav() {
  const links = document.getElementById('nav-links');
  const toggle = document.getElementById('nav-toggle');
  links.classList.toggle('open');
  toggle.classList.toggle('open');
}

function closeMobileNav() {
  document.getElementById('nav-links').classList.remove('open');
  document.getElementById('nav-toggle').classList.remove('open');
}

// ─── Navbar Scroll ──────────────────────────
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ─── Hero Slider ────────────────────────────
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide-bg');
  if (!slides.length) return;

  function advance() {
    slides[heroSlideIndex].classList.remove('active');
    heroSlideIndex = (heroSlideIndex + 1) % slides.length;
    slides[heroSlideIndex].classList.add('active');
  }

  heroInterval = setInterval(advance, 5500);
}

// ─── Before / After Slider ──────────────────
function initBeforeAfterSlider(handleId, clipId, wrapperId) {
  const wrapper = document.getElementById(wrapperId);
  const clip    = document.getElementById(clipId);
  const handle  = document.getElementById(handleId);

  if (!wrapper || !clip || !handle) return;

  let dragging = false;

  const setPosition = (clientX) => {
    const rect = wrapper.getBoundingClientRect();
    let x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    const pct = (x / rect.width) * 100;
    clip.style.width   = pct + '%';
    handle.style.left  = pct + '%';
  };

  // Mouse
  handle.addEventListener('mousedown', () => { dragging = true; });
  window.addEventListener('mouseup',   () => { dragging = false; });
  window.addEventListener('mousemove', (e) => { if (dragging) setPosition(e.clientX); });

  // Touch
  handle.addEventListener('touchstart', (e) => { dragging = true; e.preventDefault(); }, { passive: false });
  window.addEventListener('touchend',   () => { dragging = false; });
  window.addEventListener('touchmove',  (e) => {
    if (dragging && e.touches[0]) setPosition(e.touches[0].clientX);
  }, { passive: true });

  // Keyboard accessibility
  handle.setAttribute('tabindex', '0');
  handle.addEventListener('keydown', (e) => {
    const rect = wrapper.getBoundingClientRect();
    const cur  = parseFloat(clip.style.width) || 50;
    if (e.key === 'ArrowLeft') {
      clip.style.width = Math.max(5, cur - 2) + '%';
      handle.style.left = clip.style.width;
    } else if (e.key === 'ArrowRight') {
      clip.style.width = Math.min(95, cur + 2) + '%';
      handle.style.left = clip.style.width;
    }
  });
}

// ─── Portfolio Filters & Render ─────────────
function initPortfolioFilters() {
  const container = document.getElementById('portfolio-filters');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderPortfolio();
  });
}

function renderPortfolio() {
  const grid = document.getElementById('portfolio-masonry');
  if (!grid) return;

  const filtered = currentFilter === 'all'
    ? PORTFOLIO_PROJECTS
    : PORTFOLIO_PROJECTS.filter(p => p.category === currentFilter);

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem 0;color:var(--clr-muted);">No projects found in this category.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="portfolio-card" onclick="openModal('${p.id}')" data-category="${p.category}">
      <img src="${p.image}" alt="${p.title}" loading="lazy" />
      <div class="portfolio-card-info">
        <div class="portfolio-card-cat">${getCategoryLabel(p.category)} &bull; ${p.year}</div>
        <div class="portfolio-card-name">${p.title}</div>
        <div style="font-size:.75rem;color:var(--clr-muted);margin-top:.3rem;">📍 ${p.location}</div>
        <div style="margin-top:.75rem;font-size:.75rem;color:var(--clr-gold);font-weight:600;letter-spacing:.08em;text-transform:uppercase;">View Case Study →</div>
      </div>
    </div>
  `).join('');
}

function getCategoryLabel(cat) {
  const map = {
    residential: 'Residential',
    hospitality: 'Hospitality',
    commercial: 'Commercial',
    '3d-renders': '3D Render'
  };
  return map[cat] || cat;
}

// ─── Project Modal ───────────────────────────
function openModal(projectId) {
  const project = PORTFOLIO_PROJECTS.find(p => p.id === projectId);
  if (!project) return;

  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <button class="modal-close" onclick="closeModal()">✕</button>
    <div style="margin-bottom:1.25rem;">
      <div class="tag" style="margin-bottom:1rem;">${getCategoryLabel(project.category)}</div>
      <h2 style="font-family:var(--ff-serif);font-size:clamp(1.5rem,3vw,2.2rem);font-weight:400;margin-bottom:.4rem;">${project.title}</h2>
      <p style="color:var(--clr-gold);font-size:.85rem;">📍 ${project.location} &bull; Completed ${project.year}</p>
    </div>

    <div class="modal-img">
      <img src="${project.image}" alt="${project.title}" />
    </div>

    <div class="modal-meta-grid" style="margin-bottom:1.5rem;">
      <div class="modal-meta-item">
        <div class="modal-meta-label">Area</div>
        <div class="modal-meta-val">${project.sqft}</div>
      </div>
      <div class="modal-meta-item">
        <div class="modal-meta-label">Duration</div>
        <div class="modal-meta-val">${project.duration}</div>
      </div>
      <div class="modal-meta-item">
        <div class="modal-meta-label">Services</div>
        <div class="modal-meta-val" style="font-size:.78rem;font-weight:400;color:var(--clr-muted);">${project.services}</div>
      </div>
    </div>

    <div>
      <h3 style="font-family:var(--ff-serif);font-size:1.15rem;margin-bottom:.65rem;font-weight:400;">Project Overview</h3>
      <p style="color:var(--clr-muted);font-size:.88rem;line-height:1.8;">${project.description}</p>
    </div>

    <div style="margin-top:2rem;padding-top:1.5rem;border-top:1px solid var(--clr-border);display:flex;gap:1rem;flex-wrap:wrap;">
      <button class="btn btn-primary" onclick="closeModal();navigate('contact');">Start a Similar Project</button>
      <a href="tel:+917300564949" class="btn btn-outline">📞 +91 7300564949</a>
    </div>
  `;

  document.getElementById('project-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('project-modal').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('project-modal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('project-modal')) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ─── Contact Form ────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  const btn = document.getElementById('contact-submit-btn');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      form.style.display = 'none';
      success.style.display = 'block';
    }, 1400);
  });
}

// ─── Scroll Reveal ───────────────────────────
function initRevealObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function checkReveals() {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add('visible');
    }
  });
  window.addEventListener('scroll', checkReveals, { passive: true, once: false });
}
