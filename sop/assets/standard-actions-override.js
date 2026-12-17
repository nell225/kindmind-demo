/** @returns {import('@theme/theme-drawer').ThemeDrawer | null} */
const cartDrawer = () => document.querySelector('theme-drawer#cart-drawer');

async function openCart() {
  const drawer = cartDrawer();
  if (!drawer) return;
  await customElements.whenDefined('theme-drawer');
  if (!drawer.isOpen) drawer.open();
}

// Keep ordinary storefront links on the current page. Leave cart mutations,
// checkout forms and modified clicks to the browser.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest('a[href]');
  if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.hasAttribute('download')) return;
  if (link.origin !== location.origin || link.pathname.replace(/\/$/, '') !== Theme.routes.cart_url) return;
  if ([...link.searchParams.keys()].some((key) => !['preview_theme_id', 'preview_key', 'pb'].includes(key))) return;
  if (!cartDrawer()) return;
  event.preventDefault();
  openCart();
});

// Consume the deep link once. Refreshing the shop after dismissal keeps it closed.
async function openLinkedCart() {
  if (location.hash !== '#open-cart' || !cartDrawer()) return;
  await openCart();
  history.replaceState(history.state, '', location.pathname + location.search);
}
window.addEventListener('hashchange', openLinkedCart);
// In the theme editor /cart stays in its own template so the preview can select it.
if (cartDrawer()?.hasAttribute('data-open-on-load')) {
  openCart();
} else {
  openLinkedCart();
}

function init() {
  const actions = window.Shopify?.actions;
  if (!actions) return;

  actions.updateCart.configure({
    eventTarget: () => cartDrawer() ?? document,
  });

  actions.openCart.configure({ handler: openCart });
}

// Run immediately if the standard-actions bundle has already attached
// `Shopify.actions`; otherwise wait for DOMContentLoaded, which fires after
// all module scripts have executed regardless of document order.
if (window.Shopify?.actions) {
  init();
} else {
  document.addEventListener('DOMContentLoaded', init, { once: true });
}
