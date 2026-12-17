import { Component } from '@theme/component';
import { onAnimationEnd } from '@theme/utilities';
import { StandardEvents, CartLinesUpdateEvent } from '@shopify/events';

/**
 * Reuse the decoded image. Even an identical URL can take another round trip in a preview.
 * @param {Element | null} photo
 * @param {number} size
 * @param {Element} bag
 * @param {string | undefined} fallback
 */
function flightImage(photo, size, bag, fallback) {
  if (photo instanceof HTMLImageElement && photo.naturalWidth && photo.naturalHeight) {
    const canvas = document.createElement('canvas');
    const side = Math.ceil(size * Math.min(window.devicePixelRatio || 1, 2));
    canvas.width = canvas.height = side;
    const context = canvas.getContext('2d');
    if (context) {
      const ratio = side / Math.max(photo.naturalWidth, photo.naturalHeight);
      const width = photo.naturalWidth * ratio;
      const height = photo.naturalHeight * ratio;
      context.drawImage(photo, (side - width) / 2, (side - height) / 2, width, height);
      return canvas;
    }
  }

  // For a lazy photo still loading, show the bag until the thumbnail is ready.
  const placeholder = document.createElement('span');
  const icon = bag.querySelector('svg');
  if (icon) placeholder.append(icon.cloneNode(true));
  if (fallback) {
    const image = new Image();
    image.alt = '';
    image.onload = () => placeholder.replaceChildren(image);
    image.src = fallback;
  }
  return placeholder;
}

/**
 * A custom element that displays a cart icon.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} cartBubble - The cart bubble element.
 * @property {HTMLElement} cartBubbleText - The cart bubble text element.
 * @property {HTMLElement} cartBubbleCount - The cart bubble count element.
 *
 * @extends {Component<Refs>}
 */
class CartIcon extends Component {
  requiredRefs = ['cartBubble', 'cartBubbleText', 'cartBubbleCount'];

  /** @type {AbortController | null} */
  #historyCartController = null;

  /** @type {number} */
  #cartRenderRevision = 0;

  /** @type {number} */
  get currentCartCount() {
    return parseInt(this.refs.cartBubbleCount.textContent ?? '0', 10);
  }

  set currentCartCount(value) {
    this.refs.cartBubbleCount.textContent = value < 100 ? String(value) : '';
  }

  connectedCallback() {
    super.connectedCallback();

    document.addEventListener(StandardEvents.cartLinesUpdate, this.onCartUpdate);
    window.addEventListener('pageshow', this.onPageShow);
    this.ensureCartBubbleIsCorrect();

    // A full history reload can emit pageshow before this module upgrades the element.
    if (CartIcon.#getNavigationType() === 'back_forward') {
      this.#reconcileHistoryCart();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    document.removeEventListener(StandardEvents.cartLinesUpdate, this.onCartUpdate);
    window.removeEventListener('pageshow', this.onPageShow);
    this.#historyCartController?.abort();
    this.#historyCartController = null;
  }

  /**
   * Handles the page show event when the page is restored from cache.
   * @param {PageTransitionEvent} event - The page show event.
   */
  onPageShow = async (event) => {
    if (!event.persisted) return;

    await this.#reconcileHistoryCart();
  };

  /**
   * Start at the product's current position, or at Add if its image has scrolled away.
   * @param {HTMLElement} control
   */
  flyPackshot(control) {
    const bag = this.closest('.km-cart-link');
    const card = control.closest('[data-km-quick-add], .km-pdp');
    if (!bag || !card || !bag.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const photo = card.querySelector('.km-shelf-photo__link img, .km-gift-card__picture img, .km-related-card__art img')
      || card.querySelector('.product-information__media slideshow-slide[aria-hidden="false"] .product-media__image')
      || card.querySelector('.product-information__media .product-media__image');
    const target = bag.getBoundingClientRect();
    if (!target.width) return;
    const rect = photo?.getBoundingClientRect();
    const visible = rect?.width && rect.left < innerWidth && rect.right > 0
      && rect.top + rect.height / 2 > target.bottom + 48 && rect.top + rect.height / 2 < innerHeight;
    const source = visible ? rect : control.querySelector('button')?.getBoundingClientRect();
    if (!source?.width) return;

    const size = Math.min(108, Math.max(64, source.width * .52));
    const x = source.left + source.width / 2 - size / 2;
    // Leave the checkmark visible when the button is the launch point.
    const y = visible ? source.top + (source.height - size) / 2 : Math.max(target.bottom, source.top - size * .88);
    const dx = target.left + target.width / 2 - size / 2 - x;
    const dy = target.top + target.height / 2 - size / 2 - y;
    const lift = Math.min(106, Math.abs(dy) * .225);
    const bend = Math.min(64, Math.max(0, x * .5));
    const pack = flightImage(photo, size, bag, control.dataset.productVariantMedia);
    pack.setAttribute('aria-hidden', 'true');
    pack.className = 'km-cart-flight';
    pack.style.width = pack.style.height = size + 'px';

    const path = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const arc = 4 * t * (1 - t);
      const left = x + dx * t - bend * arc;
      const top = y + dy * t - lift * arc;
      return {
        transform: `translate3d(${left}px,${top}px,0) rotate(${-11 * arc}deg) scale(${1 - .86 * t * t})`,
        opacity: Math.min(1, .82 + t * 3, (1 - t) * 11),
      };
    });
    document.body.append(pack);
    const flight = pack.animate(path, { duration: 440, easing: 'cubic-bezier(.22,.42,.47,1)', fill: 'both' });
    flight.onfinish = flight.oncancel = () => pack.remove();
    return flight;
  }

