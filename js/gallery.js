/**
 * Gallery Lightbox - Pham Hong Thai High School Website
 * Handles: lightbox with keyboard/swipe support, category filter
 */

(function() {
  'use strict';

  // ========================================
  // Lightbox State
  // ========================================
  const state = {
    isOpen: false,
    currentIndex: 0,
    items: [],
    galleryContainer: null
  };

  // ========================================
  // DOM Elements
  // ========================================
  let lightbox = null;
  let lightboxImg = null;
  let lightboxCaption = null;
  let lightboxCounter = null;
  let lightboxClose = null;
  let lightboxPrev = null;
  let lightboxNext = null;

  // ========================================
  // Initialize Lightbox
  // ========================================
  function initLightbox() {
    // Create lightbox HTML if not exists
    if (!document.querySelector('.lightbox')) {
      createLightboxHTML();
    }

    lightbox = document.querySelector('.lightbox');
    lightboxImg = lightbox.querySelector('.lightbox__img');
    lightboxCaption = lightbox.querySelector('.lightbox__caption');
    lightboxCounter = lightbox.querySelector('.lightbox__counter');
    lightboxClose = lightbox.querySelector('.lightbox__close');
    lightboxPrev = lightbox.querySelector('.lightbox__prev');
    lightboxNext = lightbox.querySelector('.lightbox__next');

    // Bind gallery items
    bindGalleryItems();

    // Event listeners
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', showPrev);
    lightboxNext.addEventListener('click', showNext);
    lightbox.addEventListener('click', handleBackdropClick);

    // Keyboard navigation
    document.addEventListener('keydown', handleKeydown);

    // Touch/swipe support
    initTouchSwipe();
  }

  function createLightboxHTML() {
    const html = `
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Image gallery">
        <button class="lightbox__close" aria-label="Close lightbox">&times;</button>
        <button class="lightbox__prev" aria-label="Previous image">&#8249;</button>
        <button class="lightbox__next" aria-label="Next image">&#8250;</button>
        <div class="lightbox__content">
          <img class="lightbox__img" src="" alt="">
          <div class="lightbox__caption"></div>
        </div>
        <div class="lightbox__counter"></div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
  }

  // ========================================
  // Bind Gallery Items
  // ========================================
  function bindGalleryItems() {
    const galleryItems = document.querySelectorAll('.gallery__item');

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index, galleryItems));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(index, galleryItems);
        }
      });
      // Make focusable for accessibility
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', 'View image in lightbox');
    });
  }

  // ========================================
  // Open Lightbox
  // ========================================
  function openLightbox(index, items) {
    state.isOpen = true;
    state.currentIndex = index;
    state.items = Array.from(items);
    state.galleryContainer = items[0].closest('.gallery');

    updateLightboxContent();
    lightbox.classList.add('lightbox--open');
    document.body.style.overflow = 'hidden';

    // Focus management
    lightboxClose.focus();

    // Announce to screen readers
    announceImageChange();
  }

  // ========================================
  // Close Lightbox
  // ========================================
  function closeLightbox() {
    state.isOpen = false;
    lightbox.classList.remove('lightbox--open');
    document.body.style.overflow = '';

    // Return focus to the gallery item that opened the lightbox
    if (state.items[state.currentIndex]) {
      state.items[state.currentIndex].focus();
    }
  }

  // ========================================
  // Navigation
  // ========================================
  function showPrev() {
    if (!state.isOpen || state.items.length <= 1) return;
    state.currentIndex = (state.currentIndex - 1 + state.items.length) % state.items.length;
    updateLightboxContent();
    announceImageChange();
  }

  function showNext() {
    if (!state.isOpen || state.items.length <= 1) return;
    state.currentIndex = (state.currentIndex + 1) % state.items.length;
    updateLightboxContent();
    announceImageChange();
  }

  function updateLightboxContent() {
    const item = state.items[state.currentIndex];
    const img = item.querySelector('.gallery__img');
    const caption = item.querySelector('.gallery__caption');

    if (img) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
    }

    if (caption) {
      lightboxCaption.textContent = caption.textContent.trim();
    } else {
      lightboxCaption.textContent = '';
    }

    lightboxCounter.textContent = `${state.currentIndex + 1} / ${state.items.length}`;

    // Update prev/next button visibility for single item
    if (state.items.length <= 1) {
      lightboxPrev.style.display = 'none';
      lightboxNext.style.display = 'none';
    } else {
      lightboxPrev.style.display = 'flex';
      lightboxNext.style.display = 'flex';
    }
  }

  // ========================================
  // Event Handlers
  // ========================================
  function handleBackdropClick(e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  }

  function handleKeydown(e) {
    if (!state.isOpen) return;

    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        showPrev();
        break;
      case 'ArrowRight':
        showNext();
        break;
      case 'Tab':
        // Trap focus within lightbox
        trapFocus(e);
        break;
    }
  }

  function trapFocus(e) {
    const focusableElements = lightbox.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement.focus();
    }
  }

  // ========================================
  // Touch/Swipe Support
  // ========================================
  function initTouchSwipe() {
    let touchStartX = 0;
    let touchEndX = 0;
    const minSwipeDistance = 50;

    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const distance = touchStartX - touchEndX;
      if (Math.abs(distance) > minSwipeDistance) {
        if (distance > 0) {
          showNext(); // Swipe left -> next
        } else {
          showPrev(); // Swipe right -> previous
        }
      }
    }
  }

  // ========================================
  // Accessibility
  // ========================================
  function announceImageChange() {
    const item = state.items[state.currentIndex];
    const caption = item.querySelector('.gallery__caption');
    const text = caption ? caption.textContent.trim() : `Image ${state.currentIndex + 1} of ${state.items.length}`;

    // Create or update live region
    let liveRegion = document.getElementById('lightbox-announcer');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'lightbox-announcer';
      liveRegion.setAttribute('role', 'status');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.style.position = 'absolute';
      liveRegion.style.width = '1px';
      liveRegion.style.height = '1px';
      liveRegion.style.padding = '0';
      liveRegion.style.margin = '-1px';
      liveRegion.style.overflow = 'hidden';
      liveRegion.style.clip = 'rect(0, 0, 0, 0)';
      liveRegion.style.whiteSpace = 'nowrap';
      liveRegion.style.border = '0';
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = text;
  }

  // ========================================
  // Category Filter (Optional)
  // ========================================
  function initCategoryFilter() {
    const filterButtons = document.querySelectorAll('.gallery-filter__btn');
    const galleryItems = document.querySelectorAll('.gallery__item');

    if (!filterButtons.length) return;

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.category;

        // Update active button
        filterButtons.forEach(b => b.classList.remove('gallery-filter__btn--active'));
        btn.classList.add('gallery-filter__btn--active');

        // Filter items
        galleryItems.forEach(item => {
          const itemCategory = item.dataset.category;
          if (category === 'all' || itemCategory === category) {
            item.style.display = 'block';
            item.hidden = false;
          } else {
            item.style.display = 'none';
            item.hidden = true;
          }
        });

        // Re-bind gallery items (only visible ones)
        bindGalleryItems();
      });
    });
  }

  // ========================================
  // Initialize
  // ========================================
  function init() {
    initLightbox();
    initCategoryFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-bind when new gallery items are added dynamically
  document.addEventListener('gallery:updated', bindGalleryItems);

  // Handle article lightbox from detail pages
  document.addEventListener('article:lightbox-open', function(e) {
    const { startIndex, items } = e.detail;
    // Convert article image wrappers to gallery-like items for lightbox
    const lightboxItems = items.map(wrapper => {
      const img = wrapper.querySelector('.article__image');
      const caption = wrapper.querySelector('.article__image-index');
      return {
        element: wrapper,
        img: img,
        caption: caption ? caption.textContent.trim() : ''
      };
    });
    openArticleLightbox(startIndex, lightboxItems);
  });

  function openArticleLightbox(index, items) {
    state.isOpen = true;
    state.currentIndex = index;
    state.items = items;
    state.galleryContainer = null;

    updateArticleLightboxContent();
    lightbox.classList.add('lightbox--open');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
    announceImageChange();
  }

  function updateArticleLightboxContent() {
    const item = state.items[state.currentIndex];
    if (item.img) {
      lightboxImg.src = item.img.src;
      lightboxImg.alt = item.img.alt || '';
    }
    lightboxCaption.textContent = item.caption || '';
    lightboxCounter.textContent = `${state.currentIndex + 1} / ${state.items.length}`;

    if (state.items.length <= 1) {
      lightboxPrev.style.display = 'none';
      lightboxNext.style.display = 'none';
    } else {
      lightboxPrev.style.display = 'flex';
      lightboxNext.style.display = 'flex';
    }
  }

})();