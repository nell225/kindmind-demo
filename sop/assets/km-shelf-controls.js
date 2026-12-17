// The theme handles swiping, button clicks, slide announcements and active boundaries.
const shelfSelector = '.shopify-section[id$="__sets"] slideshow-component.resource-list__carousel';
function enableKeyboard(root) {
  const carousel = root.querySelector(shelfSelector);
  const strip = carousel?.querySelector(':scope > slideshow-container > slideshow-slides');
  if (!strip || strip.hasAttribute('data-keyboard-shelf')) return;
  strip.dataset.keyboardShelf = '';
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', 'Featured play sets');
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.matches('input, select, textarea')) return;
    const steps = { ArrowLeft:'previous', ArrowRight:'next' };
    const step = steps[event.key];
    if (step) {
      event.preventDefault();
      carousel[step]?.();
    }
  });
}
enableKeyboard(document);
document.addEventListener('shopify:section:load', () => enableKeyboard(document));
