// Family build cards stay on this device. Only the Shopify contact form submits to the shop.
const databaseName = 'kindmind-family-build-cards';
const storeName = 'cards';

function openAlbum() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
    request.onblocked = () => reject(new Error('Album unavailable'));
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

function useAlbum(database, mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

function jpeg(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error('Image conversion failed'));
  }, 'image/jpeg', .87));
}

function wrapText(context, text, maximumWidth) {
  const lines = [];
  let current = '';
  for (const token of text.split(/\s+/u)) {
    if (current && context.measureText(current + ' ' + token).width > maximumWidth) {
      lines.push(current);
      current = '';
    }
    if (current) current += ' ';
    for (const character of token) {
      if (current && context.measureText(current + character).width > maximumWidth) {
        lines.push(current);
        current = '';
      }
      current += character;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function buildCard(image, title, story) {
  // Redraw pixels into a new image so the saved and shared files omit original photo metadata.
  const photoCanvas = document.createElement('canvas');
  const scale = Math.min(1, 1150 / Math.max(image.naturalWidth, image.naturalHeight));
  photoCanvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  photoCanvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const photoContext = photoCanvas.getContext('2d');
  photoContext.fillStyle = '#fff';
  photoContext.fillRect(0, 0, photoCanvas.width, photoCanvas.height);
  photoContext.drawImage(image, 0, 0, photoCanvas.width, photoCanvas.height);

  const cardCanvas = document.createElement('canvas');
  const width = 900;
  const padding = 40;
  const maximum = width - 2 * padding;
  const areaHeight = Math.min(760, Math.max(350, width * photoCanvas.height / photoCanvas.width));
  cardCanvas.width = width;
  const context = cardCanvas.getContext('2d');
  context.font = '700 38px sans-serif';
  const titleLines = wrapText(context, title, maximum);
  context.font = '400 25px sans-serif';
  const storyLines = wrapText(context, story, maximum);
  cardCanvas.height = Math.ceil(areaHeight + 100 + titleLines.length * 46 + storyLines.length * 34);
  context.fillStyle = '#fff6d7';
  context.fillRect(0, 0, width, cardCanvas.height);
  context.fillStyle = '#e7f4ec';
  context.fillRect(0, 0, width, areaHeight);
  const fit = Math.min(width / photoCanvas.width, areaHeight / photoCanvas.height);
  const drawnWidth = photoCanvas.width * fit;
  const drawnHeight = photoCanvas.height * fit;
  context.drawImage(photoCanvas, (width - drawnWidth) / 2, (areaHeight - drawnHeight) / 2, drawnWidth, drawnHeight);
  context.fillStyle = '#111c4e';
  context.textBaseline = 'top';
  context.font = '700 38px sans-serif';
  let y = areaHeight + 22;
  for (const line of titleLines) { context.fillText(line, padding, y); y += 46; }
  context.font = '400 25px sans-serif';
  for (const line of storyLines) { context.fillText(line, padding, y); y += 34; }
  context.font = '600 18px sans-serif';
  context.fillText('KindMind  ·  Family build card', padding, y + 24);
  const [photo, card] = await Promise.all([jpeg(photoCanvas), jpeg(cardCanvas)]);
  return { id: crypto.randomUUID(), date: Date.now(), title, story, photo, card };
}

class FamilyWorkshop extends HTMLElement {
  connectedCallback() {
    if (this.events) return;
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    this.form = this.querySelector('[data-composer]');
    this.photoInput = this.form.querySelector('[type=file]');
    this.preview = this.querySelector('[data-preview]');
    this.shelf = this.querySelector('[data-shelf]');
    this.saved = this.querySelector('[data-saved]');
    this.review = this.querySelector('#gallery-review');
    this.status = this.querySelector('[data-status]');
    this.cards = new Map();
    this.previewVersion = 0;
    this.form.addEventListener('submit', event => this.save(event), options);
    this.photoInput.addEventListener('change', () => this.pickPhoto(), options);
    this.form.elements.build_title.addEventListener('input', () => this.form.elements.build_title.setCustomValidity(''), options);
    this.saved.addEventListener('click', event => this.cardAction(event), options);
    this.form.hidden = false;
    if (this.review.querySelector('[data-errors],[data-sent]')) this.review.open = true;
    this.ready = this.restore(options.signal);
  }

  async restore(signal) {
    try {
      const database = await openAlbum();
      if (signal.aborted) { database.close(); return; }
      this.database = database;
      const cards = await useAlbum(database, 'readonly', store => store.getAll());
      if (!signal.aborted) cards.sort((a, b) => a.date - b.date).forEach(card => this.showCard(card));
    } catch {
      // Private browsing and limited storage can still use in-memory cards and downloads.
    }
  }

  disconnectedCallback() {
    this.events?.abort();
    this.events = null;
    this.clearPhoto();
    this.database?.close();
    this.database = null;
    for (const entry of this.cards.values()) this.release(entry);
    this.saved.replaceChildren();
  }

  clearPhoto() {
    this.previewVersion++;
    if (this.previewURL) URL.revokeObjectURL(this.previewURL);
    this.previewURL = '';
    this.photo = null;
    this.preview.removeAttribute('src');
    this.preview.hidden = true;
    this.querySelector('[data-prompt]').hidden = false;
    this.querySelector('[data-change]').hidden = true;
    this.photoInput.setCustomValidity('');
  }

  async pickPhoto() {
    this.clearPhoto();
    const file = this.photoInput.files[0];
    if (!file) return;
    const version = this.previewVersion;
    this.status.textContent = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.photoInput.setCustomValidity('Choose a JPG, PNG or WebP image.');
      this.status.textContent = this.photoInput.validationMessage;
      return;
    }
    this.previewURL = URL.createObjectURL(file);
    const source = new Image();
    source.src = this.previewURL;
    try {
      await source.decode();
      if (version !== this.previewVersion) return;
      this.photo = source;
      this.preview.src = source.src;
      this.preview.hidden = false;
      this.querySelector('[data-prompt]').hidden = true;
      this.querySelector('[data-change]').hidden = false;
    } catch {
      if (version !== this.previewVersion) return;
      this.clearPhoto();
      this.photoInput.setCustomValidity('This image could not be opened. Please choose another photo.');
      this.status.textContent = this.photoInput.validationMessage;
    }
  }

  async save(event) {
    event.preventDefault();
    const title = this.form.elements.build_title.value.trim();
    if (!title) {
      this.form.elements.build_title.setCustomValidity('Give your build a name.');
      this.form.reportValidity();
      return;
    }
    if (!this.photo) { this.status.textContent = 'Please wait for your photo preview before saving.'; return; }
    const button = this.form.querySelector('[type=submit]');
    if (button.disabled) return;
    const signal = this.events.signal;
    this.form.inert = true;
    button.disabled = true;
    try {
      const card = await buildCard(this.photo, title, this.form.elements.story.value.trim());
      await this.ready;
      if (signal.aborted) return;
      let persisted = false;
      if (this.database) {
        try { await useAlbum(this.database, 'readwrite', store => store.put(card)); persisted = true; }
        catch { /* A full or restricted album still permits sharing this card. */ }
      }
      if (signal.aborted) return;
      const node = this.showCard(card);
      this.form.reset();
      this.clearPhoto();
      this.status.textContent = persisted ? 'Your card is saved in this browser.' : 'Your card is ready for this visit. Download it to keep a copy.';
      node.querySelector('h3').focus();
    } catch {
      this.status.textContent = 'We couldn’t make a card from this photo. Try choosing a different picture.';
    } finally {
      this.form.inert = false;
      button.disabled = false;
    }
  }

  showCard(card) {
    const fragment = this.querySelector('[data-card-template]').content.cloneNode(true);
    const node = fragment.querySelector('article');
    const photoURL = URL.createObjectURL(card.photo);
    const cardURL = URL.createObjectURL(card.card);
    node.dataset.id = card.id;
    const heading = node.querySelector('[data-card-title]');
    heading.textContent = card.title;
    heading.tabIndex = -1;
    const story = node.querySelector('[data-card-story]');
    story.textContent = card.story;
    story.hidden = !card.story;
    const img = node.querySelector('[data-card-photo]');
    img.src = photoURL;
    img.alt = card.title;
    const filename = (card.title.replace(/[^\p{Letter}\p{Number} _-]/gu, '').trim() || 'KindMind build') + '.jpg';
    const file = new File([card.card], filename, { type: 'image/jpeg' });
    node.querySelector('[data-share]').hidden = !navigator.canShare?.({ files: [file] });
    const download = node.querySelector('[data-download]');
    download.href = cardURL;
    download.download = filename;
    this.cards.set(card.id, { card, file, photoURL, cardURL });
    this.saved.prepend(fragment);
    this.shelf.hidden = false;
    return node;
  }

  release(entry) { URL.revokeObjectURL(entry.photoURL); URL.revokeObjectURL(entry.cardURL); }

  async cardAction(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const node = button.closest('article');
    const entry = this.cards.get(node.dataset.id);
    if (!entry) return;
    if (button.hasAttribute('data-review')) {
      this.review.open = true;
      const form = this.review.querySelector('form');
      const title = form?.elements.namedItem('contact[Build title]');
      if (title) {
        title.value = entry.card.title;
        form.elements.namedItem('contact[body]').value = entry.card.story;
        form.elements.namedItem('contact[email]').focus();
      }
      this.review.scrollIntoView({ block: 'start' });
    } else if (button.hasAttribute('data-share')) {
      try { await navigator.share({ files: [entry.file], title: entry.card.title }); }
      catch (error) { if (error.name !== 'AbortError') this.status.textContent = 'Use Download card to save a copy for sharing.'; }
    } else if (button.hasAttribute('data-remove')) {
      if (!window.confirm('Remove this card from this browser?')) return;
      try {
        if (this.database) await useAlbum(this.database, 'readwrite', store => store.delete(entry.card.id));
        this.release(entry);
        this.cards.delete(entry.card.id);
        node.remove();
        this.shelf.hidden = this.cards.size === 0;
        this.status.textContent = 'Card removed.';
        (this.saved.querySelector('h3') || this.photoInput).focus();
      } catch { this.status.textContent = 'The card could not be removed. Please try again.'; }
    }
  }
}

if (!customElements.get('km-gallery-workshop')) customElements.define('km-gallery-workshop', FamilyWorkshop);
