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

function printForm() {
  window.print();
}

function downloadForm(format) {
  const formContent = document.querySelector('.form-container, .document-viewer');
  if (!formContent) return;

  if (format === 'txt') {
    const textContent = formContent.innerText;
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-data.txt';
    a.click();
    URL.revokeObjectURL(url);
  } else if (format === 'html') {
    const htmlContent = formContent.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-data.html';
    a.click();
    URL.revokeObjectURL(url);
  }
}

function saveFormData() {
  const form = document.querySelector('form');
  if (!form) return;

  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });

  localStorage.setItem('savedFormData', JSON.stringify(data));
  alert('Form data saved locally!');
}

function loadFormData() {
  const savedData = localStorage.getItem('savedFormData');
  if (!savedData) return;

  const data = JSON.parse(savedData);
  Object.keys(data).forEach(key => {
    const field = document.querySelector(`[name="${key}"]`);
    if (field) {
      if (field.type === 'checkbox') {
        field.checked = data[key];
      } else {
        field.value = data[key];
      }
    }
  });
}

function clearForm() {
  if (confirm('Are you sure you want to clear all form data?')) {
    document.querySelector('form').reset();
    localStorage.removeItem('savedFormData');
  }
}

function validateForm() {
  const form = document.querySelector('form');
  const requiredFields = form.querySelectorAll('[required]');
  let isValid = true;

  requiredFields.forEach(field => {
    if (!field.value.trim()) {
      field.style.borderColor = 'var(--danger)';
      isValid = false;
    } else {
      field.style.borderColor = 'var(--border)';
    }
  });

  if (isValid) {
    alert('Form is valid! You can now print or download it.');
  } else {
    alert('Please fill in all required fields.');
  }

  return isValid;
}

document.addEventListener('DOMContentLoaded', function() {
  loadFormData();

  const saveButtons = document.querySelectorAll('[onclick*="saveFormData"]');
  saveButtons.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      saveFormData();
    });
  });
});
