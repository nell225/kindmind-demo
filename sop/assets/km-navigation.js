function bindNavigation(header) {
  if (header.dataset.kmBound) return;
  header.dataset.kmBound = 'true';
  const measureHeader = () => document.documentElement.style.setProperty('--km-sticky-height', header.offsetHeight + 'px');
  measureHeader();
  const observer = new ResizeObserver(measureHeader);
  observer.observe(header);
  header.closest('.shopify-section')?.addEventListener('shopify:section:unload', () => observer.disconnect(), { once: true });
  const disclosures = [...header.querySelectorAll('details')];
  for (const detail of disclosures) {
    detail.addEventListener('toggle', () => {
      for (const other of disclosures) {
        if (detail.open && !detail.contains(other) && !other.contains(detail)) other.open = false;
        if (!detail.open && other !== detail && detail.contains(other)) other.open = false;
      }
    });
  }
  // Focus during the opening tap so touch keyboards can open on the same gesture.
  const search = header.querySelector('.km-search');
  search?.querySelector('summary').addEventListener('click', event => {
    if (search.open) return;
    event.preventDefault();
    search.open = true;
    const field = search.querySelector('input[type=search]');
    field.focus({ preventScroll: true });
    field.select();
  });
  header.addEventListener('keydown', event => {
    const open = event.target.closest('details[open]');
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      open.open = false;
      open.querySelector('summary').focus({ preventScroll: true });
    }
  });
  header.addEventListener('focusout', event => {
    if (!event.relatedTarget) return;
    // Keep drawer rows still while a neighboring entry receives the next press.
    const drawer = event.target.closest('.km-mobile-nav');
    if (drawer?.contains(event.relatedTarget)) return;
    for (const detail of disclosures) {
      if (detail.open && detail.contains(event.target) && !detail.contains(event.relatedTarget)) detail.open = false;
    }
  });
  header.addEventListener('click', event => {
    if (event.target.closest('.km-menu-dismiss')) {
      const menu = header.querySelector('.km-mobile-nav');
      menu.open = false;
      menu.querySelector('summary').focus();
      return;
    }
    if (event.target.closest('a')) disclosures.forEach(detail => { detail.open = false; });
  });
}
if (!window.kindMindMenuBound) {
  window.kindMindMenuBound = true;
  document.addEventListener('click', event => {
    document.querySelectorAll('[data-km-navigation] details[open]').forEach(detail => {
      if (!detail.contains(event.target)) detail.open = false;
    });
  });
  document.addEventListener('shopify:section:load', event => event.target.querySelectorAll('[data-km-navigation]').forEach(bindNavigation));
}
document.querySelectorAll('[data-km-navigation]').forEach(bindNavigation);
