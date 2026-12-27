(() => {
  'use strict';

  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const header = document.getElementById('site-header');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const yearEl = document.getElementById('current-year');

  // 1. Dynamic copyright year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Theme persistence (light default, respects saved preference)
  const storedTheme = localStorage.getItem('portfolio-theme');
  if (storedTheme === 'dark' || storedTheme === 'light') {
    root.setAttribute('data-theme', storedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      themeToggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  // 3. Mobile navigation drawer
  const closeMobileMenu = () => {
    if (!mobileNav || !mobileMenuBtn) return;
    mobileNav.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  };

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  // 4. Sticky header border + back-to-top visibility + active nav link
  const navLinks = Array.from(document.querySelectorAll('.nav-links a, .mobile-nav a'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const handleScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', y > 420);

    let activeId = '';
    const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 24;
    if (atBottom && sections.length > 0) {
      activeId = sections[sections.length - 1].id;
    } else {
      for (const section of sections) {
        const top = section.offsetTop - 130;
        if (y >= top) activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${activeId}`);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 5. Project filter tabs
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const engineeringGroup = document.getElementById('engineering-projects-group');
  const deliveryGroup = document.getElementById('delivery-systems-group');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      if (engineeringGroup && deliveryGroup) {
        engineeringGroup.classList.toggle('hidden-group', filter === 'delivery');
        deliveryGroup.classList.toggle('hidden-group', filter === 'engineering');
      }
    });
  });

  // 6. Copy to clipboard buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      btn.textContent = 'Copied';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('copied');
      }, 1800);
    });
  });

  // 7. Scroll reveal animation
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 8. Print / Save CV trigger (reveal all sections before printing)
  const revealAll = () => revealItems.forEach((el) => el.classList.add('is-visible'));
  window.addEventListener('beforeprint', revealAll);

  const printBtn = document.getElementById('print-cv-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      revealAll();
      window.print();
    });
  }
})();
