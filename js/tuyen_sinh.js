/**
 * Tuyển sinh (Admissions) JavaScript
 * Handles: copy link to clipboard, toast notifications, share buttons
 */

(function() {
  'use strict';

  // ========================================
  // Toast Notification System
  // ========================================
  function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    const iconSvg = type === 'success'
      ? '<svg class="toast__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>'
      : '<svg class="toast__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';

    toast.innerHTML = `${iconSvg}<span class="toast__message">${message}</span>`;
    document.body.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('toast--show');
    });

    // Auto remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('toast--show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // ========================================
  // Copy Link to Clipboard
  // ========================================
  function initCopyLink() {
    const copyButtons = document.querySelectorAll('[data-copy-link]');

    copyButtons.forEach(btn => {
      btn.addEventListener('click', async function(e) {
        e.preventDefault();

        const url = this.dataset.copyLink || window.location.href;

        try {
          await navigator.clipboard.writeText(url);
          showToast('Đã sao chép liên kết!');

          // Visual feedback
          const originalHtml = this.innerHTML;
          this.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
          this.style.background = '#28a745';

          setTimeout(() => {
            this.innerHTML = originalHtml;
            this.style.background = '';
          }, 1500);
        } catch (err) {
          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = url;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          showToast('Đã sao chép liên kết!');
        }
      });
    });
  }

  // ========================================
  // Share Buttons
  // ========================================
  function initShareButtons() {
    // Facebook share
    const fbButtons = document.querySelectorAll('[data-share-facebook]');
    fbButtons.forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const url = this.dataset.shareFacebook || window.location.href;
        const title = encodeURIComponent(document.title);
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${title}`;
        window.open(fbUrl, '_blank', 'width=600,height=400');
      });
    });

    // Copy link buttons (already handled by initCopyLink)
    initCopyLink();
  }

  // ========================================
  // Lightbox Integration for Article Images
  // ========================================
  function initArticleLightbox() {
    const articleImages = document.querySelectorAll('.article__image-wrapper');

    articleImages.forEach((wrapper, index) => {
      const img = wrapper.querySelector('.article__image');
      if (!img) return;

      // Make wrapper focusable for keyboard
      wrapper.setAttribute('tabindex', '0');
      wrapper.setAttribute('role', 'button');
      wrapper.setAttribute('aria-label', `Mở ảnh ${index + 1} trong lightbox`);

      wrapper.addEventListener('click', () => openArticleLightbox(index, articleImages));
      wrapper.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openArticleLightbox(index, articleImages);
        }
      });
    });
  }

  function openArticleLightbox(startIndex, items) {
    // Dispatch custom event for gallery.js to handle
    const event = new CustomEvent('article:lightbox-open', {
      detail: { startIndex, items: Array.from(items) }
    });
    document.dispatchEvent(event);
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
          const header = document.querySelector('.header');
          const headerHeight = header ? header.offsetHeight : 0;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
          window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
      });
    });
  }

  // ========================================
  // Initialize
  // ========================================
  function init() {
    initShareButtons();
    initArticleLightbox();
    initSmoothScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export for global access
  window.TuyenSinh = {
    showToast,
    initCopyLink,
    initShareButtons
  };

})();