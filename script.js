class Carousel {
  constructor(root) {
    this.root = root;
    this.track = root.querySelector('.carousel-slides');
    this.slides = Array.from(root.querySelectorAll('.carousel-slide'));
    this.prevBtn = root.querySelector('[data-action="prev"]');
    this.nextBtn = root.querySelector('[data-action="next"]');
    this.dotsWrap = root.querySelector('.dots');
    this.index = 0;
    this.timer = null;
    this.interval = 8000;
    this.boundKey = (e) => this.onKey(e);
    this.init();
  }

  init() {
    if (!this.track || this.slides.length === 0) return;
    this.renderDots();
    this.update();
    this.prevBtn?.addEventListener('click', () => this.goTo(this.index - 1));
    this.nextBtn?.addEventListener('click', () => this.goTo(this.index + 1));
    this.root.addEventListener('mouseenter', () => this.stopAutoplay());
    this.root.addEventListener('mouseleave', () => this.startAutoplay());
    this.root.addEventListener('keydown', this.boundKey);
    this.startAutoplay();
  }

  renderDots() {
    this.dotsWrap.innerHTML = '';
    this.slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Aller à l'image ${i + 1}`);
      dot.addEventListener('click', () => this.goTo(i));
      this.dotsWrap.appendChild(dot);
    });
  }

  goTo(i) {
    this.index = (i + this.slides.length) % this.slides.length;
    this.update();
  }

  update() {
    this.track.style.transform = `translateX(-${this.index * 100}%)`;
    this.dotsWrap.querySelectorAll('.dot').forEach((dot, i) => dot.classList.toggle('active', i === this.index));
  }

  onKey(e) {
    if (e.key === 'ArrowLeft') this.goTo(this.index - 1);
    if (e.key === 'ArrowRight') this.goTo(this.index + 1);
  }

  startAutoplay() {
    this.stopAutoplay();
    this.timer = setInterval(() => this.goTo(this.index + 1), this.interval);
  }

  stopAutoplay() {
    if (this.timer) clearInterval(this.timer);
  }

  destroy() {
    this.stopAutoplay();
    this.root.removeEventListener('keydown', this.boundKey);
  }
}

class BaticonfortApp {
  constructor() {
    this.header = document.querySelector('.site-header');
    this.menuBtn = document.querySelector('.menu-toggle');
    this.navLinks = document.querySelector('.nav-links');
    this.backBtn = document.querySelector('.back-to-top');
    this.notification = document.querySelector('.notification');
    this.modals = { root: document.querySelector('.modal') };
    this.carousels = [];
    this.lastScrollY = 0;
    this.currentGallery = [];
    this.currentIndex = 0;
    this.init();
  }

  init() {
    this.handleActiveNav();
    this.initMobileMenu();
    this.initScrollEffects();
    this.initBackToTop();
    this.initFadeIn();
    this.initCounters();
    this.initFilters();
    this.initCarousels();
    this.initModal();
    this.initContactForm();
    this.initImageFallbacks();
  }

  handleActiveNav() {
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach((a) => {
      const isActive = a.getAttribute('href') === page;
      a.classList.toggle('active', isActive);
      if (isActive) a.setAttribute('aria-current', 'page');
    });
  }

  initMobileMenu() {
    if (!this.menuBtn || !this.navLinks) return;
    this.menuBtn.addEventListener('click', () => this.navLinks.classList.toggle('open'));
    this.navLinks.addEventListener('click', (e) => {
      if (e.target.matches('a')) this.navLinks.classList.remove('open');
    });
    document.addEventListener('click', (e) => {
      if (!this.navLinks.contains(e.target) && !this.menuBtn.contains(e.target)) this.navLinks.classList.remove('open');
    });
  }

  initScrollEffects() {
    const onScroll = () => {
      const y = window.scrollY;
      this.header?.classList.toggle('scrolled', y > 100);
      if (y > this.lastScrollY && y > 180) this.header?.classList.add('hidden');
      else this.header?.classList.remove('hidden');
      this.lastScrollY = y;
    };
    window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  }

