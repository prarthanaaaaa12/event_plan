// ===== SMOKE CURSOR =====
const canvas = document.getElementById('smokeCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

const dot = document.createElement('div');
dot.classList.add('cursor-dot');
document.body.appendChild(dot);
const ring = document.createElement('div');
ring.classList.add('cursor-ring');
document.body.appendChild(ring);

let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  dot.style.left = mouseX + 'px';
  dot.style.top  = mouseY + 'px';
  spawnParticles(mouseX, mouseY);
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  ring.style.left = ringX + 'px';
  ring.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll('button, a, .event-card, .pill').forEach(el => {
  el.addEventListener('mouseenter', () => {
    ring.style.transform = 'translate(-50%, -50%) scale(2)';
    ring.style.borderColor = '#f5a623';
    dot.style.transform = 'translate(-50%, -50%) scale(0)';
  });
  el.addEventListener('mouseleave', () => {
    ring.style.transform = 'translate(-50%, -50%) scale(1)';
    ring.style.borderColor = '#ff4d6d';
    dot.style.transform = 'translate(-50%, -50%) scale(1)';
  });
});

// ===== SMOKE PARTICLES =====
let particles = [];
class Particle {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 20;
    this.y = y + (Math.random() - 0.5) * 20;
    this.size    = Math.random() * 18 + 6;
    this.speedX  = (Math.random() - 0.5) * 1.5;
    this.speedY  = -(Math.random() * 1.5 + 0.5);
    this.opacity = Math.random() * 0.25 + 0.05;
    this.decay   = Math.random() * 0.012 + 0.006;
    this.color   = Math.random() > 0.5
      ? `rgba(245,166,35,${this.opacity})`
      : `rgba(255,77,109,${this.opacity})`;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.size    += 0.4;
    this.opacity -= this.decay;
    this.speedX  *= 0.99;
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.opacity);
    const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
    g.addColorStop(0, this.color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
function spawnParticles(x, y) {
  for (let i = 0; i < 4; i++) particles.push(new Particle(x, y));
}
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.opacity > 0);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ===== NAV BUTTONS =====
// "Get Tickets" scrolls to events
document.getElementById('navGetTickets').addEventListener('click', () => {
  document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
});

// "Explore Events" scrolls to events
document.getElementById('heroExplore').addEventListener('click', () => {
  document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
});

// "Watch Trailer" opens trailer modal
document.getElementById('heroTrailer').addEventListener('click', () => {
  document.getElementById('trailerModal').classList.add('active');
  document.body.style.overflow = 'hidden';
});
document.getElementById('trailerClose').addEventListener('click', () => {
  document.getElementById('trailerModal').classList.remove('active');
  document.body.style.overflow = '';
});
document.getElementById('trailerModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('trailerModal')) {
    document.getElementById('trailerModal').classList.remove('active');
    document.body.style.overflow = '';
  }
});

// ===== FILTER PILLS =====
const pills = document.querySelectorAll('.pill');
const cards = document.querySelectorAll('.event-card');

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    pills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const filter = pill.dataset.filter;
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.transition = 'all 0.4s cubic-bezier(0.23,1,0.32,1)';
      if (match) {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
        card.style.display = 'block';
      } else {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px) scale(0.95)';
        setTimeout(() => { card.style.display = 'none'; }, 400);
      }
    });
  });
});

// ===== BOOKING MODAL =====
const modal       = document.getElementById('modal');
const modalClose  = document.getElementById('modalClose');
const modalTitle  = document.getElementById('modalTitle');
const modalLocation = document.getElementById('modalLocation');
const modalDate   = document.getElementById('modalDate');
const ticketCount = document.getElementById('ticketCount');
const ticketTotal = document.getElementById('ticketTotal');
const confirmBtn  = document.getElementById('confirmBtn');
const toast       = document.getElementById('toast');

const eventData = [
  { title: 'Neon Horizon Festival',  location: '📍 Bengaluru Palace Grounds',       date: '🗓️ June 21, 2026',   price: 1499 },
  { title: 'DevCon India 2026',      location: '📍 NIMHANS Convention Centre',      date: '🗓️ July 05, 2026',   price: 2999 },
  { title: 'LOL Night — Biswa Live', location: '📍 Chowdiah Memorial Hall',         date: '🗓️ July 12, 2026',   price: 899  },
  { title: 'Canvas & Culture Expo',  location: '📍 Bangalore International Centre', date: '🗓️ August 03, 2026', price: 499  },
];

let currentPrice = 1499, count = 1;

document.querySelectorAll('.book-btn').forEach((btn, i) => {
  btn.addEventListener('click', () => {
    const ev = eventData[i];
    currentPrice = ev.price;
    count = 1;
    modalTitle.textContent    = ev.title;
    modalLocation.textContent = ev.location;
    modalDate.textContent     = ev.date;
    ticketCount.textContent   = count;
    ticketTotal.textContent   = `₹${currentPrice.toLocaleString('en-IN')}`;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  });
});

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('minus').addEventListener('click', () => {
  if (count > 1) { count--; updateTotal(); }
});
document.getElementById('plus').addEventListener('click', () => {
  if (count < 10) { count++; updateTotal(); }
});

function updateTotal() {
  ticketCount.textContent = count;
  ticketTotal.textContent = `₹${(currentPrice * count).toLocaleString('en-IN')}`;
  ticketTotal.style.transform = 'scale(1.2)';
  setTimeout(() => { ticketTotal.style.transform = 'scale(1)'; }, 150);
}

confirmBtn.addEventListener('click', () => {
  closeModal();
  showToast(`🎉 ${count} ticket${count > 1 ? 's' : ''} booked! Check your email.`);
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== CONTACT FORM =====
document.getElementById('submitContact').addEventListener('click', () => {
  const name  = document.getElementById('cName').value.trim();
  const email = document.getElementById('cEmail').value.trim();
  const event = document.getElementById('cEvent').value.trim();
  if (!name || !email || !event) {
    showToast('⚠️ Please fill in all required fields.');
    return;
  }
  document.getElementById('cName').value  = '';
  document.getElementById('cEmail').value = '';
  document.getElementById('cEvent').value = '';
  document.getElementById('cMsg').value   = '';
  showToast(`✅ Message sent, ${name}! We'll be in touch.`);
});

// ===== SCROLL REVEAL =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.event-card, .about-card').forEach((el, i) => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(40px)';
  el.style.transition = `all 0.6s cubic-bezier(0.23,1,0.32,1) ${i * 0.1}s`;
  observer.observe(el);
});

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (window.scrollY > 50) {
    navbar.style.padding = '0.8rem 4rem';
    navbar.style.borderBottomColor = 'rgba(245,166,35,0.2)';
  } else {
    navbar.style.padding = '1.2rem 4rem';
    navbar.style.borderBottomColor = 'rgba(255,255,255,0.08)';
  }
});