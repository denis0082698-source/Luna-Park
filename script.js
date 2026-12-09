(() => {
  document.documentElement.classList.add('js');

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const navItems = [...document.querySelectorAll('.site-nav a')];
  const sectionLinks = navItems.filter((link) => link.getAttribute('href').startsWith('#'));
  const photoDialog = document.querySelector('.photo-dialog');
  const photoOpen = document.querySelector('[data-open-photo]');
  const photoClose = document.querySelector('[data-close-photo]');

  const closeMenu = (returnFocus = false) => {
    menuButton?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('is-open');
    const label = menuButton?.querySelector('.menu-toggle__label');
    if (label) label.textContent = 'Меню';
    if (returnFocus) menuButton?.focus();
  };

  menuButton?.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav?.classList.toggle('is-open', !expanded);
    const label = menuButton.querySelector('.menu-toggle__label');
    if (label) label.textContent = expanded ? 'Меню' : 'Закрыть';
  });

  navItems.forEach((link) => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });

  photoOpen?.addEventListener('click', () => photoDialog?.showModal());
  photoClose?.addEventListener('click', () => photoDialog?.close());
  photoDialog?.addEventListener('click', (event) => {
    if (event.target === photoDialog) photoDialog.close();
  });

  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const heroPhotoImage = document.querySelector('.hero__photo img');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hero && heroPhotoImage && hasFinePointer && !reduceMotion) {
    let pointerFrame = 0;
    let pointerPoint = null;

    const applyPointerShift = () => {
      pointerFrame = 0;
      if (!pointerPoint) return;
      const { x, y } = pointerPoint;
      heroPhotoImage.style.setProperty('--photo-x', `${(-x * 6).toFixed(1)}px`);
      heroPhotoImage.style.setProperty('--photo-y', `${(-y * 6).toFixed(1)}px`);
      hero.style.setProperty('--title-shift-x', `${(x * 4).toFixed(1)}px`);
      hero.style.setProperty('--title-shift-y', `${(y * 4).toFixed(1)}px`);
    };

    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      pointerPoint = {
        x: Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2)),
      };
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointerShift);
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      pointerPoint = null;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      heroPhotoImage.style.removeProperty('--photo-x');
      heroPhotoImage.style.removeProperty('--photo-y');
      hero.style.removeProperty('--title-shift-x');
      hero.style.removeProperty('--title-shift-y');
    });
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
