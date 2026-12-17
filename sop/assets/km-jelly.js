// Keep the browser in charge of clicks, form submission and scrolling.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const activeSprings = new Set();

function bounce(surface, frames, duration) {
  if (!surface?.animate || reducedMotion.matches) return;
  for (const previous of surface.getAnimations()) {
    if (previous.id === 'km-tap-release') previous.cancel();
  }
  const spring = surface.animate(frames, { id: 'km-tap-release', duration, easing: 'ease-in-out' });
  activeSprings.add(spring);
  spring.onfinish = spring.oncancel = () => activeSprings.delete(spring);
}

function surfaceAt(target) {
  if (!(target instanceof Element)) return;
  const control = target.closest('button, a, summary');
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
  if (control.matches('.km-lines__item')) return control.querySelector('.km-lines__action');
  if (control.matches('.km-portal__card')) return control.querySelector('.km-portal__button');
  if (control.matches('.km-heart')) return control.querySelector('.km-heart__toy');
  if (control.matches('.km-squish')) return control.querySelector('.km-squish__toy');
  if (getComputedStyle(control).getPropertyValue('--km-tap-spring').trim() !== 'enabled') return;
  return control.matches('.km-idea-card__like') ? control.querySelector('svg') : control;
}

function release(surface) {
  if (surface.matches('.km-heart__toy')) {
    // Keep the hit target still. Only the soft heart and its glints move.
    bounce(surface, [
      { scale:'1.18 .65', offset:0 },
      { scale:'.87 1.22', translate:'0 -9%', offset:.28 },
      { scale:'1.10 .9', translate:'0 0', offset:.5 },
      { scale:'.97 1.07', translate:'0 -3%', offset:.69 },
      { scale:'1.02 .98', translate:'0 0', offset:.86 }, { offset:1 }
    ], 520);
    bounce(surface.parentElement.querySelector('.km-heart__pop'), [
      { scale:'.48', opacity:0 }, { scale:'.79', opacity:1, offset:.28 },
      { scale:'.96', opacity:1, offset:.53 }, { scale:'1.13', opacity:0 }
    ], 510);
  } else if (surface.matches('.km-squish__toy')) {
    // Leave room for the studs at the top of the bounce, then pop the bubble back in.
    bounce(surface.parentElement.querySelector('.km-squish__hint'), [
      { scale: '.73', opacity: 0 }, { scale: '.73', opacity: 0, offset: .38 },
      { scale: '1.07', opacity: 1, offset: .72 }, { scale: '.97', opacity: 1, offset: .88 }, { offset: 1 }
    ], 620);
    bounce(surface, [
      { scale: '1.26 .48', offset: 0 }, { scale: '.83 1.34', translate: '0 -38%', offset: .27 },
      { scale: '1.12 .79', translate: '0 0', offset: .48 },
      { scale: '.94 1.13', translate: '0 -8%', offset: .66 },
      { scale: '1.03 .955', translate: '0 0', offset: .82 }, { offset: 1 }
    ], 620);
    bounce(surface.parentElement.querySelector('.km-squish__pop'), [
      { scale: '.45', opacity: 0 }, { scale: '.84', opacity: 1, offset: .32 }, { scale: '1.19', opacity: 0 }
    ], 450);
  } else {
    bounce(surface, [
      { scale: '1.065 .77', offset: 0 }, { scale: '.95 1.135', offset: .32 },
      { scale: '1.03 .935', offset: .55 }, { scale: '.99 1.028', offset: .77 }, { offset: 1 }
    ], 430);
  }
}

// Text inputs can match :focus-visible on a click. Keep keyboard navigation distinct from typing.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' || !event.target.matches?.('input, textarea, [contenteditable]')) {
    document.documentElement.removeAttribute('data-km-pointer-focus');
  }
}, true);

