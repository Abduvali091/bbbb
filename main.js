/* -------------------------
  main.js — animations & interactivity
--------------------------*/

// Helper: smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 70; // offset for navbar
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  });
});

/* NAVBAR: toggle + scrolled class */
const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');
const navbar = document.getElementById('navbar');

menuToggle?.addEventListener('click', () => {
  nav.classList.toggle('active'); // mobile menu show/hide
});

// scrolled effect
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
});

/* TYPING effect for hero (simple) */
const typingEl = document.querySelector('.typing');
const words = ['Developer', 'Designer', 'Freelancer'];
let wIdx = 0, cIdx = 0, deleting = false;

function typeLoop() {
  if (!typingEl) return;
  const word = words[wIdx];
  if (!deleting) {
    typingEl.textContent = word.slice(0, cIdx + 1);
    cIdx++;
    if (cIdx === word.length) { deleting = true; setTimeout(typeLoop, 900); return; }
  } else {
    typingEl.textContent = word.slice(0, cIdx - 1);
    cIdx--;
    if (cIdx === 0) { deleting = false; wIdx = (wIdx + 1) % words.length; }
  }
  setTimeout(typeLoop, deleting ? 60 : 120);
}
typeLoop();

/* IntersectionObserver: reveal sections */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      // once visible, unobserve to improve perf
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

reveals.forEach(r => revealObserver.observe(r));

