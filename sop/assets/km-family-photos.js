class FamilyPhotos extends HTMLElement {
  connectedCallback() {
    if (this.controller) return;
    const photos = [...this.querySelectorAll('figure[data-line]')];
    const select = this.querySelector('select');
    const lines = new Set(photos.map(photo => photo.dataset.line).filter(Boolean));
    if (lines.size < 2) return;
    for (const option of [...select.options]) {
      if (option.value && !lines.has(option.value)) option.remove();
    }
    this.controller = new AbortController();
    select.closest('label').hidden = false;
    select.addEventListener('change', () => {
      for (const photo of photos) photo.hidden = Boolean(select.value && photo.dataset.line !== select.value);
    }, {signal: this.controller.signal});
  }

  disconnectedCallback() {
    this.controller?.abort();
    this.controller = null;
  }
}
if (!customElements.get('km-family-photos')) customElements.define('km-family-photos', FamilyPhotos);