  /** @param {CartLinesUpdateEvent} event */
  onCartUpdate = (event) => {
    const card = event.action === 'add' && event.target instanceof Element
      ? event.target.closest('[data-km-quick-add], .km-pdp') : null;
    event.promise
      ?.then(({ cart, detail }) => {
        if (!detail?.didError) return this.updateCount(cart?.totalQuantity ?? detail?.itemCount ?? 0, card);
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') console.warn('[cart-icon] Event promise rejected:', error);
      });
  };

  /**
   * Both the store and local preview use the confirmed total, never an optimistic +1.
   * @param {number} itemCount
   * @param {Element | null} [card]
   */
  async updateCount(itemCount, card = null) {
    ++this.#cartRenderRevision;
    this.#historyCartController?.abort();
    CartIcon.#rememberCount(itemCount);
    const bag = this.closest('.km-cart-link');
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || !bag || !card || !bag.animate) return this.renderCartBubble(itemCount, animate && !bag);

    const previous = this.currentCartCount;
    this.renderCartBubble(itemCount, false);
    const badge = this.refs.cartBubbleCount;
    if (itemCount < 100 && Number.isFinite(previous)) {
      const digit = document.createElement('span');
      digit.className = 'km-cart-digit';
      digit.dataset.previous = String(previous);
      digit.textContent = String(itemCount);
      badge.replaceChildren(digit);
    }
    badge.animate(
      [{ transform: 'scale(.85)' }, { transform: 'scale(1.24)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }],
      { duration: 370, easing: 'ease-out' }
    );
  }

  /**
   * Renders the cart bubble.
   * @param {number} itemCount - The absolute number of items in the cart.
   * @param {boolean} [animate=true] - Whether to animate the bubble.
   */
  renderCartBubble = async (itemCount, animate = true) => {
    this.refs.cartBubbleCount.classList.toggle('hidden', itemCount === 0);
    this.refs.cartBubble.classList.toggle('visually-hidden', itemCount === 0);

    this.currentCartCount = itemCount;

    this.classList.toggle('header-actions__cart-icon--has-cart', itemCount > 0);

    if (!animate || itemCount === 0) return;

    // Ensure element is visible before starting animation
    // Use requestAnimationFrame to ensure the browser sees the state change
    await new Promise((resolve) => requestAnimationFrame(resolve));

    this.refs.cartBubble.classList.add('cart-bubble--animating');
    await onAnimationEnd(this.refs.cartBubbleText);

    this.refs.cartBubble.classList.remove('cart-bubble--animating');
  };

  /** @param {number} itemCount */
  static #rememberCount(itemCount) {
    sessionStorage.setItem('cart-count', JSON.stringify({ value: String(itemCount), timestamp: Date.now() }));
  }

  /**
   * Checks if the cart count is correct.
   */
  ensureCartBubbleIsCorrect = () => {
    // Ensure refs are available
    if (!this.refs.cartBubbleCount) return;

    const sessionStorageCount = sessionStorage.getItem('cart-count');

    // If no session storage data, nothing to check
    if (sessionStorageCount === null) return;

    const visibleCount = this.refs.cartBubbleCount.textContent;

    try {
      const { value, timestamp } = JSON.parse(sessionStorageCount);

      // Check if the stored count matches what's visible
      if (value === visibleCount) return;

      // Only update if timestamp is recent (within 10 seconds)
      if (Date.now() - timestamp < 10000) {
        const count = parseInt(value, 10);

        if (count >= 0) {
          this.renderCartBubble(count, false);
        }
      }
    } catch (_) {
      // no-op
    }
  };

  /**
   * Reconciles history-restored markup with the authoritative cart response.
   */
  #reconcileHistoryCart = async () => {
    this.#historyCartController?.abort();
    const controller = new AbortController();
    const cartRenderRevision = this.#cartRenderRevision;
    this.#historyCartController = controller;

    try {
      const response = await fetch(`${Theme.routes.cart_url}.json`, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (controller.signal.aborted || this.#historyCartController !== controller) return;
      if (!response.ok) throw new Error(`Cart request failed with status ${response.status}`);

      const cart = await response.json();
      if (controller.signal.aborted || this.#historyCartController !== controller) return;

      const itemCount = cart?.item_count;
      if (!Number.isInteger(itemCount) || itemCount < 0) throw new Error('Cart response has an invalid item count');
      if (this.#cartRenderRevision !== cartRenderRevision) return;

      this.#cartRenderRevision += 1;
      CartIcon.#rememberCount(itemCount);
      await this.renderCartBubble(itemCount, false);
    } catch (error) {
      if (error?.name !== 'AbortError') console.warn('[cart-icon] History reconciliation failed:', error);
    } finally {
      if (this.#historyCartController === controller) this.#historyCartController = null;
    }
  };

  /**
   * Narrows a performance entry before reading its navigation type.
   * @param {PerformanceEntry | undefined} entry
   * @returns {entry is PerformanceNavigationTiming}
   */
  static #isNavigationTiming(entry) {
    return entry?.entryType === 'navigation';
  }

  /**
   * Returns the current document's navigation type.
   */
  static #getNavigationType() {
    const navigationEntry = globalThis.performance?.getEntriesByType?.('navigation')[0];
    return CartIcon.#isNavigationTiming(navigationEntry) ? navigationEntry.type : undefined;
  }
}

if (!customElements.get('cart-icon')) {
  customElements.define('cart-icon', CartIcon);
}
