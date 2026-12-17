const matchDuration = 2000;
const buildDuration = 5000;

class MagicStudio extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    this.version ??= 0;
    this.file = this.querySelector('[data-file]');
    this.intro = this.querySelector('[data-intro]');
    this.workspace = this.querySelector('[data-workspace]');
    this.result = this.workspace.querySelector('.km-magic__result');
    this.position = this.result.querySelector('[data-position]');
    this.tray = this.workspace.querySelector('[data-tray]');
    this.snapshot = this.tray.querySelector('[data-snapshot]');
    this.progress = this.tray.querySelector('[data-count]');
    this.pieceHint ??= this.progress.textContent;
    this.stage = this.workspace.querySelector('[data-stage]');
    this.saveButton = this.querySelector('[data-save]');
    this.status = this.querySelector('[data-status]');
    this.intro.hidden = false;
    this.workspace.hidden = true;
    this.intro.querySelector('.km-magic__intro').append(this.status);
    this.status.textContent = '';
    const events = {signal: this.abort.signal};
    this.querySelector('[data-start-actions]').hidden = false;
    this.showHeroTitle();
    this.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-choose')) this.file.click();
      if (button.hasAttribute('data-back')) this.reset();
      if (button.hasAttribute('data-save')) this.saveImage();
      if (button.hasAttribute('data-step')) {
        button.focus({preventScroll:true});
        this.showPlan(Number(button.dataset.step));
      }
      if (button.hasAttribute('data-piece')) this.markPiece(button);
    }, events);
    this.result.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      this.showPlan(event.key === 'ArrowLeft' ? -1 : 1);
    }, events);
    let touch;
    this.stage.addEventListener('pointerdown', event => {
      touch = event.isPrimary && event.pointerType !== 'mouse' && !event.target.closest('button') ? event : null;
    }, events);
    this.stage.addEventListener('pointerup', event => {
      if (event.pointerId !== touch?.pointerId) return;
      const dx = event.clientX - touch.clientX;
      const dy = event.clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) this.showPlan(dx > 0 ? -1 : 1);
    }, events);
    this.file.addEventListener('change', () => {
      const selection = this.file.files[0];
      this.file.value = '';
      if (selection) this.loadPhoto(selection);
    }, events);
  }

  async showHeroTitle() {
    if (this.titleShown) return;
    this.titleShown = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heading = this.intro.querySelector('.km-magic__hero-title');
    try {
      await document.fonts.ready;
    } catch {
      return;
    }
    if (this.isConnected && !this.intro.hidden) heading.classList.add('km-hero-rebound');
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.abort = null;
    ++this.version;
    this.stopDemo();
    this.cancelSave();
  }

  cancelSave() {
    this.saveRequest?.abort();
    this.saveRequest = null;
    this.saveButton?.removeAttribute('aria-disabled');
  }

  async showPlan(step) {
    if (this.workspace.dataset.phase !== 'ready') return;
    this.cancelSave();
    this.status.textContent = '';
    const ticket = ++this.version;
    this.target = (this.target + step + this.plans.length) % this.plans.length;
    const {meta, image} = this.plans[this.target];
    // Keep the current image and counter together until the next image is ready.
    if (step && !image.complete) {
      try {
        await image.decode();
      } catch {
        // A failed request leaves the current build and its download intact.
      }
      if (ticket !== this.version) return;
    }
    if (step && !image.naturalWidth) {
      this.target = this.current;
      this.status.textContent = 'This build could not be loaded. Try another one.';
      return;
    }
    this.current = this.target;
    this.result.dataset.build = meta.plan;
    this.position.textContent = `Build ${this.current + 1} of ${this.plans.length}`;
    this.result.querySelector('[data-photo]').replaceChildren(image);
    if (step && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      image.animate([
        { transform: `translateX(${step * 16}px) scale(.96)` },
        { transform: 'scale(1.012)', offset: .65 },
        { transform: 'scale(1)' }
      ], { duration: 280, easing: 'ease-out' });
    }
  }

  async saveImage() {
    if (this.saveRequest || this.workspace.dataset.phase !== 'ready') return;
    const request = new AbortController();
    this.saveRequest = request;
    this.saveButton.setAttribute('aria-disabled', 'true');
    this.status.textContent = '';
    const {meta, image} = this.plans[this.current];
    const src = image.currentSrc || image.src;
    try {
      // A blob URL also allows downloads when Shopify serves the asset from its CDN.
      const response = await fetch(src, {signal: request.signal});
      if (!response.ok) throw Error('Image unavailable');
      const blob = await response.blob();
      const extension = { 'image/webp':'webp', 'image/png':'png', 'image/jpeg':'jpg', 'image/avif':'avif', 'image/gif':'gif' }[blob.type];
      if (!extension || !blob.size) throw Error('Image unavailable');
      if (request.signal.aborted) return;
      const link = document.createElement('a');
      const objectUrl = URL.createObjectURL(blob);
      link.href = objectUrl;
      link.download = `kindmind-${meta.title.toLowerCase().replaceAll(' ', '-')}.${extension}`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    } catch {
      if (request.signal.aborted) return;
      this.status.textContent = 'The image could not be downloaded. Try again or ';
      const link = document.createElement('a');
      link.href = src;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'open the image';
      this.status.append(link, '.');
    } finally {
      if (this.saveRequest === request) this.cancelSave();
    }
  }

  markPiece(button) {
    const progress = this.progress;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    let count = 0;
    for (const tile of this.tray.querySelectorAll('[data-piece][aria-pressed="true"]')) {
      count += Number(tile.dataset.quantity);
    }
    const total = Number(progress.dataset.count);
    if (!count) progress.textContent = this.pieceHint;
    else if (count === total) progress.textContent = `All ${total} pieces checked off!`;
    else progress.textContent = `${count} of ${total} pieces checked off`;
  }

  clearSnapshot() {
    this.snapshot.replaceChildren();
    if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    this.photoUrl = null;
  }

  stopDemo() {
    clearTimeout(this.phaseTimer);
    this.clearSnapshot();
    delete this.workspace.dataset.phase;
    this.plans = null;
    this.result.querySelector('[data-photo]').replaceChildren();
  }

  reset() {
    ++this.version;
    this.stopDemo();
    this.cancelSave();
    this.workspace.hidden = true;
    this.intro.hidden = false;
    this.intro.querySelector('.km-magic__intro').append(this.status);
    this.status.textContent = '';
    this.querySelector('[data-choose]').focus();
  }

  async loadPhoto(file) {
    const ticket = ++this.version;
    if ((file.type && !file.type.startsWith('image/')) || file.type === 'image/svg+xml' || file.size === 0) {
      this.status.textContent = 'Choose a photo such as a JPG, PNG or WebP.';
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      this.status.textContent = 'Choose a photo smaller than 20 MB.';
      return;
    }
    const url = URL.createObjectURL(file);
    const photo = new Image();
    this.status.textContent = 'Opening the photo…';
    try {
      photo.src = url;
      await photo.decode();
    } catch {
      URL.revokeObjectURL(url);
      if (ticket === this.version) this.status.textContent = 'This image could not be opened. Try a JPG, PNG or WebP.';
      return;
    }
    if (ticket !== this.version || !this.isConnected) {
      URL.revokeObjectURL(url);
      return;
    }
    this.stopDemo();
    this.photoUrl = url;
    photo.alt = 'Your selected photo';
    this.snapshot.append(photo);
    this.intro.querySelector('.km-magic__hero-title').classList.remove('km-hero-rebound');
    this.intro.hidden = true;
    // One local photo represents a single inventory, shared by all three ideas.
    for (const tile of this.tray.querySelectorAll('[data-piece][aria-pressed="true"]')) {
      tile.setAttribute('aria-pressed', 'false');
    }
    this.progress.textContent = this.pieceHint;
    this.plans = [...this.workspace.querySelectorAll('template[data-plan]')].map(template => {
      const image = document.importNode(template.content.querySelector('img'), true);
      return {meta:template.dataset, image};
    });
    this.target = 0;
    this.status.textContent = '';
    this.result.append(this.status);
    this.workspace.dataset.phase = 'matching';
    this.position.textContent = 'What can we build?';
    this.workspace.hidden = false;
    this.result.focus({preventScroll:true});
    this.scrollIntoView({block:'start',behavior:'instant'});
    this.phaseTimer = setTimeout(() => {
      this.clearSnapshot();
      this.workspace.style.setProperty('--build-time', `${buildDuration}ms`);
      this.workspace.dataset.phase = 'building';
      this.position.textContent = `Dreaming up ${this.plans.length} builds…`;
      this.phaseTimer = setTimeout(() => {
        this.workspace.dataset.phase = 'ready';
        this.showPlan(0);
      }, buildDuration);
    }, matchDuration);
  }
}
if (!customElements.get('km-magic-studio')) customElements.define('km-magic-studio', MagicStudio);
