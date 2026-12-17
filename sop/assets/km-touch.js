// Keep the still until the card is visible. Space out the three decoders
// when a whole row enters at once on a wider screen.
class SoftBlockDemo extends HTMLElement {
  connectedCallback() {
    if (this.events) return;
    const clip = this.querySelector('video');
    if (!clip) return;
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const manual = () => calm.matches || connection?.saveData ||
      ['slow-2g', '2g'].includes(connection?.effectiveType);
    const delay = Array.from(this.parentElement.children).indexOf(this) * 180;
    let visible = false;
    let blocked = false;
    clip.muted = true;

    const showControls = (value) => {
      clip.controls = value;
      clip.style.pointerEvents = value ? 'auto' : '';
    };
    // The browser editor only preserves text assets. Fetch the short bundled
    // clips individually near their cards, leaving Shopify video URLs native.
    let pending;
    const unpack = async () => {
      if (!clip.dataset.kmClip) return;
      const compact = clip.clientWidth * devicePixelRatio < 500 || manual() ||
        connection?.effectiveType === '3g';
      const source = (compact && clip.dataset.kmCompact) || clip.dataset.kmClip;
      const response = await fetch(source, options);
      if (!response.ok) throw new Error('Video unavailable');
      const { video } = await response.json();
      if (options.signal.aborted) return;
      if (!video.startsWith('data:video/mp4;base64,')) throw new Error('Invalid clip');
      const encoded = video.slice(video.indexOf(',') + 1);
      const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(encoded)
        : Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      this.objectUrl = URL.createObjectURL(new Blob([bytes], {type: 'video/mp4'}));
      clip.src = this.objectUrl;
    };
    const play = async (byHand = false) => {
      try {
        if (clip.dataset.kmClip) {
          pending ??= unpack();
          await pending;
          if (options.signal.aborted || !visible || document.hidden || (manual() && !byHand)) return;
        }
        await clip.play();
      } catch (error) {
        if (options.signal.aborted || error.name === 'AbortError') return;
        if (!clip.src) pending = null;
        blocked = true;
        controls(true);
      }
    };
    const controls = value => {
      const needsButton = value && !clip.src && clip.dataset.kmClip;
      if (needsButton && !this.startButton) {
        const button = this.startButton = document.createElement('button');
        button.type = 'button';
        button.className = 'km-push';
        button.textContent = '▶ Play';
        button.setAttribute('aria-label', 'Play: ' + clip.getAttribute('aria-label'));
        button.addEventListener('click', async () => {
          button.disabled = true;
          await play(true);
          button.disabled = false;
          controls(true);
        }, options);
        this.append(button);
      }
      if (this.startButton) this.startButton.hidden = !needsButton;
      showControls(value && !needsButton);
    };
    const sync = () => {
      clearTimeout(this.start);
      controls(manual() || blocked);
      if (!visible || document.hidden || manual() || blocked) {
        clip.pause();
        return;
      }
      this.start = setTimeout(() => play(), clip.readyState ? 0 : delay);
    };

    calm.addEventListener('change', sync, options);
    document.addEventListener('visibilitychange', sync, options);
    this.observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    this.observer.observe(clip);
    if (clip.dataset.kmClip) {
      // Fetch shortly before scrolling into view, without decoding all clips on page load.
      this.near = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || document.hidden || manual()) return;
        this.near.disconnect();
        this.warm = setTimeout(() => {
          if (!document.hidden && !manual() && !pending) {
            pending = unpack();
            pending.catch(() => { pending = null; });
          }
        }, delay);
      }, { rootMargin: '320px 0px' });
      this.near.observe(clip);
    }
  }

  disconnectedCallback() {
    clearTimeout(this.start);
    clearTimeout(this.warm);
    this.near?.disconnect();
    this.observer?.disconnect();
    this.events?.abort();
    this.events = null;
    const clip = this.querySelector('video');
    clip?.pause();
    this.startButton?.remove();
    this.startButton = null;
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
      clip?.removeAttribute('src');
    }
  }
}
if (!customElements.get('km-touch')) customElements.define('km-touch', SoftBlockDemo);
