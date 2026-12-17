class KindMindPlayStudio extends HTMLElement {
  connectedCallback() {
    if (this.events) return;
    this.events = new AbortController();
    const options = {signal: this.events.signal};
    const rail = this.querySelector('.km-studio__rail');
    const tabs = Array.from(this.querySelectorAll('.km-studio__tab'));
    const slides = Array.from(rail.children);
    let current = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');

    const mark = index => {
      current = index;
      tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    };
    const center = index => {
      mark(index);
      const offset = slides[index].getBoundingClientRect().left - rail.getBoundingClientRect().left;
      rail.scrollLeft += offset + (slides[index].offsetWidth - rail.clientWidth) / 2;
    };
    const markAfterScroll = () => {
      const midpoint = rail.getBoundingClientRect().left + rail.clientWidth / 2;
      const distances = slides.map(slide => {
        const rect = slide.getBoundingClientRect();
        return Math.abs(rect.left + rect.width / 2 - midpoint);
      });
      mark(distances.indexOf(Math.min(...distances)));
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => center(i), options);
      tab.addEventListener('keydown', event => {
        const next = {
          ArrowLeft: (i - 1 + tabs.length) % tabs.length, ArrowRight: (i + 1) % tabs.length,
          Home: 0, End: tabs.length - 1
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus({preventScroll: true});
        center(next);
      }, options);
    });
    rail.addEventListener('scroll', () => {
      clearTimeout(this.scrollTimer);
      this.scrollTimer = setTimeout(markAfterScroll, 80);
    }, {...options, passive: true});
    this.querySelector('.km-studio__tabs').hidden = false;
    this.dataset.enhanced = '';
    center(current);
    this.resize = new ResizeObserver(() => center(current));
    this.resize.observe(rail);
  }

  disconnectedCallback() {
    this.events?.abort();
    this.events = null;
    this.resize?.disconnect();
    clearTimeout(this.scrollTimer);
  }
}

if (!customElements.get('km-play-studio')) customElements.define('km-play-studio', KindMindPlayStudio);
