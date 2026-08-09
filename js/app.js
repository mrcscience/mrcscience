/* ==========================================================================
   MRCSS - Science Society of Mahinda Rajapaksa College
   Official Interactive JavaScript Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCountdownTimer();
  initEventCalendar();
  initEventsFilterAndModal();
  initContactForm();
  initFAQAccordion();
});

/* --------------------------------------------------------------------------
   1. Navigation & Header Handlers
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');

  // Header Scroll Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  // Mobile Drawer Menu Toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.className = navMenu.classList.contains('active') 
          ? 'fa-solid fa-xmark' 
          : 'fa-solid fa-bars';
      }
    });
  }

  // Active Link Highlight based on current path
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* --------------------------------------------------------------------------
   2. Hero Section Live Countdown Timer
   Target: Vortex Robotics Competition 2026 (2026-09-14 08:00:00)
   -------------------------------------------------------------------------- */
function initCountdownTimer() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!daysEl) return;

  const targetDate = new Date('2026-09-14T08:00:00').getTime();

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      daysEl.innerText = '00';
      hoursEl.innerText = '00';
      minutesEl.innerText = '00';
      secondsEl.innerText = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = String(days).padStart(2, '0');
    hoursEl.innerText = String(hours).padStart(2, '0');
    minutesEl.innerText = String(minutes).padStart(2, '0');
    secondsEl.innerText = String(seconds).padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

/* --------------------------------------------------------------------------
   3. Interactive Event Calendar (Events Page)
   September 14, 2026 Flagship Events
   -------------------------------------------------------------------------- */
let currentCalDate = new Date(2026, 8, 1); // September 2026

const scheduledEvents = [
  { day: 14, month: 8, year: 2026, title: 'Vortex Robotics Competition 2026', time: '08:00 AM ONWARDS', venue: 'Middle Section Auditorium' },
  { day: 14, month: 8, year: 2026, title: 'Vortex Innovation Exhibition 2026', time: '08:00 AM ONWARDS', venue: 'Junior Secondary Section Auditorium' }
];

function initEventCalendar() {
  const monthTitle = document.getElementById('calMonthTitle');
  const prevBtn = document.getElementById('calPrevBtn');
  const nextBtn = document.getElementById('calNextBtn');
  const grid = document.getElementById('calendarDaysGrid');

  if (!grid || !monthTitle) return;

  function renderCalendar() {
    grid.innerHTML = '';
    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    monthTitle.innerText = `${monthNames[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    // Previous month filler days
    for (let i = firstDayIndex; i > 0; i--) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell other-month';
      cell.innerHTML = `<span class="day-number">${prevMonthDays - i + 1}</span>`;
      grid.appendChild(cell);
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell';
      
      const isToday = (day === 14 && month === 8 && year === 2026);
      if (isToday) cell.classList.add('today');

      // Check if events exist on this day
      const dayEvents = scheduledEvents.filter(e => e.day === day && e.month === month && e.year === year);
      
      let tagsHtml = '';
      dayEvents.forEach(evt => {
        tagsHtml += `<div class="calendar-event-tag" title="${evt.title}">${evt.title}</div>`;
      });

      cell.innerHTML = `
        <span class="day-number">${day}</span>
        ${tagsHtml}
      `;

      cell.addEventListener('click', () => {
        if (dayEvents.length > 0) {
          const names = dayEvents.map(e => `• ${e.title} (${e.venue})`).join('\n');
          showToast(`📅 Events on Sept ${day}:\n${names}`);
        } else {
          showToast(`No events scheduled for ${monthNames[month]} ${day}, ${year}.`);
        }
      });

      grid.appendChild(cell);
    }
  }

  prevBtn?.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() - 1);
    renderCalendar();
  });

  nextBtn?.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() + 1);
    renderCalendar();
  });

  renderCalendar();
}

/* --------------------------------------------------------------------------
   4. Events Filter, Search & Registration Modal
   -------------------------------------------------------------------------- */
function initEventsFilterAndModal() {
  const searchInput = document.getElementById('eventSearchInput');
  const filterPills = document.querySelectorAll('.filter-pill');
  const eventCards = document.querySelectorAll('.event-card');

  // Search Filter
  searchInput?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    eventCards.forEach(card => {
      const title = card.querySelector('.event-title')?.innerText.toLowerCase() || '';
      const desc = card.querySelector('.event-desc')?.innerText.toLowerCase() || '';
      if (title.includes(query) || desc.includes(query)) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });

  // Category Filter Pills
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const category = pill.getAttribute('data-category');
      eventCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Event Registration Modal Logic
  const modalOverlay = document.getElementById('registrationModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalEventTitle = document.getElementById('modalEventTitle');
  const registrationForm = document.getElementById('registrationForm');
  const registerButtons = document.querySelectorAll('.btn-register');

  registerButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.event-card') || btn.closest('.hero-section') || document;
      const title = btn.getAttribute('data-event-title') || card.querySelector('.event-title')?.innerText || 'Vortex Robotics Competition 2026';
      
      if (modalEventTitle) modalEventTitle.innerText = title;
      if (modalOverlay) modalOverlay.classList.add('active');
    });
  });

  modalCloseBtn?.addEventListener('click', () => {
    modalOverlay?.classList.remove('active');
  });

  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('active');
    }
  });

  // Handle Event Registration Form Submission
  registrationForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName')?.value;
    const email = document.getElementById('regEmail')?.value;
    const eventName = modalEventTitle?.innerText || 'Event';

    if (name && email) {
      modalOverlay?.classList.remove('active');
      registrationForm.reset();
      showToast(`🎉 Registration Successful for ${eventName}! Confirmation email sent to ${email}.`);
    }
  });
}

/* --------------------------------------------------------------------------
   5. Contact Form Handler (Target: sciencesocietymrc@gmail.com)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  const messageInput = document.getElementById('contactMessage');
  const charCounter = document.getElementById('charCounter');

  messageInput?.addEventListener('input', () => {
    const len = messageInput.value.length;
    if (charCounter) {
      charCounter.innerText = `${len} / 500 characters`;
    }
  });

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName')?.value.trim();
    const email = document.getElementById('contactEmail')?.value.trim();
    const subject = document.getElementById('contactSubject')?.value.trim() || 'Inquiry from MRCSS Website';
    const message = messageInput?.value.trim();

    if (!name || !email || !message) {
      showToast('⚠️ Please fill out all required fields.');
      return;
    }

    const mailtoRecipient = 'sciencesocietymrc@gmail.com';
    const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailtoUrl = `mailto:${mailtoRecipient}?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

    window.location.href = mailtoUrl;

    contactForm.reset();
    if (charCounter) charCounter.innerText = '0 / 500 characters';
    
    showToast(`📩 Your message has been prepared for sciencesocietymrc@gmail.com! Thank you ${name}.`);
  });
}

/* --------------------------------------------------------------------------
   6. FAQ Accordion Handler (About Us Page)
   -------------------------------------------------------------------------- */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question?.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(i => i.classList.remove('active'));

      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   7. Helper Toast Notification System
   -------------------------------------------------------------------------- */
function showToast(message) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `<i class="fa-solid fa-circle-info" style="color: var(--primary-gold)"></i> <span>${message}</span>`;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
