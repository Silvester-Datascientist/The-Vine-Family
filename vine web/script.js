// ===== SHARED JS FOR ALL PAGES =====

document.addEventListener('DOMContentLoaded', function() {

  // ===== NAVBAR SCROLL =====
  const navbar = document.querySelector('.navbar');
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  if (navbar) {
    window.addEventListener('scroll', () => {
      const s = window.scrollY;
      if (s > 80) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');

      if (progress) {
        const dh = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = Math.min((s / dh) * 100, 100) + '%';
      }

      if (backToTop) backToTop.classList.toggle('visible', s > 500);

      // active nav link
      const links = document.querySelectorAll('.nav-link');
      const sections = document.querySelectorAll('section[id]');
      let current = '';
      sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        const btm = top + sec.offsetHeight;
        if (s >= top && s < btm) current = sec.getAttribute('id');
      });
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
    });
  }

  // ===== HAMBURGER =====
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navOverlay = document.getElementById('navOverlay');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('open');
      if (navOverlay) navOverlay.classList.toggle('open');
    });
    if (navOverlay) {
      navOverlay.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('open');
        navOverlay.classList.remove('open');
      });
    }
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('open');
        if (navOverlay) navOverlay.classList.remove('open');
      });
    });
  }

  // ===== BACK TO TOP =====
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ===== LIGHTBOX =====
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox) {
    document.querySelectorAll('.gallery-item img').forEach(img => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
      });
    }
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // ===== CONTACT FORM =====
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = this.querySelector('button');
      const orig = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check-circle"></i> Message Sent! ✨';
        btn.style.background = 'linear-gradient(135deg,#C084FC,#7C3AED)';
        this.reset();
        setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn.style.background = ''; }, 3000);
      }, 1500);
    });
  }

  // ===== PARTICLES =====
  function createParticles() {
    const colors = ['#C084FC', '#A855F7', '#7C3AED', '#34D399', '#fff'];
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const s = Math.random() * 5 + 2;
      p.style.width = s + 'px'; p.style.height = s + 'px';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (Math.random() * 20 + 15) + 's';
      p.style.animationDelay = (Math.random() * 20) + 's';
      document.body.appendChild(p);
    }
  }
  createParticles();

  // ===== FLOATING LEAVES =====
  function createLeaves() {
    const leaves = ['🍃', '🌿', '☘️'];
    for (let i = 0; i < 5; i++) {
      const l = document.createElement('div');
      l.className = 'leaf-float';
      l.textContent = leaves[Math.floor(Math.random() * leaves.length)];
      l.style.left = Math.random() * 100 + '%';
      l.style.fontSize = (Math.random() * 1 + 1) + 'rem';
      l.style.animationDuration = (Math.random() * 25 + 20) + 's';
      l.style.animationDelay = (Math.random() * 30) + 's';
      document.body.appendChild(l);
    }
  }
  createLeaves();

  console.log('%c🌿 The Vine Family', 'font-size:24px;font-weight:bold;color:#C084FC;');
  console.log('%cRooted in Christ. Growing Together. Bearing Fruit.', 'font-size:14px;color:#FBBF24;');
  console.log('%c+254 116 773 009 | silvesteropondo6@gmail.com', 'font-size:10px;color:#9ca3af;');
});
