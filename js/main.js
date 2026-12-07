(() => {
  'use strict';

  const doc = document.documentElement;
  doc.classList.add('js');

  const header = document.querySelector('.site-header');
  const callbar = document.querySelector('.callbar');
  const contacts = document.getElementById('contacts');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;

  function updateOnScroll() {
    ticking = false;
    const y = window.scrollY;

    if (header) header.classList.toggle('is-scrolled', y > 48);

    if (navLinks.length && sections.length) {
      let current = sections[0];
      const probe = y + 140;
      for (const section of sections) {
        if (section.offsetTop <= probe) current = section;
      }
      for (const link of navLinks) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + current.id);
      }
    }

    if (callbar) {
      const contactsTop = contacts ? contacts.getBoundingClientRect().top : Infinity;
      const visible = y > 240 && contactsTop > window.innerHeight - 40;
      callbar.classList.toggle('is-visible', visible);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateOnScroll();

  /* Мобильное меню */
  const menu = document.getElementById('mobile-menu');
  const openButton = document.querySelector('.menu-toggle');
  const closeButton = menu ? menu.querySelector('.mobile-menu__close') : null;
  let lastFocused = null;

  function getFocusable() {
    if (!menu) return [];
    return Array.from(menu.querySelectorAll('a[href], button:not([disabled])'))
      .filter((el) => el.offsetParent !== null);
  }

  function onMenuKeydown(event) {
    if (!menu) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = getFocusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openMenu() {
    if (!menu || !openButton) return;
    lastFocused = document.activeElement;
    menu.hidden = false;
    document.body.classList.add('menu-open');
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
    openButton.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', onMenuKeydown);
    if (closeButton) closeButton.focus();
  }

  function closeMenu(restoreFocus) {
    if (!menu || !openButton) return;
    if (menu.hidden) return;
    menu.hidden = true;
    document.body.classList.remove('menu-open');
    document.body.style.paddingRight = '';
    openButton.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onMenuKeydown);
    if (restoreFocus) {
      const target = lastFocused && document.contains(lastFocused) ? lastFocused : openButton;
      target.focus();
    }
  }

  if (menu && openButton) {
    openButton.addEventListener('click', () => {
      if (menu.hidden) openMenu();
      else closeMenu(true);
    });
    if (closeButton) closeButton.addEventListener('click', () => closeMenu(true));

    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const hash = link.getAttribute('href');
        const target = hash && hash.length > 1 ? document.querySelector(hash) : null;
        closeMenu(false);
        if (!target) return;
        event.preventDefault();
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', hash);
      });
    });

    window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
      if (event.matches) closeMenu(false);
    });
  }

  /* Мягкое появление первых блоков */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (reveals.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach((el) => observer.observe(el));
    }
  }
})();
