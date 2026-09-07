function toggleMobileMenu() {
  const nav = document.querySelector('nav');
  nav.classList.toggle('active');
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

window.addEventListener('scroll', function() {
  const backToTopButton = document.getElementById('backToTop');
  if (window.pageYOffset > 300) {
    backToTopButton.classList.add('visible');
  } else {
    backToTopButton.classList.remove('visible');
  }
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== "#") {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  });
});

document.addEventListener('DOMContentLoaded', function() {
  const currentPage = window.location.pathname;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.getAttribute('href') === currentPage || 
        (currentPage.includes(link.getAttribute('href')) && link.getAttribute('href') !== 'index.html')) {
      link.classList.add('active');
    }
  });
});

/* ============================================
   WIZARD / STEP-BY-STEP ENGINE
   ============================================ */

class StepWizard {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.options = {
      currentStep: options.currentStep || 0,
      showProgress: options.showProgress !== false,
      allowSkip: options.allowSkip || false,
      onComplete: options.onComplete || null,
      onChange: options.onChange || null,
      ...options
    };

    this.steps = [];
    this.currentStep = this.options.currentStep;
    this.formData = {};
    this.completed = false;

    this.init();
  }

  init() {
    this.steps = Array.from(this.container.querySelectorAll('.wizard-step-content'));
    this.progressContainer = this.container.querySelector('.wizard-steps');
    this.footer = this.container.querySelector('.wizard-footer');
    this.counter = this.container.querySelector('.wizard-step-counter');

    if (this.progressContainer) {
      this.stepIndicators = Array.from(this.progressContainer.querySelectorAll('.wizard-step'));
    }

    this.updateUI();
    this.attachEvents();
  }

  attachEvents() {
    if (this.footer) {
      const prevBtn = this.footer.querySelector('[data-wizard="prev"]');
      const nextBtn = this.footer.querySelector('[data-wizard="next"]');
      const completeBtn = this.footer.querySelector('[data-wizard="complete"]');

      if (prevBtn) {
        prevBtn.addEventListener('click', () => this.prev());
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => this.next());
      }

      if (completeBtn) {
        completeBtn.addEventListener('click', () => this.complete());
      }
    }

    if (this.progressContainer) {
      this.stepIndicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
          if (this.canGoToStep(index)) {
            this.goToStep(index);
          }
        });
      });
    }

    const inputs = this.container.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      input.addEventListener('change', (e) => {
        this.saveFormData(e.target.name, e.target.value);
      });

      if (input.type === 'checkbox') {
        input.addEventListener('change', (e) => {
          this.saveFormData(e.target.name, e.target.checked);
        });
      }
    });
  }

  saveFormData(name, value) {
    this.formData[name] = value;
    this.saveToStorage();
  }

  saveToStorage() {
    const key = 'wizard_' + (this.container.id || 'default');
    localStorage.setItem(key, JSON.stringify({
      formData: this.formData,
      currentStep: this.currentStep,
      completed: this.completed
    }));
  }

  loadFromStorage() {
    const key = 'wizard_' + (this.container.id || 'default');
    const saved = localStorage.getItem(key);
    if (saved) {
      const data = JSON.parse(saved);
      this.formData = data.formData || {};
      this.currentStep = data.currentStep || 0;
      this.completed = data.completed || false;

      Object.keys(this.formData).forEach(name => {
        const field = this.container.querySelector(`[name="${name}"]`);
        if (field) {
          if (field.type === 'checkbox') {
            field.checked = this.formData[name];
          } else {
            field.value = this.formData[name];
          }
        }
      });
    }
  }

  canGoToStep(index) {
    if (index <= this.currentStep) return true;
    if (this.options.allowSkip) return true;
    return false;
  }

  goToStep(index) {
    if (index < 0 || index >= this.steps.length) return;

    this.currentStep = index;
    this.updateUI();
    this.saveToStorage();

    if (this.options.onChange) {
      this.options.onChange(index);
    }
  }

  next() {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
      this.updateUI();
      this.saveToStorage();

      if (this.options.onChange) {
        this.options.onChange(this.currentStep);
      }
    }
  }

  prev() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.updateUI();
      this.saveToStorage();

      if (this.options.onChange) {
        this.options.onChange(this.currentStep);
      }
    }
  }

  complete() {
    this.completed = true;
    this.saveToStorage();
    this.updateUI();

    if (this.options.onComplete) {
      this.options.onComplete(this.formData);
    }
  }

  updateUI() {
    this.steps.forEach((step, index) => {
      step.classList.remove('active');
      if (index === this.currentStep) {
        step.classList.add('active');
      }
    });

    if (this.progressContainer && this.stepIndicators) {
      this.stepIndicators.forEach((indicator, index) => {
        indicator.classList.remove('active', 'completed');
        if (index === this.currentStep) {
          indicator.classList.add('active');
        } else if (index < this.currentStep) {
          indicator.classList.add('completed');
        }
      });
    }

    if (this.footer) {
      const prevBtn = this.footer.querySelector('[data-wizard="prev"]');
      const nextBtn = this.footer.querySelector('[data-wizard="next"]');
      const completeBtn = this.footer.querySelector('[data-wizard="complete"]');

      if (prevBtn) {
        prevBtn.style.visibility = this.currentStep === 0 ? 'hidden' : 'visible';
      }

      if (nextBtn) {
        nextBtn.style.display = this.currentStep === this.steps.length - 1 ? 'none' : 'inline-block';
      }

      if (completeBtn) {
        completeBtn.style.display = this.currentStep === this.steps.length - 1 ? 'inline-block' : 'none';
      }
    }

    if (this.counter) {
      this.counter.textContent = `Step ${this.currentStep + 1} of ${this.steps.length}`;
    }
  }

  getFormData() {
    return this.formData;
  }

  reset() {
    this.currentStep = 0;
    this.formData = {};
    this.completed = false;
    this.container.querySelectorAll('input, textarea, select').forEach(input => {
      if (input.type === 'checkbox') {
        input.checked = false;
      } else {
        input.value = '';
      }
    });
    this.updateUI();
    this.saveToStorage();
  }
}

