const progress = document.createElement('div');
progress.className = 'scroll-progress';
document.body.prepend(progress);

window.addEventListener('scroll', () => {
  const nav = document.querySelector('.nav');
  nav.classList.toggle('scrolled', window.scrollY > 120);
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${height ? (window.scrollY / height) * 100 : 0}%`;
}, { passive: true });

const menuButton = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

const revealTargets = document.querySelectorAll('.intro-copy, .metrics, .why-copy, .why-media, .service-card, .portfolio-card, .featured-properties, .buy-sell, .property-media, .property-copy, .steps article, .testimonial-stage, .faq-layout, .contact-copy');
revealTargets.forEach((element, index) => {
  element.classList.add('reveal');
  element.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach(element => observer.observe(element));

const filterButtons = document.querySelectorAll('.project-filters button');
const portfolioCards = document.querySelectorAll('.portfolio-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    portfolioCards.forEach(card => {
      card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260 });
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

if (window.matchMedia('(pointer:fine)').matches) {
  portfolioCards.forEach(card => {
    card.addEventListener('pointermove', event => {
      if (card.classList.contains('hidden')) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) scale(1.01)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

const testimonialCards = document.querySelectorAll('.testimonial-card');
const testimonialDots = document.querySelectorAll('.testimonial-dots button');
let testimonialIndex = 0;

function renderTestimonial(index) {
  testimonialIndex = (index + testimonialCards.length) % testimonialCards.length;
  testimonialCards.forEach((card, cardIndex) => card.classList.toggle('active', cardIndex === testimonialIndex));
  testimonialDots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === testimonialIndex));
}

document.querySelector('.testimonial-prev')?.addEventListener('click', () => renderTestimonial(testimonialIndex - 1));
document.querySelector('.testimonial-next')?.addEventListener('click', () => renderTestimonial(testimonialIndex + 1));
testimonialDots.forEach((dot, index) => dot.addEventListener('click', () => renderTestimonial(index)));

const propertySearch = document.querySelector('#property-search');
propertySearch?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(propertySearch);
  document.querySelector('#featured')?.scrollIntoView({ behavior: 'smooth' });
  const location = data.get('location')?.trim();
  if (location) {
    document.querySelector('.featured-heading h2').innerHTML = `Properties in<br><em>${location.replace(/[<>]/g, '')}.</em>`;
  }
});

const adminPanel = document.querySelector('#admin-panel');
const adminOpen = document.querySelector('.admin-open');
const adminClose = document.querySelector('.admin-close');
adminOpen?.addEventListener('click', () => {
  adminPanel.classList.add('open');
  adminPanel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('admin-active');
});
adminClose?.addEventListener('click', () => {
  adminPanel.classList.remove('open');
  adminPanel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('admin-active');
});

document.querySelectorAll('[data-admin-view]').forEach(button => {
  button.addEventListener('click', () => {
    const view = button.dataset.adminView;
    document.querySelectorAll('[data-admin-section]').forEach(section => section.classList.toggle('active', section.dataset.adminSection === view));
    document.querySelectorAll('.admin-sidebar nav button').forEach(item => item.classList.toggle('active', item.dataset.adminView === view));
  });
});

const adminDate = document.querySelector('#admin-date');
if (adminDate) adminDate.textContent = new Date().toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });

const defaultListings = [
  { title: 'Modern Luxury Villa', location: 'Bahria Town, Lahore', price: 'PKR 5.25 Crore', type: 'House' },
  { title: 'Designer Family Residence', location: 'DHA Phase 6, Lahore', price: 'PKR 3.80 Crore', type: 'House' },
  { title: 'Prime Commercial Plaza', location: 'Main Boulevard, Islamabad', price: 'PKR 8.50 Crore', type: 'Commercial' }
];
let adminListings = JSON.parse(localStorage.getItem('geeoProperties') || 'null') || defaultListings;

function renderAdminListings() {
  const table = document.querySelector('#admin-table');
  const recent = document.querySelector('#recent-listings');
  const stat = document.querySelector('#stat-properties');
  if (!table) return;
  table.innerHTML = `<div class="admin-table-row lead-head"><span>Property</span><span>Location</span><span>Price</span><span>Action</span></div>` + adminListings.map((listing, index) => `<div class="admin-table-row"><span><strong>${listing.title}</strong><small>${listing.type}</small></span><span>${listing.location}</span><span>${listing.price}</span><span><button class="delete-listing" data-index="${index}" type="button">Delete</button></span></div>`).join('');
  if (recent) recent.innerHTML = adminListings.slice(0, 3).map(listing => `<div class="listing-row"><span>${listing.type[0]}</span><div><strong>${listing.title}</strong><small>${listing.location}</small></div><b>${listing.price}</b></div>`).join('');
  if (stat) stat.textContent = adminListings.length;
  document.querySelectorAll('.delete-listing').forEach(button => button.addEventListener('click', () => {
    adminListings.splice(Number(button.dataset.index), 1);
    localStorage.setItem('geeoProperties', JSON.stringify(adminListings));
    renderAdminListings();
  }));
}
renderAdminListings();

const addPropertyButton = document.querySelector('#add-property');
const propertyForm = document.querySelector('#property-form');
addPropertyButton?.addEventListener('click', () => { propertyForm.hidden = false; propertyForm.elements.title.focus(); });
document.querySelector('#cancel-property')?.addEventListener('click', () => { propertyForm.hidden = true; propertyForm.reset(); });
propertyForm?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(propertyForm);
  adminListings.unshift({ title: data.get('title'), location: data.get('location'), price: data.get('price'), type: data.get('type') });
  localStorage.setItem('geeoProperties', JSON.stringify(adminListings));
  propertyForm.reset();
  propertyForm.hidden = true;
  renderAdminListings();
});

const quoteForm = document.querySelector('.quote-form');
quoteForm?.addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(quoteForm);
  const message = `New project enquiry%0AName: ${encodeURIComponent(form.get('name'))}%0APhone: ${encodeURIComponent(form.get('phone'))}%0AProject: ${encodeURIComponent(form.get('project'))}%0ALocation: ${encodeURIComponent(form.get('location') || 'Not provided')}`;
  window.open(`https://wa.me/923012262924?text=${message}`, '_blank', 'noopener');
});
