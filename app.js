/* ==========================================================================
   JavaScript Portfolio Logic & Background Interactive Canvas
   ========================================================================== */

function runInitializers() {
  const initializers = [
    ['initNavbar', initNavbar],
    ['initHeroGreeting', initHeroGreeting],
    ['initScrollReveal', initScrollReveal],
    ['initSketchGallery', initSketchGallery],
    ['initScrollAnimations', initScrollAnimations],
    ['initContactForm', initContactForm],
    ['initBackToTop', initBackToTop]
  ];

  initializers.forEach(([name, fn]) => {
    try {
      fn();
    } catch (err) {
      console.error(`Error in ${name}:`, err);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runInitializers);
} else {
  runInitializers();
}

/* ==========================================================================
   1. Header Scroll & Mobile Hamburger Menu
   ========================================================================== */
function initNavbar() {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!header || !menuToggle || !navMenu) return;

  // Add scrolled class to header for backdrop-filter transition
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  function closeMenu({ restoreFocus = false } = {}) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.classList.remove('active');
    navMenu.classList.remove('active');
    if (restoreFocus) {
      menuToggle.focus();
    }
  }

  // Mobile Menu Toggle
  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    menuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close Mobile Menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close Mobile Menu on Escape and return focus to toggle
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      closeMenu({ restoreFocus: true });
    }
  });
}

/* ==========================================================================
   2. Hero Greeting Rotation ("Hello" / "नमस्ते")
   ========================================================================== */
function initHeroGreeting() {
  const greetingEl = document.getElementById('hero-greeting');
  const wordEl = document.getElementById('hero-greeting-word');
  if (!greetingEl || !wordEl) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReduced && prefersReduced.matches) {
    wordEl.textContent = 'Hello';
    wordEl.setAttribute('lang', 'en');
    wordEl.classList.remove('greeting-devanagari');
    return;
  }

  const greetings = [
    { text: 'Hello', lang: 'en', devanagari: false },
    { text: 'नमस्ते', lang: 'hi', devanagari: true }
  ];

  let index = 0;
  let timerId = null;
  let switchTimeoutId = null;

  function swapGreeting() {
    if (document.hidden) return;
    index = (index + 1) % greetings.length;
    const next = greetings[index];

    wordEl.classList.add('is-switching');
    switchTimeoutId = setTimeout(() => {
      wordEl.textContent = next.text;
      wordEl.setAttribute('lang', next.lang);
      wordEl.classList.toggle('greeting-devanagari', next.devanagari);
      wordEl.classList.remove('is-switching');
    }, 200);
  }

  function startRotation() {
    if (timerId !== null || document.hidden || (prefersReduced && prefersReduced.matches)) return;
    timerId = setInterval(swapGreeting, 2400);
  }

  function stopRotation() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (switchTimeoutId !== null) {
      clearTimeout(switchTimeoutId);
      switchTimeoutId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopRotation();
    } else {
      startRotation();
    }
  });

  startRotation();
}

/* ==========================================================================
   3. Scroll-Lit About Intro Paragraph
   ========================================================================== */
function initScrollReveal() {
  const card = document.getElementById('about-intro-card');
  const para = document.getElementById('about-intro-text');
  if (!card || !para) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReduced && prefersReduced.matches) return;

  const rawText = para.textContent.replace(/\s+/g, ' ').trim();
  if (!rawText) return;

  const tokens = rawText.split(/(\s+)/);
  const wordSpans = [];
  const fragment = document.createDocumentFragment();

  tokens.forEach(token => {
    if (!token) return;
    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token));
    } else {
      const span = document.createElement('span');
      span.className = 'reveal-word';
      span.textContent = token;
      wordSpans.push(span);
      fragment.appendChild(span);
    }
  });

  // Highlight "working software" and "machine learning" in accent colour
  for (let i = 0; i < wordSpans.length - 1; i++) {
    const w1 = wordSpans[i].textContent.toLowerCase().replace(/[^a-z]/g, '');
    const w2 = wordSpans[i + 1].textContent.toLowerCase().replace(/[^a-z]/g, '');
    if ((w1 === 'working' && w2 === 'software') || (w1 === 'machine' && w2 === 'learning')) {
      wordSpans[i].classList.add('reveal-accent');
      wordSpans[i + 1].classList.add('reveal-accent');
    }
  }

  para.textContent = '';
  para.appendChild(fragment);

  let rafPending = false;
  let isVisible = false;

  function updateReveal() {
    rafPending = false;
    const rect = para.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const center = rect.top + rect.height / 2;
    const startY = vh * 0.92;
    const endY = vh * 0.4;
    const progress = Math.min(1, Math.max(0, (startY - center) / (startY - endY)));
    const litCount = Math.round(progress * wordSpans.length);

    for (let i = 0; i < wordSpans.length; i++) {
      wordSpans[i].classList.toggle('is-lit', i < litCount);
    }
  }

  function onScroll() {
    if (!isVisible || rafPending) return;
    rafPending = true;
    requestAnimationFrame(updateReveal);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          isVisible = true;
          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', onScroll, { passive: true });
          onScroll();
        } else {
          isVisible = false;
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onScroll);
        }
      });
    }, { rootMargin: '80px 0px 80px 0px' });

    observer.observe(card);
  } else {
    isVisible = true;
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  updateReveal();
}

/* ==========================================================================
   4. Sketch Gallery & Native <dialog> Lightbox
   ========================================================================== */
