/* ============================================================
   SOLO LEVELING GYM SYSTEM — Core Application
   Navigation, Particles, Notifications, and Global Utilities
   ============================================================ */

(function () {
  'use strict';

  // ---- Particle Background ----
  function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 80;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Create particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;

        // Wrap around screen edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const alpha = p.opacity * (0.5 + 0.5 * Math.sin(p.pulse));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
        ctx.fill();
      }

      // Draw faint connection lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  // ---- System Notification ----
  let notifTimer = null;
  window.showSystemNotification = function (msg) {
    const el = document.getElementById('systemNotification');
    const textEl = document.getElementById('notificationText');
    if (!el || !textEl) return;

    textEl.textContent = msg;
    el.classList.remove('hidden');
    el.style.animation = 'notifIn 0.5s cubic-bezier(.16,1,.3,1) both';

    clearTimeout(notifTimer);
    notifTimer = setTimeout(() => {
      el.style.animation = 'notifOut 0.4s ease forwards';
      setTimeout(() => el.classList.add('hidden'), 400);
    }, 3000);
  };

  // ---- Level Up Overlay ----
  window.showLevelUp = function (detail) {
    const overlay = document.getElementById('levelUpOverlay');
    const detailEl = document.getElementById('levelUpDetail');
    if (!overlay || !detailEl) return;

    detailEl.textContent = detail;
    overlay.classList.remove('hidden');

    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 2500);
  };

  // ---- Modal System ----
  window.openModal = function (htmlContent) {
    const overlay = document.getElementById('modalOverlay');
    const content = document.getElementById('modalContent');
    if (!overlay || !content) return;
    content.innerHTML = htmlContent;
    overlay.classList.remove('hidden');
  };

  window.closeModal = function () {
    const overlay = document.getElementById('modalOverlay');
    if (overlay) overlay.classList.add('hidden');
  };

  // Close modal on overlay click
  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'modalOverlay') {
      window.closeModal();
    }
  });

  // ---- Page Navigation ----
  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');

    navItems.forEach((item) => {
      item.addEventListener('click', () => {
        const target = item.getAttribute('data-page');

        // Update active nav
        navItems.forEach((n) => n.classList.remove('active'));
        item.classList.add('active');

        // Update active page
        pages.forEach((p) => {
          p.classList.remove('active');
          if (p.id === `page-${target}`) {
            p.classList.add('active');
          }
        });

        // Close mobile sidebar
        document.getElementById('sidebar')?.classList.remove('open');
      });
    });

    // Expose navigation for other modules
    window.navigateToPage = function (pageId) {
      navItems.forEach((n) => {
        n.classList.remove('active');
        if (n.getAttribute('data-page') === pageId) n.classList.add('active');
      });
      pages.forEach((p) => {
        p.classList.remove('active');
        if (p.id === `page-${pageId}`) p.classList.add('active');
      });
    };
  }

  // ---- Mobile Toggle ----
  function initMobileToggle() {
    const toggleBtn = document.getElementById('mobileToggle');
    const sidebar = document.getElementById('sidebar');
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });
    }
  }

  // ---- Sidebar Status Updater ----
  window.updateSidebarStatus = function () {
    const state = window.hunterState;
    if (!state) return;
    const rankEl = document.getElementById('sidebarRank');
    const nameEl = document.getElementById('sidebarName');
    const levelEl = document.getElementById('sidebarLevel');

    if (rankEl) {
      rankEl.textContent = state.rank;
      rankEl.className = 'mini-rank rank-' + state.rank.toLowerCase();
    }
    if (nameEl) nameEl.textContent = state.name;
    if (levelEl) levelEl.textContent = `Lv. ${state.level}`;
  };

  // ---- Initialize ----
  document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavigation();
    initMobileToggle();
  });
})();
