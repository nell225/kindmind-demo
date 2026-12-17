const number = new Intl.NumberFormat('en-US');
const money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const orderDate = new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', year: 'numeric'});

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function thumbnail(src) {
  const image = document.createElement('img');
  image.src = src;
  image.alt = '';
  image.loading = 'lazy';
  return image;
}

function orderCard(order, index) {
  const card = element('article', null, 'km-studio-order');
  const header = element('div', null, 'km-studio-order__head');
  const timestamp = new Date(order.createdAt);
  header.append(element('strong', 'Order ' + index), element('span', orderDate.format(timestamp) + ' · ' + money.format(order.totalCents / 100)));
  card.append(header);
  for (const item of order.items) {
    const line = element('a', null, 'km-studio-line');
    line.href = '/kindmind-demo/products/' + encodeURIComponent(item.handle) + '/';
    const info = element('div');
    info.append(element('strong', item.title), element('small', 'Qty ' + item.quantity + ' × ' + money.format(item.unitCents / 100)));
    line.append(thumbnail(item.image), info);
    card.append(line);
  }
  return card;
}

function buildCard(build) {
  const card = element('article', null, 'km-studio-build');
  const link = element('a');
  link.href = '/kindmind-demo/pages/family-gallery/#' + encodeURIComponent(build.id);
  if (build.video) {
    const video = element('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.poster = build.image;
    video.src = build.video;
    video.setAttribute('aria-label', build.title);
    card.append(video);
  } else {
    link.append(thumbnail(build.image));
  }
  link.append(element('strong', build.title), element('small', number.format(build.likes) + (build.likes === 1 ? ' like' : ' likes')));
  card.append(link);
  return card;
}

async function getActivity(url, field, headers, signal, isValid = Array.isArray) {
  const response = await fetch(url, {headers, signal, cache: 'no-store', mode: 'same-origin'});
  if (!response.ok) throw new Error('Studio service unavailable.');
  const data = await response.json();
  if (!isValid(data[field])) throw new Error('Activity unavailable.');
  return data[field];
}

function setup(studio) {
  const account = window.KmCreator;
  const field = name => studio.querySelector('[data-creator-' + name + ']');
  const profile = field('profile');
  const progress = field('progress');
  const retry = field('retry');
  const levels = field('levels');
  const trail = field('trail');
  let activeId = null;
  let request;
  let lastRead = 0;

  function setCount(key, value, label) {
    const count = field(key);
    count.textContent = value === null ? '—' : number.format(value);
    count.nextElementSibling.textContent = label + (value === 1 ? '' : 's');
  }

  function displayPoints(total) {
    const {thresholds} = account;
    const reached = total === null ? -1 : thresholds.filter(threshold => total >= threshold).length - 1;
    const next = thresholds[reached + 1];
    field('points').textContent = total === null ? '—' : number.format(total);
    field('level').textContent = reached === -1 ? '—' : reached + 1;
    const caption = reached === -1 ? '' : next === undefined ? 'Top level reached!' : number.format(next - total) + ' pts to Level ' + (reached + 2);
    field('next').textContent = caption;
    progress.hidden = total === null;
    if (total !== null) {
      progress.max = next === undefined ? 1 : next - thresholds[reached];
      progress.value = next === undefined ? 1 : total - thresholds[reached];
      progress.setAttribute('aria-valuetext', 'Level ' + (reached + 1) + '. ' + caption);
    }
    // Keep the earned emblem at the centre even on the first and last level.
    trail.hidden = total === null;
    trail.style.setProperty('--km-earned', reached + 1);
    for (const [index, step] of [...levels.children].entries()) {
      const offset = Math.abs(index - reached);
      trail.children[index].dataset.distance = String(offset);
      if (index === reached) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      step.classList.toggle('is-unlocked', reached > index);
    }
  }

  async function readProfile(user) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    const headers = {'X-KindMind-Creator': user.id};
    const sources = await Promise.allSettled([
      getActivity('/__kindmind/creator-orders?owner=' + user.id, 'orders', {}, controller.signal),
      getActivity('/apps/kindmind-ideas/creator', 'posts', headers, controller.signal),
      getActivity('/apps/kindmind-game', 'totalPoints', headers, controller.signal, points => Number.isSafeInteger(points) && points >= 0)
    ]);
    clearTimeout(timeout);
    if (request !== controller || account.current()?.id !== user.id) return;
    const [orders, builds, game] = sources;
    const hasOrders = orders.status === 'fulfilled';
    const hasBuilds = builds.status === 'fulfilled';
    const hasGame = game.status === 'fulfilled';
    field('orders').replaceChildren(...(hasOrders
      ? orders.value.map((order, index, all) => orderCard(order, all.length - index))
      : [element('p', 'Your purchases could not be loaded.')]));
    field('builds').replaceChildren(...(hasBuilds
      ? builds.value.map(buildCard)
      : [element('p', 'Your builds could not be loaded.')]));
    const units = hasOrders ? orders.value.reduce((sum, order) => sum + order.items.reduce((qty, item) => qty + item.quantity, 0), 0) : null;
    setCount('units', units, 'Set');
    setCount('posts', hasBuilds ? builds.value.length : null, 'Build');
    setCount('likes', hasBuilds ? builds.value.reduce((sum, build) => sum + build.likes, 0) : null, 'Like');
    if (hasOrders && hasBuilds) {
      const likes = builds.value.reduce((sum, build) => sum + build.creditedLikes, 0);
      const purchases = orders.value.reduce((sum, order) => sum + order.purchasePoints, 0);
      const published = builds.value.reduce((sum, build) => sum + build.publishPoints, 0);
      displayPoints(purchases + published + likes * account.rates.like + (hasGame ? game.value : 0));
    } else {
      displayPoints(null);
    }
    retry.hidden = hasOrders && hasBuilds && hasGame;
    const unavailable = hasOrders && hasBuilds
      ? 'Game points are temporarily missing from your total.'
      : 'Your points will update once all activity loads.';
    field('data-status').textContent = retry.hidden ? '' : unavailable;
    profile.setAttribute('aria-busy', 'false');
    lastRead = Date.now();
    request = null;
  }

  function showAccount() {
    const user = account.current();
    field('name').textContent = user.name;
    if (activeId !== user.id) {
      for (const key of ['units', 'posts', 'likes']) field(key).textContent = '—';
      field('orders').replaceChildren();
      field('builds').replaceChildren();
      displayPoints(null);
      profile.setAttribute('aria-busy', 'true');
      field('data-status').textContent = 'Loading your activity…';
      retry.hidden = true;
    }
    activeId = user.id;
    readProfile(user);
  }

  for (const node of studio.querySelectorAll('[data-creator-rule]')) node.textContent = '+' + account.rates[node.dataset.creatorRule];
  for (const [index, threshold] of account.thresholds.entries()) {
    const step = element('li');
    const emblem = trail.children[index].querySelector('svg').cloneNode(true);
    step.append(emblem, element('strong', 'Level ' + (index + 1)), element('span', number.format(threshold) + ' pts'));
    levels.append(step);
  }
  retry.addEventListener('click', showAccount);
  window.addEventListener('km:creator-change', showAccount);
  window.addEventListener('pageshow', event => { if (event.persisted) showAccount(); });
  function refreshVisibleProfile() {
    const user = account.current();
    if (!user || document.hidden || request || Date.now() - lastRead < 1000) return;
    if (activeId !== user.id) showAccount();
    else readProfile(user);
  }
  window.addEventListener('focus', refreshVisibleProfile);
  document.addEventListener('visibilitychange', refreshVisibleProfile);
  // Another visitor can like a build while its creator has this page open.
  window.setInterval(refreshVisibleProfile, 30000);
  showAccount();
}

function start() {
  const studio = document.querySelector('[data-creator-studio]');
  if (studio) setup(studio);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
else start();