function initSketchGallery() {
  const strip = document.getElementById('sketch-strip');
  const prevBtn = document.getElementById('sketch-prev-btn');
  const nextBtn = document.getElementById('sketch-next-btn');
  const dialog = document.getElementById('sketch-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close-btn');
  const lbPrev = document.getElementById('lightbox-prev-btn');
  const lbNext = document.getElementById('lightbox-next-btn');

  if (!strip) return;

  const tiles = Array.from(strip.querySelectorAll('.sketch-tile'));
  if (!tiles.length) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let lastTrigger = null;

  function scrollStrip(direction) {
    const step = Math.max(240, Math.round(strip.clientWidth * 0.7));
    const behavior = prefersReduced && prefersReduced.matches ? 'auto' : 'smooth';
    if (typeof strip.scrollBy === 'function') {
      strip.scrollBy({ left: direction * step, behavior });
    } else {
      strip.scrollLeft += direction * step;
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => scrollStrip(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollStrip(1));

  strip.addEventListener('keydown', (e) => {
    if (e.target !== strip) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollStrip(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollStrip(1);
    }
  });

  if (!dialog || !lbImg || !lbCaption || !lbClose || typeof dialog.showModal !== 'function') return;

  function renderLightbox(idx) {
    activeIndex = (idx + tiles.length) % tiles.length;
    const tile = tiles[activeIndex];
    const img = tile.querySelector('img');
    if (!img) return;

    lbImg.src = img.getAttribute('src') || '';
    lbImg.alt = img.getAttribute('alt') || '';
    if (img.hasAttribute('width')) lbImg.setAttribute('width', img.getAttribute('width'));
    if (img.hasAttribute('height')) lbImg.setAttribute('height', img.getAttribute('height'));

    const caption = tile.dataset.caption || '';
    lbCaption.textContent = caption;
    lbCaption.hidden = !caption;
  }

  tiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => {
      lastTrigger = tile;
      renderLightbox(idx);
      if (!dialog.open) dialog.showModal();
      lbClose.focus();
    });
  });

  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(activeIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox(activeIndex + 1));
  lbClose.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderLightbox(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderLightbox(activeIndex + 1);
    }
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });
}

/* ==========================================================================
   5. Navigation Active Link Indicator on Scroll (Intersection Observer)
   ========================================================================== */
function initScrollAnimations() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  function setActiveLink(id) {
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${id}`) {
        link.classList.add('active');
      }
    });
  }

  const observerOptions = {
    root: null,
    rootMargin: '-25% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        if (id) setActiveLink(id);
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    observer.observe(section);
  });

  // Ensure Home stays active when scrolled to the very top
  window.addEventListener('scroll', () => {
    if (window.scrollY < 80) {
      setActiveLink('hero');
    }
  });
}

/* ==========================================================================
   3. Glassmorphic Form Submission with Netlify Forms Integration
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');

  if (!form || !formStatus || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Reset alert box
    formStatus.textContent = '';
    formStatus.style.display = 'none';
    formStatus.className = 'form-status';
    
    // Get form inputs
    const nameEl = document.getElementById('form-name');
    const emailEl = document.getElementById('form-email');
    const messageEl = document.getElementById('form-message');
    const honeypotEl = document.getElementById('form-honeypot');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const message = messageEl ? messageEl.value.trim() : '';
    const honeypot = honeypotEl ? honeypotEl.value : '';

    // Anti-spam honeypot check
    if (honeypot && honeypot.trim() !== '') {
      showStatus('Thank you! Your message has been sent successfully.', 'success');
      form.reset();
      return;
    }

    // Frontend validation
    if (!name || !email || !message) {
      showStatus('Please fill in all required fields.', 'error');
      return;
    }

    if (!validateEmail(email)) {
      showStatus('Please enter a valid email address.', 'error');
      return;
    }

    if (message.length < 5) {
      showStatus('Please enter a message with at least 5 characters.', 'error');
      return;
    }

    // Interactive button loading state
    const originalText = submitBtn.textContent.trim() || 'Send Message';
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    try {
      const encodedBody = new URLSearchParams({
        'form-name': 'contact',
        name,
        email,
        message,
        'bot-field': honeypot
      }).toString();

      const response = await fetch('/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: encodedBody
      });

      if (response.ok) {
        showStatus('Thank you! Your message has been sent successfully.', 'success');
        form.reset();
      } else {
        throw new Error(`Form submission failed with status ${response.status}`);
      }
    } catch (err) {
      console.error('Contact submit error:', err);
      showErrorWithMailto();
    } finally {
      submitBtn.textContent = originalText || 'Send Message';
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }
  });

  function showStatus(text, type) {
    formStatus.textContent = text;
    formStatus.className = `form-status ${type}`;
    formStatus.style.display = 'block';
  }

  function showErrorWithMailto() {
    formStatus.textContent = 'Sorry, your message could not be sent right now. Please try again or email directly at ';
    const link = document.createElement('a');
    link.href = 'mailto:ritugahlawat02@gmail.com';
    link.textContent = 'ritugahlawat02@gmail.com';
    link.style.color = 'inherit';
    link.style.textDecoration = 'underline';
    formStatus.appendChild(link);
    formStatus.appendChild(document.createTextNode('.'));
    formStatus.className = 'form-status error';
    formStatus.style.display = 'block';
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}

/* ==========================================================================
   4. Interactive Back-to-Top Footer Script
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top-btn');
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