document.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  document.documentElement.toggleAttribute('data-km-pointer-focus', true);
  if (reducedMotion.matches) return;
  const surface = surfaceAt(event.target);
  if (!surface) return;
  const toy = surface.closest('.km-squish');
  for (const animation of surface.getAnimations()) {
    if (animation.id === 'km-tap-release') animation.cancel();
  }
  const gesture = new AbortController();
  const options = { capture: true, passive: true, signal: gesture.signal };
  if (toy) toy.dataset.pressed = '';
  else {
    // Compress around the finger so a press near the edge stays inside the hit area.
    const bounds = surface.getBoundingClientRect();
    const contact = (event.clientY - bounds.top) / bounds.height;
    if (contact >= 0 && contact <= 1) surface.style.setProperty('--km-contact', (contact * 100) + '%');
    surface.dataset.kmPressed = '';
  }
  function end(other) {
    if (other.pointerId != null && other.pointerId !== event.pointerId) return;
    gesture.abort();
    if (toy) delete toy.dataset.pressed;
    else {
      delete surface.dataset.kmPressed;
      surface.style.removeProperty('--km-contact');
    }
    if (other.type === 'pointerup') release(surface);
  }
  document.addEventListener('pointerup', end, options);
  document.addEventListener('pointercancel', end, options);
  window.addEventListener('scroll', end, options);
  window.addEventListener('blur', end, options);
}, {capture: true, passive: true});

// The toy changes colour and expression even with system motion switched off.
const shades = { pink: 'mint', mint: 'lemon', lemon: 'pink' };
document.addEventListener('click', event => {
  const toy = event.target instanceof Element && event.target.closest('.km-squish');
  if (toy) toy.dataset.shade = shades[toy.dataset.shade || 'pink'];
  // Keyboard activation has no corresponding pointer event.
  if (event.detail || reducedMotion.matches) return;
  const surface = surfaceAt(event.target);
  if (surface) release(surface);
}, {capture: true});

reducedMotion.addEventListener('change', ({matches}) => {
  if (!matches) return;
  for (const animation of activeSprings) animation.cancel();
  // WebKit can keep the previous CSS hover transition alive across preference changes.
  for (const toy of document.querySelectorAll('.km-squish__toy')) {
    for (const animation of toy.getAnimations()) animation.cancel();
  }
});

// Land each row once. Only animate the toy surfaces, never section headings.
const landings = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    landings.unobserve(entry.target);
    if (reducedMotion.matches) continue;
    const tiles = entry.target.children;
    Array.from(tiles).forEach((tile,index) => {
      if (tile.getBoundingClientRect().top >= innerHeight) return;
      const landing = tile.animate([
        {transform:'translateY(-30px)', opacity:.45, easing:'ease-in'},
        {transform:'translateY(0) scale(1.04,.89)', opacity:1, offset:.45, easing:'ease-out'},
        {transform:'translateY(-5px) scale(.98,1.04)', offset:.68, easing:'ease-in'},
        {transform:'scale(1.01,.98)',offset:.85},
        {transform:'none'}
      ], {duration:540,delay:index*95,fill:'backwards'});
      activeSprings.add(landing);
      landing.onfinish = landing.oncancel = () => activeSprings.delete(landing);
    });
  }
},{threshold:.12});
document.querySelectorAll('.km-lines__grid,.km-sensory-circles__list,.km-mission__photos').forEach(row => landings.observe(row));

// Keep below-the-fold gallery photos and video covers out of the initial
// request queue. Their containers reserve the final size before insertion.
function loadNearby(element) {
  if (element.dataset.kmPoster) {
    element.poster = element.dataset.kmPoster;
    delete element.dataset.kmPoster;
  }
  for (const template of element.querySelectorAll('template[data-km-near]')) {
    template.replaceWith(template.content);
  }
}
const nearby = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    nearby.unobserve(entry.target);
    loadNearby(entry.target);
  }
}, { rootMargin: '600px 0px' });

function watchMedia(root) {
  for (const media of root.querySelectorAll('template[data-km-near], video[data-km-poster]')) {
    // The bench clones its slides for seamless wraps. Load the whole rail,
    // including any clones created after this observer was registered.
    const target = media.closest('[data-rail]') ||
      (media.tagName === 'TEMPLATE' ? media.parentElement : media);
    if (nearby) nearby.observe(target);
    else loadNearby(target);
  }
}
watchMedia(document);
document.addEventListener('shopify:section:load', event => watchMedia(event.target));
document.addEventListener('shopify:section:unload', event => {
  if (!nearby) return;
  for (const target of event.target.querySelectorAll('[data-rail],video,.km-mission__image')) {
    nearby.unobserve(target);
  }
});
