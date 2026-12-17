// Filter by age and budget, then rank eligible toys by occasion and build size.
function fitsAges(label, ages) {
  const limits = label.trim().match(/^(?:ages?\s*)?(\d+)\s*(?:\+|(?:[–—-]|to)\s*(\d+)|years? and (?:up|over))\s*$/i);
  if (!limits) return false;
  return ages.every(age => age >= Number(limits[1]) && (!limits[2] || (age === 9 ? Infinity : age + 2) <= Number(limits[2])));
}

function chooseMatches(products, answers) {
  const ages = answers.getAll('age').map(Number);
  const occasions = answers.getAll('occasion');
  const bands = answers.getAll('budget');
  const scores = [];
  const soldOut = [];
  for (const product of products) {
    const { available, age, title, price } = product.dataset;
    const band = Number(price) < 2000 ? 'mini' : Number(price) <= 3500 ? 'classic' : 'deluxe';
    if (!bands.includes(band) || !fitsAges(age, ages)) continue;
    const count = Number(title.match(/(\d+)\+?[\s-]*pieces?\b/i)?.[1] || 0);
    const mini = count > 0 && count < 30;
    const giant = count >= 80;
    const big = count >= 50;
    const ageFit = ages.some(min => min === 3 ? mini : min === 6 ? big && !giant : giant);
    const forFamily = occasions.includes('family') && big;
    const forTreat = occasions.includes('little') && mini;
    const celebration = (occasions.includes('holiday') || occasions.includes('birthday')) && big;
    const score = 2 * Number(ageFit)
      + 3 * Number(forTreat || forFamily || celebration)
      + Number(giant && forFamily) + Number(occasions.includes('holiday') && /window/i.test(title));
    const matches = available === 'yes' ? scores : soldOut;
    matches.push({ product, score });
  }
  const seen = new Set();
  // Let families browse and save unavailable sets only when there are no in-stock matches.
  const picks = scores.length ? scores : soldOut;
  return picks.sort((a,b) => b.score - a.score || a.product.dataset.price - b.product.dataset.price)
    .filter(({product}) => {
      const design = product.dataset.giftItem.replace(/-window$/, '');
      if (seen.has(design)) return false;
      seen.add(design);
      return true;
    }).slice(0,3);
}

class GiftFinder extends HTMLElement {
  connectedCallback() {
    if (this.abort) return;
    this.abort = new AbortController();
    const options = {signal: this.abort.signal};
    this.form = this.querySelector('form');
    this.steps = [...this.form.querySelectorAll('fieldset')];
    this.tabs = [...this.form.querySelectorAll('[data-step]')];
    this.results = this.querySelector('[data-results]');
    this.catalog = [...this.closest('[data-gift-tools]').querySelectorAll('template[data-gift-item]')];
    this.next = this.querySelector('[data-next]');
    this.back = this.querySelector('[data-back]');
    this.edit = this.querySelector('[data-edit]');
    this.form.addEventListener('change', () => this.updateProgress(), options);
    this.form.addEventListener('submit', event => {
      event.preventDefault();
      if (this.next.disabled) return;
      if (this.index === this.steps.length - 1) this.showMatches();
      else this.showStep(this.index + 1);
    }, options);
    this.tabs.forEach((tab, i) => tab.addEventListener('click', () => this.showStep(i), options));
    this.back.addEventListener('click', () => this.showStep(this.index - 1), options);
    this.edit.addEventListener('click', () => {
      this.saveAnswers(null);
      this.showStep(this.resultStep);
    }, options);
    this.historyKey = 'kmGiftFinder:' + (this.closest('.shopify-section')?.id || 'main');
    if (!this.restoreResults()) this.showStep(0, false);
    window.addEventListener('pageshow', () => {
      if (this.results.hidden) this.restoreResults();
    }, options);
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.abort = null;
  }

  // Update only this visit. Back should restore the quiz without adding a history step.
  saveAnswers(answers) {
    try {
      const state = { ...history.state };
      if (answers) state[this.historyKey] = [...answers];
      else delete state[this.historyKey];
      history.replaceState(state, '');
    } catch {
      // A restricted preview can still show results without history storage.
    }
  }

  restoreResults() {
    const saved = history.state?.[this.historyKey];
    if (!Array.isArray(saved) || !saved.length) return false;
    const inputs = [...this.form.querySelectorAll('input[type="checkbox"]')];
    const selected = saved.map(pair => Array.isArray(pair) &&
      inputs.find(input => input.name === pair[0] && input.value === pair[1]));
    if (!selected.every(Boolean) || !this.steps.every(step => selected.some(input => step.contains(input)))) {
      return false;
    }
    for (const input of inputs) input.checked = selected.includes(input);
    // Recompute from the current catalog and let the browser restore the scroll position.
    this.showMatches(false);
    return true;
  }

  updateProgress() {
    const done = this.steps.map(step => !!step.querySelector(':checked'));
    this.tabs.forEach((tab, i) => {
      tab.disabled = i === this.index || !done.slice(0,i).every(Boolean);
      tab.classList.toggle('is-done', done[i] && i !== this.index);
      if (i === this.index) tab.setAttribute('aria-current','step');
      else tab.removeAttribute('aria-current');
    });
    this.next.disabled = !done[this.index];
    this.next.querySelector('span').textContent = this.index === this.steps.length - 1 ? 'Find gifts' : 'Next';
  }

  orient(title) {
    title.focus({preventScroll:true});
    const rect = this.getBoundingClientRect();
    const header = document.querySelector('.km-header')?.getBoundingClientRect().bottom || 0;
    if (rect.top < header - 4) this.scrollIntoView({block:'start', behavior:'instant'});
  }

  showStep(index, focus = true) {
    this.index = index;
    this.results.hidden = true;
    this.form.hidden = false;
    this.steps.forEach((step,i) => { step.hidden = i !== index; });
    this.back.hidden = index === 0;
    this.updateProgress();
    if (focus) this.orient(this.steps[index].querySelector('legend'));
  }

  showMatches(focus = true) {
    const answers = new FormData(this.form);
    const picks = chooseMatches(this.catalog, answers);
    if (focus) this.saveAnswers(answers);
    this.form.hidden = true;
    this.results.hidden = false;
    const heading = this.querySelector('[data-result-heading]');
    const note = this.querySelector('[data-result-copy]');
    const share = this.querySelector('[data-share-matches]');
    share.hidden = !picks.length;
    const url = new URL(share.href);
    url.searchParams.set('km_gifts',picks.map(({product}) => product.dataset.giftItem).join(','));
    share.href = url.href;
    this.resultStep = picks.length ? 0 : this.steps.length - 1;
    heading.textContent = picks.length ? 'Your gift picks' : 'No matches yet';
    note.textContent = picks.length ? '' : 'Try another price range to see more sets.';
    const cards = this.querySelector('[data-matches]');
    cards.replaceChildren(...picks.map(({ product }) => product.content.cloneNode(true)));
    if (focus) this.orient(heading);
  }
}

if (!customElements.get('km-set-finder')) customElements.define('km-set-finder',GiftFinder);
