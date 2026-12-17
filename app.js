/* ==========================================================================
   JavaScript Portfolio Logic & Background Interactive Canvas
   ========================================================================== */

let initializersRun = false;

function runInitializers() {
  if (initializersRun) return;
  initializersRun = true;

  const initializers = [
    ['initThemeToggle', initThemeToggle],
    ['initNavbar', initNavbar],
    ['initHeroGreeting', initHeroGreeting],
    ['initScrollReveal', initScrollReveal],
    ['initFlipCard', initFlipCard],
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
   0. Dark / Light Theme Toggle with Lazy Web Audio Tick
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_STORAGE_KEY = 'portfolio-theme';
  const THEME_COLORS = {
    dark: '#0B0F19',
    light: '#F6F7FB'
  };

  let audioCtx = null;
  let switchTimer = null;

  function getCurrentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function syncThemeUI(theme) {
    const isLight = theme === 'light';
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', THEME_COLORS[theme]);
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute('aria-label', 'Light mode');
    }
  }

  function playTick(nextTheme) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        Promise.resolve(audioCtx.resume()).catch(() => {});
      }

      const now = audioCtx.currentTime || 0;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(nextTheme === 'light' ? 1500 : 900, now);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.032);
    } catch (err) {
      // Fail silently if Web Audio API is unavailable or throws
    }
  }

  syncThemeUI(getCurrentTheme());

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const nextTheme = getCurrentTheme() === 'light' ? 'dark' : 'light';
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      root.classList.add('theme-switching');
      if (switchTimer) {
        clearTimeout(switchTimer);
      }
      switchTimer = setTimeout(() => {
        root.classList.remove('theme-switching');
      }, 300);
    } else {
      root.classList.remove('theme-switching');
    }

    syncThemeUI(nextTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (err) {
      // Ignore storage errors if localStorage is blocked
    }

    playTick(nextTheme);
  });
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
   4. "Two Sides of Me" Flip Card
   ========================================================================== */
function initFlipCard() {
  const card = document.getElementById('bento-flip-card');
  const toggleBtn = document.getElementById('flip-card-switch');
  const frontFace = document.getElementById('flip-face-front');
  const backFace = document.getElementById('flip-face-back');
  const statusEl = document.getElementById('flip-status');
  const workLabel = document.getElementById('switch-label-work');
  const offLabel = document.getElementById('switch-label-off');

  if (!card || !toggleBtn || !frontFace || !backFace) return;

  card.classList.add('is-enhanced');

  function setFaceHidden(face, isHidden) {
    if (isHidden) {
      face.setAttribute('aria-hidden', 'true');
      face.setAttribute('inert', '');
      face.inert = true;
    } else {
      face.removeAttribute('aria-hidden');
      face.removeAttribute('inert');
      face.inert = false;
    }
  }

  function applyState(isFlipped, announce) {
    card.classList.toggle('is-flipped', isFlipped);
    toggleBtn.setAttribute('aria-checked', String(isFlipped));
    toggleBtn.setAttribute(
      'aria-label',
      isFlipped ? 'Show the at work side' : 'Show the off the clock side'
    );

    if (workLabel) workLabel.classList.toggle('is-active-label', !isFlipped);
    if (offLabel) offLabel.classList.toggle('is-active-label', isFlipped);

    setFaceHidden(frontFace, isFlipped);
    setFaceHidden(backFace, !isFlipped);

    if (announce && statusEl) {
      const activeText = (isFlipped ? backFace : frontFace).textContent.replace(/\s+/g, ' ').trim();
      statusEl.textContent = activeText;
    }
  }

  applyState(false, false);

  toggleBtn.addEventListener('click', () => {
    const currentlyFlipped = toggleBtn.getAttribute('aria-checked') === 'true';
    applyState(!currentlyFlipped, true);
  });
}

/* ==========================================================================
   5. Sketch Pinboard & Native <dialog> Lightbox
   ========================================================================== */
function initSketchGallery() {
  const pinboard = document.getElementById('pinboard');
  const extraTemplate = document.getElementById('sketch-extra-data');
  const viewAllBtn = document.getElementById('sketch-view-all-btn');
  const dialog = document.getElementById('sketch-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close-btn');
  const lbPrev = document.getElementById('lightbox-prev-btn');
  const lbNext = document.getElementById('lightbox-next-btn');

  if (!pinboard || !dialog || !lbImg || !lbCaption || !lbClose || typeof dialog.showModal !== 'function') {
    return;
  }

  const visibleTiles = Array.from(pinboard.querySelectorAll('.pin-tile[data-sketch-index]'));
  const extraNodes = extraTemplate
    ? Array.from(extraTemplate.content.cloneNode(true).querySelectorAll('[data-sketch-index]'))
    : [];

  const allItems = [...visibleTiles, ...extraNodes]
    .map(el => {
      const img = el.querySelector('img');
      return {
        index: Number(el.dataset.sketchIndex),
        src: img ? img.getAttribute('src') || '' : '',
        alt: img ? img.getAttribute('alt') || '' : '',
        width: img ? img.getAttribute('width') : null,
        height: img ? img.getAttribute('height') : null,
        caption: el.dataset.caption || ''
      };
    })
    .sort((a, b) => a.index - b.index);

  if (!allItems.length) return;

  let activeIndex = 0;
  let lastTrigger = null;

  function renderLightbox(idx) {
    activeIndex = (idx + allItems.length) % allItems.length;
    const item = allItems[activeIndex];

    lbImg.src = item.src;
    lbImg.alt = item.alt;
    if (item.width) lbImg.setAttribute('width', item.width);
    if (item.height) lbImg.setAttribute('height', item.height);

    lbCaption.textContent = item.caption;
    lbCaption.hidden = !item.caption;
  }

  function openLightbox(idx, triggerEl) {
    lastTrigger = triggerEl || null;
    renderLightbox(idx);
    if (!dialog.open) dialog.showModal();
    lbClose.focus();
  }

  visibleTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      openLightbox(Number(tile.dataset.sketchIndex) || 0, tile);
    });
  });

  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
      openLightbox(0, viewAllBtn);
    });
  }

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
   6. Navigation Active Link Indicator on Scroll (Intersection Observer)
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
function fallbackCopyText(text) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand ? document.execCommand('copy') : false;
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch (err) {
    return false;
  }
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  const emailAddress = 'ritugahlawat02@gmail.com';
  let copyResetTimer = null;

  if (copyBtn) {
    const defaultCopyLabel = copyBtn.textContent.trim() || 'Copy';
    copyBtn.addEventListener('click', async () => {
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(emailAddress);
          copied = true;
        } catch (err) {
          copied = false;
        }
      }

      if (!copied) {
        copied = fallbackCopyText(emailAddress);
      }

      if (copied) {
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        if (copyStatus) {
          copyStatus.textContent = 'Email address copied to clipboard.';
        }
        if (copyResetTimer) {
          clearTimeout(copyResetTimer);
        }
        copyResetTimer = setTimeout(() => {
          copyBtn.textContent = defaultCopyLabel;
          copyBtn.classList.remove('is-copied');
          if (copyStatus) {
            copyStatus.textContent = '';
          }
        }, 2000);
      } else if (copyStatus) {
        copyStatus.textContent = 'Could not copy email address automatically. Use ritugahlawat02@gmail.com.';
      }
    });
  }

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
    const subjectEl = document.getElementById('form-subject');
    const messageEl = document.getElementById('form-message');
    const honeypotEl = document.getElementById('form-honeypot');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const subject = subjectEl && subjectEl.value.trim() ? subjectEl.value.trim() : 'Portfolio message';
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
        subject,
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