/* Ripple effect for buttons */
document.addEventListener('click', (e) => {
  const el = e.target.closest('.ripple');
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple-effect';
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size/2}px`;
  ripple.style.top = `${e.clientY - rect.top - size/2}px`;
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* 3D TILT for cards (mouse) */
function enableTilt(selector, options = {}) {
  const items = document.querySelectorAll(selector);
  items.forEach(item => {
    item.style.willChange = 'transform';
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left; // x within element
      const y = e.clientY - rect.top;
      const cx = rect.width/2;
      const cy = rect.height/2;
      const dx = (x - cx) / cx; // -1 .. 1
      const dy = (y - cy) / cy;
      const rotateX = (options.maxX || 12) * dy;
      const rotateY = (options.maxY || 12) * dx;
      const scale = options.scale || 1.03;
      item.style.transform = `perspective(900px) rotateX(${ -rotateX }deg) rotateY(${ rotateY }deg) scale(${ scale })`;
    });
    item.addEventListener('mouseleave', () => {
      item.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
    item.addEventListener('mousedown', () => {
      item.style.transform += ' translateY(4px)';
    });
    item.addEventListener('mouseup', () => {
      item.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  });
}
enableTilt('.tilt', { maxX: 12, maxY: 12, scale: 1.04 });
enableTilt('.project-card', { maxX: 10, maxY: 10, scale: 1.03 });
enableTilt('.service-card', { maxX: 8, maxY: 8, scale: 1.02 });

/* Contact decorative 3D card flip on hover */
const contactCard = document.getElementById('contact-card');
if (contactCard) {
  // create inner structure if missing
  if (!contactCard.querySelector('.card-3d')) {
    const inner = document.createElement('div');
    inner.className = 'card-3d';
    inner.innerHTML = `
      <div class="cc-face cc-front">
        <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#fff0f6,#ffd6e7);box-shadow:0 8px 20px rgba(231,81,136,0.12)"></div>
        <p style="margin-top:12px;color:#e75480;font-weight:600;">Anna — Frontend</p>
      </div>
      <div class="cc-face cc-back" style="transform:rotateY(180deg);position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <p style="color:#e75480;margin:4px 0;">hello@example.com</p>
        <p style="color:#e75480;margin:4px 0;">@anna.design</p>
      </div>`;
    contactCard.appendChild(inner);
  }
  contactCard.addEventListener('mouseenter', () => contactCard.classList.add('flipped'));
  contactCard.addEventListener('mouseleave', () => contactCard.classList.remove('flipped'));
}

/* CONTACT FORM: interactive tilt around its center */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('mousemove', (e) => {
    const rect = contactForm.getBoundingClientRect();
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    const dx = (e.clientX - cx) / rect.width; // -0.5 .. 0.5 roughly
    const dy = (e.clientY - cy) / rect.height;
    const rotateX = (dy * 10).toFixed(2);
    const rotateY = (dx * 10).toFixed(2);
    contactForm.style.transform = `perspective(900px) rotateX(${ -rotateX }deg) rotateY(${ rotateY }deg) scale(1.01)`;
  });
  contactForm.addEventListener('mouseleave', () => {
    contactForm.style.transform = '';
  });

  // submit handling: bounce + simple validation + confirmation
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    // tiny validation (fields not empty)
    const name = contactForm.querySelector('input[name="name"]').value.trim();
    const email = contactForm.querySelector('input[name="email"]').value.trim();
    const msg = contactForm.querySelector('textarea[name="message"]').value.trim();
    if (!name || !email || !msg) {
      // shake effect
      contactForm.animate([
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(0)' }
      ], { duration: 450, easing: 'ease-in-out' });
      return;
    }
    // button bounce
    btn.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(-10px) scale(1.05)' },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: 450, easing: 'cubic-bezier(.2,.9,.3,1)' });
    // simulate send
    setTimeout(() => {
      alert('✅ Message sent — thank you!');
      contactForm.reset();
      contactForm.style.transform = '';
    }, 420);
  });
}

/* Year */
const yEl = document.getElementById('year');
if (yEl) yEl.textContent = new Date().getFullYear();

/* LANGUAGE SWITCHER (data-key replacement) */
const translations = {
  uz: {
    "nav-home":"Bosh sahifa","nav-about":"Men haqimda","nav-projects":"Loyihalar","nav-services":"Xizmatlar",
    "nav-testimonials":"Fikrlar","nav-blog":"Blog","nav-faq":"Savollar","nav-contact":"Aloqa",
    "hero-title":"Salom, men <span class='typing'>Ismingiz</span> 💕",
    "hero-sub":"Frontend dasturchi va dizayner","hero-btn":"Ishlarimni ko'rish",
    "about-title":"Men haqimda","about-text":"Men zamonaviy va chiroyli veb-saytlar yaratishni yaxshi ko'raman.",
    "projects-title":"Mening Loyihalarim","services-title":"Xizmatlar","testimonials-title":"Fikrlar",
    "blog-title":"Blog","blog-text":"Tez orada...","faq-title":"Savollar","faq-text":"Bu yerda tez-tez beriladigan savollar bo'ladi.",
    "contact-title":"Bog'lanish","contact-btn":"Yuborish"
  },
  ru: {
    "nav-home":"Главная","nav-about":"Обо мне","nav-projects":"Проекты","nav-services":"Услуги",
    "nav-testimonials":"Отзывы","nav-blog":"Блог","nav-faq":"Вопросы","nav-contact":"Контакты",
    "hero-title":"Привет, я <span class='typing'>Ваше имя</span> 💕",
    "hero-sub":"Frontend разработчик и дизайнер","hero-btn":"Посмотреть работы",
    "about-title":"Обо мне","about-text":"Я люблю создавать современные и красивые сайты.",
    "projects-title":"Мои проекты","services-title":"Услуги","testimonials-title":"Отзывы",
    "blog-title":"Блог","blog-text":"Скоро...","faq-title":"Вопросы","faq-text":"Здесь будут часто задаваемые вопросы.",
    "contact-title":"Связаться","contact-btn":"Отправить"
  },
  en: {
    "nav-home":"Home","nav-about":"About","nav-projects":"Projects","nav-services":"Services",
    "nav-testimonials":"Testimonials","nav-blog":"Blog","nav-faq":"FAQ","nav-contact":"Contact",
    "hero-title":"Hi, I'm <span class='typing'>Your Name</span> 💕",
    "hero-sub":"Frontend Developer & Creative Designer","hero-btn":"See My Work",
    "about-title":"About Me","about-text":"I love building modern and beautiful websites.",
    "projects-title":"My Projects","services-title":"Services","testimonials-title":"Testimonials",
    "blog-title":"Blog","blog-text":"Coming soon...","faq-title":"FAQ","faq-text":"Frequently asked questions appear here.",
    "contact-title":"Contact Me","contact-btn":"Send"
  }
};

document.querySelectorAll('.lang-switcher button').forEach(btn=>{
  btn.addEventListener('click', ()=> {
    const lang = btn.getAttribute('data-lang');
    document.querySelectorAll('[data-key]').forEach(el=>{
      const key = el.getAttribute('data-key');
      if (translations[lang] && translations[lang][key]) {
        el.innerHTML = translations[lang][key];
      }
    });
    // restart typing after language change
    // small delay to let DOM update
    setTimeout(()=>{ wIdx = 0; cIdx = 0; deleting = false; typeLoop(); }, 300);
  });
});



