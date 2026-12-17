const arrows = new Map([
  ['ArrowUp','up'], ['ArrowLeft','left'], ['ArrowRight','right'], ['ArrowDown','down'],
]);

export function bindGameKeys({ signal, pad, active, move, pause }) {
  const held = new Map();
  const inputs = new Map();

  function clear() {
    inputs.clear();
    held.clear();
  }
  function hold(id, direction) {
    if (inputs.has(id)) return;
    if (!held.has(direction)) {
      move(direction);
      if (!active()) return;
      held.set(direction, performance.now());
    }
    inputs.set(id, direction);
  }
  function release(id) {
    const direction = inputs.get(id);
    if (!inputs.delete(id)) return;
    for (const other of inputs.values()) if (other === direction) return;
    held.delete(direction);
  }

  const interrupt = () => { clear(); pause(); };
  window.addEventListener('blur', interrupt, {signal});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) interrupt();
  }, {signal});
  document.addEventListener('keydown', event => {
    const direction = arrows.get(event.key);
    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.defaultPrevented) return;
    if (event.target.closest('input, textarea, select, [contenteditable], dialog[open], .km-header')) return;
    if (!active()) return;
    event.preventDefault();
    if (!event.repeat) hold(event.key, direction);
  }, {signal});
  document.addEventListener('keyup', event => release(event.key), {signal});

  for (const button of pad?.querySelectorAll('button[data-arrow]') ?? []) {
    const direction = button.dataset.arrow;
    button.disabled = false;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !active()) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      hold(event.pointerId, direction);
    }, {signal});
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => release(event.pointerId), {signal});
    }
    button.addEventListener('contextmenu', event => event.preventDefault(), {signal});
    button.addEventListener('click', event => {
      if ((event.detail === 0 || !window.PointerEvent) && active()) move(direction);
    }, {signal});
  }
  return { clear, held };
}
