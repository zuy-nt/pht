/**
 * Main JavaScript - Pham Hong Thai High School Website
 * Handles: mobile menu, sticky header, active nav, back-to-top, scroll reveal, counters
 */

(function() {
  'use strict';

  // ========================================
  // DOM Elements
  // ========================================
  const header = document.querySelector('.header');
  const navToggle = document.querySelector('.nav__toggle');
  const navList = document.querySelector('.nav__list');
  const navLinks = document.querySelectorAll('.nav__link');
  const backToTop = document.querySelector('.back-to-top');
  const revealElements = document.querySelectorAll('.reveal');
  const statNumbers = document.querySelectorAll('.stat__number, .hero__stat-number');
  const heroStats = document.querySelector('.hero__stats');

  // ========================================
  // Mobile Menu Toggle
  // ========================================
  function initMobileMenu() {
    if (!navToggle || !navList) return;

    navToggle.addEventListener('click', function() {
      const isOpen = navList.classList.toggle('nav__list--open');
      navToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
      if (!navToggle.contains(e.target) && !navList.contains(e.target)) {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navList.classList.contains('nav__list--open')) {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });
  }

  // ========================================
  // Sticky Header Shadow
  // ========================================
  function initStickyHeader() {
    if (!header) return;

    let lastScroll = 0;
    const threshold = 50;

    function handleScroll() {
      const currentScroll = window.scrollY;

      if (currentScroll > threshold) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
  }

  // ========================================
  // Active Navigation Link
  // ========================================
  function initActiveNav() {
    const currentPath = window.location.pathname;
    const currentFile = currentPath.split('/').pop() || 'index.html';

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;

      const linkFile = href.split('/').pop();

      // Handle home page (index.html or index.html)
      if ((currentFile === 'index.html' || currentFile === 'index.html' || currentFile === '') &&
          (linkFile === 'index.html' || linkFile === 'index.html' || linkFile === '')) {
        link.classList.add('nav__link--active');
      } else if (linkFile === currentFile) {
        link.classList.add('nav__link--active');
      }
    });
  }

  // ========================================
  // Back to Top Button
  // ========================================
  function initBackToTop() {
    if (!backToTop) return;

    const showThreshold = 300;

    function handleScroll() {
      if (window.scrollY > showThreshold) {
        backToTop.classList.add('back-to-top--show');
      } else {
        backToTop.classList.remove('back-to-top--show');
      }
    }

    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
  }

  // ========================================
  // Scroll Reveal Animation
  // ========================================
  function initScrollReveal() {
    if (!revealElements.length) return;

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--active');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));
  }

  // ========================================
  // Animated Number Counters
  // ========================================
  function initCounters() {
    if (!statNumbers.length) return;

    const counterObserver = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => counterObserver.observe(el));
  }

  function animateCounter(element) {
    const targetText = element.textContent.trim();
    const target = parseInt(targetText.replace(/\D/g, ''), 10);
    const suffix = targetText.replace(/[\d,]/g, '');
    const duration = 2000;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(function() {
      current += increment;
      if (current >= target) {
        element.textContent = formatNumber(target) + suffix;
        clearInterval(timer);
      } else {
        element.textContent = formatNumber(Math.floor(current)) + suffix;
      }
    }, stepTime);
  }

  function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // ========================================
  // Lazy Loading Images (Native + Fallback)
  // ========================================
  function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('loading' in HTMLImageElement.prototype) {
      // Native lazy loading supported
      lazyImages.forEach(img => {
        img.loading = 'lazy';
      });
    } else {
      // Fallback for older browsers
      const lazyObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
            }
            img.removeAttribute('data-src');
            lazyObserver.unobserve(img);
          }
        });
      }, { rootMargin: '100px' });

      lazyImages.forEach(img => {
        if (img.dataset.src) {
          lazyObserver.observe(img);
        }
      });
    }
  }

  // ========================================
  // Smooth Scroll for Anchor Links
  // ========================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const headerHeight = header ? header.offsetHeight : 0;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
          window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
      });
    });
  }

  // ========================================
  // Initialize All
  // ========================================
  function init() {
    initMobileMenu();
    initStickyHeader();
    initActiveNav();
    initBackToTop();
    initScrollReveal();
    initCounters();
    initLazyLoading();
    initSmoothScroll();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();