  initBackToTop() {
    if (!this.backBtn) return;
    window.addEventListener('scroll', () => this.backBtn.classList.toggle('visible', window.scrollY > 500), { passive: true });
    this.backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  initFadeIn() {
    const elements = document.querySelectorAll('.fade-in');
    if (!elements.length) return;
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    elements.forEach((el) => io.observe(el));
  }

  initCounters() {
    const counterWrap = document.querySelector('[data-counters]');
    if (!counterWrap) return;
    const counters = counterWrap.querySelectorAll('[data-target]');
    const run = () => counters.forEach((counter) => {
      const target = Number(counter.dataset.target);
      const plus = counter.dataset.plus || '';
      let current = 0;
      const step = Math.ceil(target / 45);
      const tick = () => {
        current = Math.min(target, current + step);
        counter.textContent = `${current}${plus}`;
        if (current < target) requestAnimationFrame(tick);
      };
      tick();
    });
    const io = new IntersectionObserver((entries, observer) => {
      if (entries[0].isIntersecting) {
        run();
        observer.disconnect();
      }
    });
    io.observe(counterWrap);
  }

  initFilters() {
    const level1 = document.querySelectorAll('[data-media-filter]');
    const views = document.querySelectorAll('.media-view');
    level1.forEach((btn) => btn.addEventListener('click', () => {
      level1.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.mediaFilter;
      views.forEach((v) => v.classList.toggle('active', v.id === target));
    }));

    const level2 = document.querySelectorAll('[data-category-filter]');
    level2.forEach((btn) => btn.addEventListener('click', () => {
      level2.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.categoryFilter;
      document.querySelectorAll('[data-category]').forEach((el) => {
        const show = cat === 'all' || el.dataset.category === cat;
        el.style.display = show ? '' : 'none';
      });
    }));
  }

  initCarousels() {
    document.querySelectorAll('.carousel').forEach((item) => {
      this.carousels.push(new Carousel(item));
    });
  }

  initModal() {
    const modal = this.modals.root;
    if (!modal) return;
    const image = modal.querySelector('img');
    const closeBtn = modal.querySelector('.modal-close');
    const prev = modal.querySelector('.modal-nav.prev');
    const next = modal.querySelector('.modal-nav.next');

    document.addEventListener('click', (e) => {
      const img = e.target.closest('.carousel-slide img');
      if (!img) return;
      const group = img.closest('[data-gallery]');
      this.currentGallery = Array.from(group.querySelectorAll('.carousel-slide img'));
      this.currentIndex = this.currentGallery.findIndex((x) => x === img);
      this.openModal(image);
    });

    closeBtn?.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    prev?.addEventListener('click', () => this.moveModal(-1, image));
    next?.addEventListener('click', () => this.moveModal(1, image));

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') modal.classList.remove('open');
      if (e.key === 'ArrowLeft') this.moveModal(-1, image);
      if (e.key === 'ArrowRight') this.moveModal(1, image);
    });
  }

  openModal(imageEl) {
    const modal = this.modals.root;
    if (!this.currentGallery.length) return;
    imageEl.src = this.currentGallery[this.currentIndex].src;
    imageEl.alt = this.currentGallery[this.currentIndex].alt;
    modal.classList.add('open');
  }

  moveModal(step, imageEl) {
    if (!this.currentGallery.length) return;
    this.currentIndex = (this.currentIndex + step + this.currentGallery.length) % this.currentGallery.length;
    imageEl.src = this.currentGallery[this.currentIndex].src;
    imageEl.alt = this.currentGallery[this.currentIndex].alt;
  }

  initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;
    const submitBtn = form.querySelector('button[type="submit"]');
    const validators = {
      nom: (v) => v.trim().length >= 2 || 'Nom requis (2 caractères min).',
      email: (v) => /^\S+@\S+\.\S+$/.test(v) || 'Email invalide.',
      telephone: (v) => /^\+?[\d\s.-]{10,}$/.test(v) || 'Téléphone invalide.',
      ville: (v) => v.trim().length >= 2 || 'Ville requise.',
      description: (v) => v.trim().length >= 10 || 'Description trop courte (10 caractères min).',
      consent: (_, field) => field.checked || 'Consentement obligatoire.'
    };

    const showError = (field, message = '') => {
      const error = form.querySelector(`[data-error-for="${field.name}"]`);
      if (error) error.textContent = message;
      field.setAttribute('aria-invalid', String(Boolean(message)));
    };

    form.addEventListener('input', (e) => {
      const field = e.target;
      const rule = validators[field.name];
      if (!rule) return;
      const result = rule(field.value, field);
      showError(field, result === true ? '' : result);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      Object.keys(validators).forEach((name) => {
        const field = form.elements[name];
        const result = validators[name](field.value, field);
        showError(field, result === true ? '' : result);
        if (result !== true) valid = false;
      });
      if (!valid) return this.toast('Merci de corriger les erreurs.', false);

      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi...';
      const data = new FormData(form);
      const subject = encodeURIComponent(`Demande de devis - ${data.get('typeTravaux')}`);
      const body = encodeURIComponent(
        `Nom: ${data.get('nom')}\nEmail: ${data.get('email')}\nTéléphone: ${data.get('telephone')}\nVille: ${data.get('ville')}\nType: ${data.get('typeTravaux')}\nSurface: ${data.get('surface')}\n\nDescription:\n${data.get('description')}`
      );
      const link = `mailto:bati_confort@outlook.fr?subject=${subject}&body=${body}`;
      this.toast('Formulaire validé. Ouverture du client mail...');
      setTimeout(() => {
        window.location.href = link;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma demande';
      }, 700);
    });
  }

  toast(msg, ok = true) {
    if (!this.notification) return;
    this.notification.textContent = msg;
    this.notification.className = `notification ${ok ? 'success' : 'error'}`;
    this.notification.style.display = 'block';
    setTimeout(() => (this.notification.style.display = 'none'), 3200);
  }

  initImageFallbacks() {
    const fallbackSvg = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><rect fill='#d9e3ef' width='100%' height='100%'/><text x='50%' y='50%' fill='#355070' font-size='28' text-anchor='middle' dominant-baseline='middle'>Image indisponible</text></svg>`)}`;
    document.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        img.src = fallbackSvg;
        img.alt = 'Image indisponible';
      }, { once: true });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new BaticonfortApp());
