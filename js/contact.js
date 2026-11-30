/**
 * Contact Form Validation - Pham Hong Thai High School Website
 * Handles: client-side validation, form submission simulation
 */

(function() {
  'use strict';

  // ========================================
  // DOM Elements
  // ========================================
  const form = document.querySelector('.contact__form form');
  const submitBtn = form ? form.querySelector('.form-submit') : null;
  const successMessage = form ? form.querySelector('.form-success') : null;

  const fields = {
    name: form ? form.querySelector('#name') : null,
    email: form ? form.querySelector('#email') : null,
    phone: form ? form.querySelector('#phone') : null,
    subject: form ? form.querySelector('#subject') : null,
    message: form ? form.querySelector('#message') : null
  };

  // ========================================
  // Validation Rules
  // ========================================
  const validators = {
    name: (value) => {
      if (!value.trim()) return 'Vui lòng nhập họ và tên';
      if (value.trim().length < 2) return 'Họ tên phải có ít nhất 2 ký tự';
      return null;
    },
    email: (value) => {
      if (!value.trim()) return 'Vui lòng nhập địa chỉ email';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) return 'Địa chỉ email không hợp lệ';
      return null;
    },
    phone: (value) => {
      if (!value.trim()) return null; // Optional
      const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
      if (!phoneRegex.test(value.trim())) return 'Số điện thoại không hợp lệ';
      return null;
    },
    subject: (value) => {
      if (!value.trim()) return 'Vui lòng chọn chủ đề';
      return null;
    },
    message: (value) => {
      if (!value.trim()) return 'Vui lòng nhập nội dung tin nhắn';
      if (value.trim().length < 10) return 'Tin nhắn phải có ít nhất 10 ký tự';
      return null;
    }
  };

  // ========================================
  // Validation Functions
  // ========================================
  function validateField(fieldName) {
    const field = fields[fieldName];
    if (!field) return true;

    const error = validators[fieldName](field.value);
    const errorEl = field.parentNode.querySelector('.form-error');

    if (error) {
      field.classList.add('form-input--error');
      if (errorEl) errorEl.textContent = error;
      return false;
    } else {
      field.classList.remove('form-input--error');
      return true;
    }
  }

  function validateForm() {
    let isValid = true;
    Object.keys(fields).forEach(fieldName => {
      if (!validateField(fieldName)) {
        isValid = false;
      }
    });
    return isValid;
  }

  function clearErrors() {
    Object.values(fields).forEach(field => {
      if (field) {
        field.classList.remove('form-input--error');
      }
    });
  }

  // ========================================
  // Form Submission
  // ========================================
  function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      // Focus first invalid field
      const firstInvalid = form.querySelector('.form-input--error');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Đang gửi...';

    // Simulate form submission (replace with actual endpoint)
    setTimeout(() => {
      // Hide form, show success message
      form.style.display = 'none';
      if (successMessage) {
        successMessage.classList.add('form-success--show');
      }

      // Reset form after delay (for demo)
      setTimeout(() => {
        form.reset();
        form.style.display = 'block';
        if (successMessage) {
          successMessage.classList.remove('form-success--show');
        }
        submitBtn.disabled = false;
        submitBtn.textContent = 'Gửi tin nhắn';
      }, 5000);
    }, 1500);
  }

  // ========================================
  // Real-time Validation
  // ========================================
  function initRealTimeValidation() {
    Object.entries(fields).forEach(([fieldName, field]) => {
      if (!field) return;

      // Validate on blur
      field.addEventListener('blur', () => validateField(fieldName));

      // Clear error on input
      field.addEventListener('input', () => {
        if (field.classList.contains('form-input--error')) {
          validateField(fieldName);
        }
      });
    });
  }

  // ========================================
  // Initialize
  // ========================================
  function init() {
    if (!form) return;

    initRealTimeValidation();
    form.addEventListener('submit', handleSubmit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();