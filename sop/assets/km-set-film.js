class KindMindSetFilm extends HTMLElement {
  connectedCallback() {
    const video = this.querySelector('video');
    if (!video || this.events) return;

    this.events = new AbortController();
    const options = { signal: this.events.signal };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let manualPause = false;
    const connection = navigator.connection;
    const canPreview = () => visible && !document.hidden && !reduced.matches &&
      !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType);

    const update = () => {
      if (!canPreview()) {
        video.pause();
        return;
      }
      if (manualPause || !video.paused) return;
      // Stream from the first keyframe. Seeking before playback forces extra
      // range requests and a long decode on the bundled Safari film.
      video.play().catch(() => {
        // The native controls are always available when autoplay is blocked.
      });
    };

    video.addEventListener('pause', () => { manualPause = canPreview(); }, options);
    video.addEventListener('play', () => { manualPause = false; }, options);
    document.addEventListener('visibilitychange', update, options);
    reduced.addEventListener('change', update, options);
    this.observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.2;
      update();
    }, { threshold: 0.2 });
    this.observer.observe(video);
  }

  disconnectedCallback() {
    this.events?.abort();
    this.events = null;
    this.observer?.disconnect();
    this.querySelector('video')?.pause();
  }
}
if (!customElements.get('km-set-film')) customElements.define('km-set-film', KindMindSetFilm);
