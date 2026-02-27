/* ===================================================
   RITHVIK KOTHA PORTFOLIO — script.js
   Features:
   - Loading screen removal
   - Navbar scroll behaviour + active link tracking
   - Mobile hamburger menu (with dynamic aria-label)
   - Typing effect for hero tagline (accessible aria-live)
   - Per-field contact form validation + simulated submit
   - Footer year
   - Project card tilt effect (respects prefers-reduced-motion)
=================================================== */

'use strict';

/* --------------- DOM REFERENCES --------------- */
const loader = document.getElementById('loader');
const navbar = document.getElementById('navbar');
const navLinks = document.getElementById('navLinks');
const hamburger = document.getElementById('hamburger');

const typedText = document.getElementById('typedText');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');
const currentYear = document.getElementById('currentYear');

/* --------------- CONSTANTS --------------- */
const SCROLL_SHRINK_THRESHOLD = 60;
const TYPED_STRINGS = [
  'scalable data pipelines.',
  'intelligent ML models.',
  'cloud-native analytics.',
  'lakehouse architectures.',
  'real-time data streams.',
];

/* ===================== LOADING SCREEN ===================== */
window.addEventListener('load', () => {
  document.body.classList.add('loading');
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.classList.remove('loading');
    // Trigger AOS after load
    if (typeof AOS !== 'undefined') {
      AOS.refresh();
    }
  }, 800);
});

/* ===================== AOS INIT ===================== */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    });
  }
  initCurrentYear();

  initTypingEffect();
  initNavbar();
  initHamburger();
  initContactForm();
});

/* ===================== YEAR ===================== */
function initCurrentYear() {
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }
}



/* ===================== NAVBAR SCROLL BEHAVIOR ===================== */
let lastScrollY = 0;
let rafId = null;

function initNavbar() {
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  // Highlight active nav link on scroll
  window.addEventListener('scroll', highlightActiveSection, { passive: true });
}

function handleNavbarScroll() {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    const scrollY = window.scrollY;

    // Add scrolled class for shadow when user scrolls
    if (scrollY > SCROLL_SHRINK_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    // Navbar always stays visible — never hidden on scroll

    lastScrollY = scrollY;
    rafId = null;
  });
}

/* ===================== ACTIVE NAV LINK ===================== */
function highlightActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link[data-section]');
  const scrollMid = window.scrollY + window.innerHeight / 3;

  sections.forEach((section) => {
    if (
      scrollMid >= section.offsetTop &&
      scrollMid < section.offsetTop + section.offsetHeight
    ) {
      navLinkEls.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === section.id);
      });
    }
  });
}

/* ===================== HAMBURGER (mobile menu) ===================== */
function initHamburger() {
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    // Update label so screen readers announce the current action
    hamburger.setAttribute('aria-label', isOpen ? 'Close mobile menu' : 'Open mobile menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when a nav link is clicked
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMobileMenu();
    }
  });
}

function closeMobileMenu() {
  if (!navLinks || !hamburger) return;
  navLinks.classList.remove('open');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-label', 'Open mobile menu');
  document.body.style.overflow = '';
}

/* ===================== TYPING EFFECT ===================== */
function initTypingEffect() {
  if (!typedText) return;

  let stringIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let isPausing = false;

  const TYPE_SPEED = 65;
  const DELETE_SPEED = 35;
  const PAUSE_AFTER = 1800;
  const PAUSE_BEFORE = 400;

  // aria-live is 'off' by default (set in HTML) so rapid char changes are silent.
  // We switch to 'polite' only when a full phrase is complete so screen readers
  // announce it exactly once, then switch back to 'off' before deleting.
  function announceFullPhrase(phrase) {
    typedText.setAttribute('aria-live', 'polite');
    typedText.setAttribute('aria-label', phrase);
    // Reset back to silent after 300 ms (enough for the announcement to queue)
    setTimeout(() => {
      typedText.setAttribute('aria-live', 'off');
      typedText.removeAttribute('aria-label');
    }, 300);
  }

  function type() {
    const currentString = TYPED_STRINGS[stringIndex];

    if (isPausing) return;

    if (!isDeleting) {
      // Typing forward
      typedText.textContent = currentString.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentString.length) {
        // Full phrase complete — announce to screen readers once
        announceFullPhrase(currentString);
        isPausing = true;
        setTimeout(() => {
          isPausing = false;
          isDeleting = true;
          setTimeout(type, DELETE_SPEED);
        }, PAUSE_AFTER);
        return;
      }
    } else {
      // Deleting
      typedText.textContent = currentString.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        stringIndex = (stringIndex + 1) % TYPED_STRINGS.length;
        isPausing = true;
        setTimeout(() => {
          isPausing = false;
          setTimeout(type, TYPE_SPEED);
        }, PAUSE_BEFORE);
        return;
      }
    }

    setTimeout(type, isDeleting ? DELETE_SPEED : TYPE_SPEED);
  }

  // Delay start slightly for a more polished feel
  setTimeout(type, 1400);
}

/* ===================== CONTACT FORM ===================== */
function initContactForm() {
  if (!contactForm) return;

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const messageInput = document.getElementById('contactMessage');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');

  // Clear a field's error when the user starts correcting it
  [nameInput, emailInput, messageInput].forEach((input) => {
    input.addEventListener('input', () => clearError(input));
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    // Per-field validation with descriptive messages
    let hasErrors = false;

    if (!name) {
      showError(nameInput, nameError, 'Please enter your name.');
      hasErrors = true;
    }

    if (!email) {
      showError(emailInput, emailError, 'Please enter your email address.');
      hasErrors = true;
    } else if (!isValidEmail(email)) {
      showError(emailInput, emailError, 'Please enter a valid email address.');
      hasErrors = true;
    }

    if (!message) {
      showError(messageInput, messageError, 'Please enter a message.');
      hasErrors = true;
    }

    if (hasErrors) {
      // Move focus to the first invalid field
      contactForm.querySelector('.form-input[aria-invalid="true"]')?.focus();
      return;
    }

    // Simulate sending (no backend)
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Sending…';

    await simulateSend(1200);

    // Show success message
    formSuccess.hidden = false;
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Reset form
    contactForm.reset();
    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Send Message';
    submitBtn.disabled = false;

    // Hide success after 5 seconds
    setTimeout(() => {
      formSuccess.hidden = true;
    }, 5000);
  });
}

/** Display an error message for a field */
function showError(input, errorEl, message) {
  errorEl.textContent = message;
  input.setAttribute('aria-invalid', 'true');
}

/** Clear an existing error when the user starts correcting the field */
function clearError(input) {
  const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
  if (errorEl) errorEl.textContent = '';
  input.removeAttribute('aria-invalid');
}

function simulateSend(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ===================== SMOOTH SCROLL FOR ANCHOR LINKS ===================== */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navHeight = navbar ? navbar.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ===================== OPTIONAL: PROJECT CARD TILT EFFECT ===================== */
document.querySelectorAll('.project-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    // Skip on reduced-motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = ((y - cy) / cy) * -4;
    const rotateY = ((x - cx) / cx) * 4;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
  });
});
