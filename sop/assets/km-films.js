if (!customElements.get('km-film-room')) {
  class KindMindFilmRoom extends HTMLElement {
    connectedCallback() {
      this.events?.abort();
      this.events = new AbortController();
      const listener = { signal: this.events.signal };
      this.films = [...this.querySelectorAll('[data-film-frame]')].map(frame => {
        const key = frame.dataset.filmFrame;
        return {
          frame,
          player: frame.querySelector('video'),
          launch: frame.querySelector('[data-film-play]'),
          choice: this.querySelector('[data-film-choice="' + key + '"]'),
          shop: this.querySelector('[data-film-shop="' + key + '"]'),
        };
      });
      this.active = this.films.find(film => !film.frame.hidden) || this.films[0];

      this.films.forEach(film => {
        const { player, launch, choice } = film;
        // A plain HTML video and direct film links work even before this element loads.
        player.controls = player.currentTime > 0;
        launch.hidden = player.controls;
        launch.addEventListener('click', () => {
          this.playFilm(film);
          player.focus({ preventScroll: true });
        }, listener);
        if (!choice) return;
        choice.setAttribute('role', 'button');
        choice.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (this.active === film && !player.paused) {
            player.pause();
          } else {
            this.choose(film);
            this.playFilm(film);
          }
        }, listener);
        choice.addEventListener('keydown', event => {
          if (event.key === ' ') {
            event.preventDefault();
            choice.click();
          }
        }, listener);
        const reflectPlayback = () => {
          const playing = !player.paused && !player.ended;
          choice.toggleAttribute('data-playing', playing);
          choice.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + choice.dataset.title);
        };
        player.addEventListener('play', reflectPlayback, listener);
        player.addEventListener('pause', reflectPlayback, listener);
        player.addEventListener('ended', reflectPlayback, listener);
      });
    }

    choose(film) {
      if (this.active === film) return;
      const previous = this.active;
      previous.player.pause();
      film.player.muted = previous.player.muted;
      film.player.volume = previous.player.volume;
      const previousCaptions = previous.player.textTracks[0];
      const nextCaptions = film.player.textTracks[0];
      if (previousCaptions && nextCaptions) {
        nextCaptions.mode = previousCaptions.mode;
      }
      previous.frame.hidden = true;
      previous.shop.hidden = true;
      previous.choice.removeAttribute('aria-current');
      film.frame.hidden = false;
      film.shop.hidden = false;
      film.choice.setAttribute('aria-current', 'true');
      this.active = film;
    }

    playFilm({ player, launch }) {
      launch.hidden = true;
      player.controls = true;
      player.play().catch(() => {
        // Native controls remain available if the browser interrupts a play request.
        if (player.paused && !player.error && player.currentTime === 0) {
          player.controls = false;
          launch.hidden = false;
        }
      });
    }

    disconnectedCallback() {
      this.events?.abort();
      this.films?.forEach(film => film.player.pause());
    }
  }

  customElements.define('km-film-room', KindMindFilmRoom);
}
