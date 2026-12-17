const key = 'kindmind.family-gift-list.v1';
const change = 'kindmind:gift-list-change';
const sharedParam = 'km_gifts';
const maxItems = 40;
let memory = [];
let persistent = true;

function clean(items) {
  return [...new Set((Array.isArray(items) ? items : []).filter(item => typeof item === 'string' && /^[a-z0-9-]{1,160}$/.test(item)))].slice(0, maxItems);
}

function read() {
  if (persistent) {
    try { memory = clean(JSON.parse(localStorage.getItem(key) || '[]')); }
    catch { persistent = false; }
  }
  return memory;
}

function write(items) {
  memory = clean(items);
  if (persistent) {
    try { localStorage.setItem(key, JSON.stringify(memory)); }
    catch { persistent = false; }
  }
  window.dispatchEvent(new Event(change));
}

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) window.dispatchEvent(new Event(change));
});

class GiftSave extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    const button = this.querySelector('button');
    if (!button) return;
    this.abort = new AbortController();
    const options = { signal: this.abort.signal };
    const handle = this.dataset.handle;
    const render = () => {
      const items = read();
      const saved = items.includes(handle);
      button.hidden = false;
      button.disabled = !saved && items.length >= maxItems;
      const label = saved ? 'Remove from gift list' : (button.disabled ? 'Gift list is full' : 'Save to gift list');
      if (!button.classList.contains('km-heart')) button.textContent = label;
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', label + ' · ' + this.dataset.name);
    };
    button.addEventListener('click', () => {
      const items = read();
      write(items.includes(handle) ? items.filter(item => item !== handle) : [...items, handle]);
    }, options);
    window.addEventListener(change, render, options);
    render();
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.abort = null;
  }
}

class GiftList extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const options = { signal: this.abort.signal };
    this.catalog = new Map([...this.closest('[data-gift-tools]').querySelectorAll('template[data-gift-item]')]
      .map(item => [item.dataset.giftItem, item]));
    const params = new URL(location.href).searchParams;
    this.shared = params.has(sharedParam) ? clean(params.get(sharedParam).split(',')) : null;
    this.feedback = this.querySelector('[data-feedback]');
    this.querySelector('[data-list-items]').addEventListener('click', event => {
      const button = event.target.closest('[data-remove-gift]');
      if (button && !this.shared) write(read().filter(handle => handle !== button.dataset.removeGift));
    }, options);
    this.querySelector('[data-import]').addEventListener('click', () => {
      const items = read();
      const wanted = this.shared.filter(handle => this.catalog.has(handle));
      write([...items, ...wanted]);
      this.feedback.textContent = wanted.every(item => read().includes(item))
        ? 'These gifts are now on your own list.' : 'Your list holds up to ' + maxItems + ' gifts. Remove a gift to make room.';
    }, options);
    const openFromLink = () => { if (location.hash === '#gift-list') this.querySelector('details').open = true; };
    window.addEventListener('hashchange', openFromLink, options);
    window.addEventListener(change, () => this.render(), options);
    openFromLink();
    this.render();
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.abort = null;
  }

  render() {
    const items = this.shared || read();
    const visible = items.filter(handle => this.catalog.has(handle));
    const shared = this.shared !== null;
    const shelf = this.querySelector('[data-list-items]');
    const focused = shelf.contains(document.activeElement) ? [...shelf.children].indexOf(document.activeElement.closest('article')) : -1;
    shelf.replaceChildren();
    this.feedback.textContent = '';
    this.querySelector('[data-list-title]').textContent = shared ? 'A gift list shared with you' : 'Your gift list';
    let info;
    if (shared) info = 'Save these gifts to your own list.';
    else if (!items.length) info = 'Tap the heart on a toy to save it here.';
    else info = persistent ? 'Saved in this browser.' : 'Saved for this visit only.';
    if (items.length > visible.length) info += ' Some gifts are no longer listed here.';
    if (shared && !items.length) info = 'This shared link contains no gifts.';
    this.querySelector('[data-list-intro]').textContent = info;
    for (const handle of visible) {
      const template = this.catalog.get(handle);
      const card = template.content.cloneNode(true);
      card.querySelector('.quick-add__button--add')?.setAttribute('aria-label', 'Add ' + template.dataset.title + ' to cart');
      if (shared) card.querySelector('[data-remove-gift]')?.remove();
      shelf.append(card);
    }
    this.querySelector('.km-gift-buttons').hidden = !shared;
    this.querySelector('[data-import]').hidden = !shared || !visible.length;
    if (focused !== -1) {
      const next = shelf.children[Math.min(focused, shelf.children.length - 1)]?.querySelector('[data-remove-gift]');
      (next || this.querySelector('summary')).focus();
    }
  }
}

if (!customElements.get('km-gift-save')) customElements.define('km-gift-save', GiftSave);
if (!customElements.get('km-gift-list')) customElements.define('km-gift-list', GiftList);