/* Checklist functionality */
function initChecklist(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const checkboxes = container.querySelectorAll('.checklist input[type="checkbox"]');
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
      const li = this.closest('li');
      if (this.checked) {
        li.classList.add('checked');
      } else {
        li.classList.remove('checked');
      }
      updateProgress(containerId);
    });
  });

  updateProgress(containerId);
}

function updateProgress(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const checkboxes = container.querySelectorAll('.checklist input[type="checkbox"]');
  const checked = container.querySelectorAll('.checklist input[type="checkbox"]:checked');
  const total = checkboxes.length;
  const completed = checked.length;

  const progressBar = container.querySelector('.checklist-progress-fill');
  const progressText = container.querySelector('.checklist-progress-text');

  if (progressBar && total > 0) {
    const percentage = (completed / total) * 100;
    progressBar.style.width = percentage + '%';
  }

  if (progressText) {
    progressText.textContent = `${completed} of ${total} completed`;
  }
}

/* Auto-save forms */
function initAutoSave(formId, storageKey) {
  const form = document.getElementById(formId);
  if (!form) return;

  const inputs = form.querySelectorAll('input, textarea, select');
  
  inputs.forEach(input => {
    input.addEventListener('input', debounce(() => {
      const data = {};
      inputs.forEach(field => {
        if (field.type === 'checkbox') {
          data[field.name] = field.checked;
        } else {
          data[field.name] = field.value;
        }
      });
      localStorage.setItem(storageKey, JSON.stringify(data));
    }, 500));
  });

  const saved = localStorage.getItem(storageKey);
  if (saved) {
    const data = JSON.parse(saved);
    inputs.forEach(field => {
      if (data[field.name] !== undefined) {
        if (field.type === 'checkbox') {
          field.checked = data[field.name];
        } else {
          field.value = data[field.name];
        }
      }
    });
  }
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/* Validation */
function validateStep(stepId) {
  const step = document.getElementById(stepId);
  if (!step) return true;

  const requiredFields = step.querySelectorAll('[required]');
  let isValid = true;

  requiredFields.forEach(field => {
    if (!field.value.trim()) {
      field.style.borderColor = 'var(--danger)';
      isValid = false;
      
      setTimeout(() => {
        field.style.borderColor = 'var(--border)';
      }, 2000);
    } else {
      field.style.borderColor = 'var(--success)';
    }
  });

  return isValid;
}

/* Export utilities */
function exportFormData(format) {
  const wizard = document.querySelector('.wizard-container');
  if (!wizard) return;

  const data = {};
  wizard.querySelectorAll('input, textarea, select').forEach(field => {
    if (field.type === 'checkbox') {
      data[field.name] = field.checked;
    } else {
      data[field.name] = field.value;
    }
  });

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-data.json';
    a.click();
    URL.revokeObjectURL(url);
  } else if (format === 'txt') {
    const text = Object.entries(data)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-data.txt';
    a.click();
    URL.revokeObjectURL(url);
  }
}

function printStep() {
  window.print();
}

/* Initialize on DOM ready */
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.checklist').forEach(checklist => {
    initChecklist(checklist.id);
  });

  document.querySelectorAll('form[data-autosave]').forEach(form => {
    initAutoSave(form.id, form.dataset.autosave);
  });
});
