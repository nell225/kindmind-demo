class KindMindBuildBench extends HTMLElement {
  connectedCallback() {
    if (this.events) return;
    this.rail = this.querySelector('[data-rail]');
    if (!this.rail) return;
    this.models = [...this.rail.children].filter(card => card.hasAttribute('data-model'));
    this.dots = [...this.querySelectorAll('[data-world]')];
    if (this.models.length < 2 || this.dots.length !== this.models.length) return;

    this.events = new AbortController();
    const options = { signal: this.events.signal };
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this.rail.prepend(...this.models.map(card => this.makeCopy(card)));
    this.rail.append(...this.models.map(card => this.makeCopy(card)));
    this.slides = [...this.rail.children].filter(card => card.hasAttribute('data-model'));
    this.setAttribute('data-ready', '');
    this.rail.tabIndex = 0;
    this.measure();
    const safari = this.models.find(card => card.dataset.model === 'safari');
    this.jumpToOriginal(safari || this.models[0]);

    this.addEventListener('keydown', event => this.onKey(event), options);
    this.dots.forEach(dot => dot.addEventListener('click', () => this.select(dot.dataset.world), options));
    this.rail.addEventListener('scroll', () => {
      if (!this.frame) this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (this.destination == null) this.mark(this.slides[this.nearest()]);
      });
      this.scheduleSettle();
    }, { ...options, passive: true });
    this.rail.addEventListener('wheel', event => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) this.destination = null;
    }, { ...options, passive: true });
    this.rail.addEventListener('dragstart', event => event.preventDefault(), options);
    this.rail.addEventListener('pointerdown', event => this.onPointerDown(event), options);
    window.addEventListener('pointermove', event => this.onPointerMove(event), options);
    window.addEventListener('pointerup', event => this.onPointerEnd(event), options);
    window.addEventListener('pointercancel', event => this.onPointerEnd(event), options);
    this.rail.addEventListener('lostpointercapture', event => this.onPointerEnd(event), options);
    this.rail.addEventListener('mousedown', event => {
      // Copies keep real link behavior without taking keyboard or screen-reader focus.
      if (event.target.closest('[data-bench-copy]')) event.preventDefault();
    }, options);
    this.rail.addEventListener('click', event => {
      if (!this.blockPointerClick || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { ...options, capture: true });

    this.resize = new ResizeObserver(() => {
      if (this.rail.clientWidth === this.width) return;
      this.measure();
      this.jumpToOriginal(this.models.find(card => card.dataset.model === this.current) || this.models[0]);
    });
    this.resize.observe(this.rail);
  }

  makeCopy(original) {
    const copy = original.cloneNode(true);
    copy.dataset.benchCopy = '';
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
    copy.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').forEach(child => child.tabIndex = -1);
    return copy;
  }

  measure() {
    this.width = this.rail.clientWidth;
    const railCenter = this.rail.getBoundingClientRect().left + this.rail.clientLeft + this.width / 2;
    const start = this.rail.scrollLeft;
    this.centers = this.slides.map(card => {
      const box = card.getBoundingClientRect();
      return start + box.left + box.width / 2 - railCenter;
    });
  }

  nearest(position = this.rail.scrollLeft, candidates = this.centers.keys()) {
    let index;
    for (const candidate of candidates) {
      if (index == null || Math.abs(this.centers[candidate] - position) < Math.abs(this.centers[index] - position)) index = candidate;
    }
    return index;
  }

  mark(card) {
    const key = card.dataset.model;
    if (this.current === key) return;
    this.current = key;
    this.dots.forEach(dot => {
      const selected = dot.dataset.world === key;
      dot.setAttribute('aria-pressed', String(selected));
      dot.classList.toggle('is-active', selected);
    });
    this.slides.forEach(slide => {
      const selected = slide.dataset.model === key;
      slide.classList.toggle('is-active', selected);
      slide.toggleAttribute('data-active', selected);
    });
  }

  jumpToOriginal(card) {
    const original = this.models.find(model => model.dataset.model === card.dataset.model);
    this.destination = null;
    this.mark(original);
    const left = this.centers[this.slides.indexOf(original)];
    if (Math.abs(left - this.rail.scrollLeft) > 1) this.rail.scrollTo({ left, behavior: 'instant' });
  }

  scheduleSettle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.pointer) return;
      this.jumpToOriginal(this.slides[this.nearest()]);
    }, 160);
  }

  select(key, direction = 0) {
    const position = this.destination == null ? this.rail.scrollLeft : this.centers[this.destination];
    const max = this.rail.scrollWidth - this.width;
    const matches = this.slides.flatMap((card, index) => {
      const left = this.centers[index];
      return card.dataset.model === key && left >= -1 && left <= max + 1 ? [index] : [];
    });
    if (!matches.length) return;
    const forward = matches.filter(index => direction * (this.centers[index] - position) > 1);
    this.center(this.nearest(position, forward.length ? forward : matches));
  }

  center(index) {
    this.destination = index;
    this.mark(this.slides[index]);
    this.rail.scrollTo({ left: this.centers[index], behavior: this.reducedMotion.matches ? 'instant' : 'smooth' });
    this.scheduleSettle();
  }

  onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const dot = event.target.closest('[data-world]');
    if (!dot && !this.rail.contains(event.target)) return;
    const count = this.models.length;
    const focusedKey = dot?.dataset.world || event.target.closest('[data-model]')?.dataset.model || this.current;
    const current = this.models.findIndex(card => card.dataset.model === focusedKey);
    let index;
    let direction = 0;
    switch (event.key) {
      case 'Home': index = 0; break;
      case 'End': index = count - 1; break;
      case 'ArrowLeft': direction = -1; break;
      case 'ArrowRight': direction = 1; break;
      default: return;
    }
    if (direction) index = (current + direction + count) % count;
    event.preventDefault();
    const card = this.models[index];
    const key = card.dataset.model;
    this.select(key, direction);
    if (dot) this.dots.find(control => control.dataset.world === key)?.focus({ preventScroll: true });
    else if (event.target.closest('a')) card.querySelector('a[href]')?.focus({ preventScroll: true });
  }

  onPointerDown(event) {
    if (!event.isPrimary || event.button !== 0) return;
    this.blockPointerClick = false;
    this.destination = null;
    this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: this.rail.scrollLeft };
  }

  onPointerMove(event) {
    const p = this.pointer;
    if (!p || p.id !== event.pointerId || event.pointerType !== 'mouse') return;
    const dx = event.clientX - p.x;
    if (!p.dragging) {
      const dy = Math.abs(event.clientY - p.y);
      if (Math.max(Math.abs(dx), dy) < 6) return;
      if (dy >= Math.abs(dx)) {
        this.pointer = null;
        return;
      }
      p.dragging = true;
      this.rail.setAttribute('data-dragging', '');
      this.rail.setPointerCapture(p.id);
    }
    this.rail.scrollTo({ left: p.start - dx, behavior: 'instant' });
    const dt = event.timeStamp - p.time;
    if (dt > 0) p.velocity = (p.last - event.clientX) / dt;
    p.time = event.timeStamp;
    p.last = event.clientX;
  }

  onPointerEnd(event) {
    const p = this.pointer;
    if (!p || p.id !== event.pointerId) return;
    this.pointer = null;
    if (p.dragging) {
      this.blockPointerClick = true;
      this.rail.removeAttribute('data-dragging');
      if (this.rail.hasPointerCapture(p.id)) this.rail.releasePointerCapture(p.id);
      const momentum = event.type === 'pointerup' && event.timeStamp - p.time < 90 ? (p.velocity || 0) * 95 : 0;
      const limit = Math.abs(this.centers[1] - this.centers[0]) * .4;
      const position = p.start + p.x - event.clientX + Math.max(-limit, Math.min(limit, momentum));
      this.center(this.nearest(position));
    } else this.scheduleSettle();
  }

  disconnectedCallback() {
    if (!this.events) return;
    this.events.abort();
    this.events = null;
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
    clearTimeout(this.idleTimer);
    this.slides.filter(card => card.hasAttribute('data-bench-copy')).forEach(card => card.remove());
    this.rail.removeAttribute('data-dragging');
    this.removeAttribute('data-ready');
    this.frame = 0;
    this.pointer = null;
    this.destination = null;
    this.current = null;
  }
}

if (!customElements.get('km-build-bench')) customElements.define('km-build-bench', KindMindBuildBench);
