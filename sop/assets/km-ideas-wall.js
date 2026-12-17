const maxImageBytes = 1500000;
const maxVideoBytes = 25 * 1024 * 1024;
const videoTypes = {mp4:'video/mp4', mov:'video/quicktime', webm:'video/webm'};
const maxEdge = 1600;
const defaultAuthor = 'Little builder';

function jpeg(canvas, quality) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error('Could not create the photo.'));
  }, 'image/jpeg', quality));
}

function asDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(blob);
  });
}

async function preparePhoto(file) {
  if (!file.size || (file.type && (!file.type.startsWith('image/') || file.type === 'image/svg+xml'))) {
    throw new Error('Choose a photo your browser can open, such as a JPG, PNG or WebP.');
  }
  const src = URL.createObjectURL(file);
  const photo = new Image();
  try {
    photo.src = src;
    await photo.decode();
    if (!photo.naturalWidth || !photo.naturalHeight) throw new Error('Empty photo.');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, maxEdge / Math.max(photo.naturalWidth, photo.naturalHeight));
    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable.');
    let quality = .84;
    for (;;) {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
      const blob = await jpeg(canvas, quality);
      // Include the base64 expansion in the limit for the JSON request.
      if (Math.ceil(blob.size / 3) * 4 + 23 <= maxImageBytes) return await asDataUrl(blob);
      if (quality > .65) quality -= .12;
      else {
        canvas.width = Math.max(1, Math.round(canvas.width * .8));
        canvas.height = Math.max(1, Math.round(canvas.height * .8));
      }
    }
  } catch {
    throw new Error('This photo could not be opened. Try a JPG, PNG or WebP.');
  } finally {
    URL.revokeObjectURL(src);
  }
}

function videoFile(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  const type = Object.values(videoTypes).includes(file.type) ? file.type : Object.hasOwn(videoTypes, extension) ? videoTypes[extension] : '';
  if (!type && !file.type.startsWith('video/')) return null;
  if (!file.size || !type) throw new Error('Choose an MP4, MOV or WebM video.');
  if (file.size > maxVideoBytes) throw new Error('Pick a smaller video, up to 25 MB.');
  return file.slice(0, file.size, type);
}

function mediaUrl(value, photo = false) {
  if (typeof value !== 'string' || !value) return '';
  if (photo && /^data:image\/(?:jpeg|png|webp);base64,/i.test(value)) return value;
  try {
    const url = new URL(value, location.origin);
    return url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin) ? url.href : '';
  } catch { return ''; }
}

function confirmedReaction(value) {
  return value && Number.isSafeInteger(value.likes) && value.likes >= 0 && typeof value.liked === 'boolean';
}

function validPost(post) {
  return post && typeof post.id === 'string' && post.id.length > 0 && typeof post.title === 'string' && post.title.trim() && Boolean(mediaUrl(post.image, true)) && (!post.video || Boolean(mediaUrl(post.video)));
}

function newRequestKey() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}

function creatorId() {
  return window.KmCreator?.current()?.id || null;
}

// Reuse the card's SVG markup for live builds, the viewer and its comments.
function showLevel(avatar, value, template) {
  const level = Math.min(9, Math.max(1, Math.floor(Number(value)) || 1));
  if (!avatar.querySelector('svg')) {
    avatar.replaceChildren(template.content.querySelector('[data-build-avatar] svg').cloneNode(true));
  }
  avatar.querySelector('use').setAttribute('href', '#km-dream-' + level);
  avatar.dataset.level = String(level);
  avatar.removeAttribute('aria-hidden');
  avatar.setAttribute('role', 'img');
  avatar.title = 'Level ' + level + ' Dreamer';
  avatar.setAttribute('aria-label', avatar.title);
}

function uploadLink() {
  return ['#upload', '#share-a-build'].includes(location.hash);
}

class IdeasWall extends HTMLElement {
  connectedCallback() {
    if (this.lifecycle) return;
    this.lifecycle = new AbortController();
    this.feed = this.querySelector('[data-build-feed]');
    this.template = this.querySelector('template[data-build-template]');
    this.dialog = this.querySelector('[data-upload-dialog]');
    this.form = this.querySelector('[data-upload-form]');
    this.preview = this.querySelector('[data-upload-preview]');
    this.movie = this.querySelector('[data-upload-video]');
    this.movieNote = this.querySelector('[data-video-note]');
    this.zone = this.querySelector('[data-upload-zone]');
    this.wallStatus = this.querySelector('[data-wall-status]');
    this.uploadStatus = this.querySelector('[data-upload-status]');
    this.submitButton = this.form?.querySelector('[type=submit]');
    if (!this.feed || !this.template || !this.dialog || !this.form || !this.preview || !this.movie || !this.movieNote || !this.zone || !this.wallStatus || !this.uploadStatus || !this.submitButton) return;
    this.endpoint = this.serviceUrl();
    if (!this.endpoint) {
      // No app installed. Keep builds, reactions and comments in this page only.
      this.previewComments = new Map();
      this.querySelectorAll('[data-preview-label]').forEach(node => {
        node.textContent = node.dataset.previewLabel;
      });
      this.querySelectorAll('[data-preview-notice]').forEach(node => { node.hidden = false; });
    }
    this.cards = new Map();
    this.pendingLikes = new Set();
    this.online = false;
    this.loading = null;
    this.mediaRevision = 0;
    this.sending = false;
    this.setDraft(null);
    this.feed.querySelectorAll('article[data-build-id]').forEach(card => {
      this.cards.set(card.dataset.buildId, card);
      this.setReaction(card, {likes:0, liked:false});
    });

    const events = {signal:this.lifecycle.signal};
    this.viewer = new IdeaViewer(this, events);
    this.addEventListener('click', e => this.handleClick(e), events);
    const picker = this.form.elements.media;
    picker.addEventListener('change', () => this.pickMedia(), events);
    this.zone.addEventListener('dragover', e => {
      e.preventDefault();
      if (!this.sending) this.zone.setAttribute('data-dragging', '');
    }, events);
    this.zone.addEventListener('dragleave', e => {
      if (!this.zone.contains(e.relatedTarget)) this.zone.removeAttribute('data-dragging');
    }, events);
    this.zone.addEventListener('drop', e => {
      e.preventDefault();
      this.zone.removeAttribute('data-dragging');
      if (this.sending) return;
      if (e.dataTransfer.files.length !== 1) {
        this.uploadStatus.textContent = 'Choose one photo or video at a time.';
        return;
      }
      picker.files = e.dataTransfer.files;
      this.pickMedia();
    }, events);
    this.movie.addEventListener('error', () => {
      // A phone recording can still be converted even if this browser lacks the codec.
      if (!this.draft?.video || !this.movie.error) return;
      this.movie.hidden = true;
      this.movieNote.textContent = this.endpoint ? 'Video selected. Preview available after posting.' : 'This browser can’t preview the video. Choose another file.';
      if (!this.endpoint) this.submitButton.disabled = true;
      this.movieNote.hidden = false;
    }, events);
    this.form.addEventListener('submit', e => this.publish(e), events);
    this.dialog.addEventListener('cancel', e => {
      if (this.sending) e.preventDefault();
    }, events);
    this.dialog.addEventListener('close', () => this.clearForm(), events);
    const openLinked = () => {
      if (uploadLink() && this.canUpload()) this.openDialog();
      const id = location.hash.slice(1);
      if (/^post-[0-9a-f]{40}$/.test(id)) {
        this.refresh().then(() => {
          if (this.isConnected && location.hash === '#' + id) this.cards.get(id)?.scrollIntoView({block:'start'});
        });
      }
    };
    window.addEventListener('hashchange', openLinked, events);
    window.addEventListener('km:creator-change', () => {
      this.viewer.close();
      this.refresh();
    }, events);
    window.addEventListener('pagehide', () => this.viewer.close(), events);
    window.addEventListener('pageshow', e => { if (e.persisted) this.refresh(); }, events);
    this.refresh();
    openLinked();
  }

  disconnectedCallback() {
    this.lifecycle?.abort();
    this.lifecycle = null;
    this.mediaRevision++;
    if (this.draft) this.setDraft(null);
    this.dialog?.close();
    this.viewer?.close();
    this.previewComments?.clear();
    this.feed?.querySelectorAll('[data-private-build]').forEach(card => {
      if (card.dataset.video) URL.revokeObjectURL(card.dataset.video);
      card.remove();
    });
  }

  serviceUrl() { return null; }

  async request(method, body, path, requestKey, creator = creatorId()) {
    if (!this.endpoint || !this.lifecycle) throw new Error('Service unavailable.');
    const url = new URL(this.endpoint);
    if (path) url.pathname = url.pathname.replace(/\/$/, '') + '/' + path;
    const controller = new AbortController();
    const lifecycle = this.lifecycle.signal;
    const abort = () => controller.abort();
    lifecycle.addEventListener('abort', abort, {once:true});
    const timer = setTimeout(abort, body?.video ? 150000 : 15000);
    const headers = {'Accept':'application/json'};
    if (creator) headers['X-KindMind-Creator'] = creator;
    if (body) headers['Content-Type'] = 'application/json';
    if (requestKey) headers['Idempotency-Key'] = requestKey;
    try {
      const response = await fetch(url, {
        method, headers, credentials:'same-origin', mode:'same-origin', cache:'no-store',
        signal:controller.signal, body:body ? JSON.stringify(body) : undefined
      });
      if (!response.ok) {
        const failure = new Error('Request not confirmed.');
        if (method === 'POST' && [401,413,422,503].includes(response.status)) {
          const data = await response.json().catch(() => null);
          if (typeof data?.error === 'string') failure.uploadMessage = data.error;
        }
        throw failure;
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
      lifecycle.removeEventListener('abort', abort);
    }
  }

  async readFeed(creator) {
    const lifecycle = this.lifecycle;
    try {
      const payload = await this.request('GET', null, null, null, creator);
      if (!Array.isArray(payload?.posts) || !payload.reactions || typeof payload.reactions !== 'object') throw new Error('Unexpected feed.');
      if (!this.isConnected || this.lifecycle !== lifecycle || creator !== creatorId()) return false;
      const posts = payload.posts.filter(validPost);
      const remoteIds = new Set(posts.map(post => post.id));
      for (const [id, card] of this.cards) {
        if (card.hasAttribute('data-wall-remote')) {
          if (!remoteIds.has(id)) {
            if (this.viewer.current?.card === card) this.viewer.close();
            card.remove();
            this.cards.delete(id);
          }
        } else {
          const reaction = Object.hasOwn(payload.reactions, id) ? payload.reactions[id] : null;
          this.setReaction(card, confirmedReaction(reaction) ? reaction : {likes:0, liked:false});
        }
      }
      for (const post of posts.slice().reverse()) this.showPost(post);
      this.wallStatus.replaceChildren();
      this.online = true;
      return true;
    } catch {
      if (this.isConnected && this.lifecycle === lifecycle && creator === creatorId()) {
        this.online = false;
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.dataset.wallRetry = '';
        retry.textContent = 'Try again';
        this.wallStatus.replaceChildren('Community updates are unavailable. ', retry);
      }
      return false;
    }
  }

  refresh() {
    if (!this.endpoint) return Promise.resolve(true);
    const creator = creatorId();
    if (!this.loading || this.loadingCreator !== creator) {
      this.loadingCreator = creator;
      const request = this.readFeed(creator).finally(() => { if (this.loading === request) this.loading = null; });
      this.loading = request;
    }
    return this.loading;
  }

  serviceReady() {
    return this.loading || (this.online ? Promise.resolve(true) : this.refresh());
  }

  setReaction(card, reaction) {
    const button = card.querySelector('[data-like]');
    if (!button) return;
    const title = card.querySelector('[data-build-title]')?.textContent.trim() || 'this build';
    const targets = [button];
    if (this.viewer?.current?.card === card) targets.push(this.viewer.heart);
    for (const target of targets) {
      target.setAttribute('aria-pressed', String(reaction.liked));
      target.setAttribute('aria-label', (reaction.liked ? 'Unlike ' : 'Like ') + title + ' · ' + reaction.likes);
      target.querySelector('[data-like-count]').textContent = String(reaction.likes);
    }
  }

  showPost(post) {
    let card = this.cards.get(post.id);
    if (!card) {
      const copy = this.template.content.cloneNode(true);
      card = copy.querySelector('article');
      if (!card) throw new Error('Missing build template.');
      this.cards.set(post.id, card);
    }
    card.dataset.buildId = post.id;
    card.id = post.id;
    card.setAttribute(this.endpoint ? 'data-wall-remote' : 'data-private-build', '');
    const author = typeof post.author === 'string' && post.author.trim() ? post.author.trim() : defaultAuthor;
    card.dataset.story = typeof post.description === 'string' ? post.description : '';
    const media = card.querySelector('[data-build-image]');
    if (!this.endpoint && post.video) {
      const thumb = document.createElement('video');
      thumb.dataset.buildImage = '';
      thumb.className = media.className;
      thumb.muted = thumb.playsInline = true;
      thumb.preload = 'metadata';
      thumb.src = card.dataset.video = URL.createObjectURL(post.video);
      thumb.width = this.movie.videoWidth || 640;
      thumb.height = this.movie.videoHeight || 360;
      media.replaceWith(thumb);
    } else {
      if (post.video) card.dataset.video = mediaUrl(post.video);
      else delete card.dataset.video;
      media.src = mediaUrl(post.image, true);
      media.alt = post.title;
    }
    if (Number.isInteger(post.width) && post.width > 0 && Number.isInteger(post.height) && post.height > 0) {
      media.width = post.width;
      media.height = post.height;
    }
    card.querySelector('[data-build-title]').textContent = post.title;
    card.querySelector('[data-view-build]').setAttribute('aria-label', 'Open ' + post.title);
    card.querySelector('[data-build-author]').textContent = author;
    const level = post.authorLevel ?? post.author_level ?? post.level;
    showLevel(card.querySelector('[data-build-avatar]'), level, this.template);
    if (this.viewer.current?.card === card) showLevel(this.viewer.avatar, level, this.template);
    this.setReaction(card, confirmedReaction(post) ? post : {likes:0, liked:false});
    this.feed.prepend(card);
    return card;
  }

  handleClick(e) {
    const control = e.target.closest('article[data-build-id],[data-upload-open],[data-upload-close],[data-wall-retry],[data-like]');
    if (!control || !this.contains(control)) return;
    if (control.hasAttribute('data-build-id')) {
      this.viewer.open(control);
    } else if (control.hasAttribute('data-upload-open')) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      this.openDialog();
    } else if (control.hasAttribute('data-upload-close')) {
      e.preventDefault();
      if (!this.sending) this.dialog.close();
    } else if (control.hasAttribute('data-wall-retry')) {
      control.disabled = true;
      this.refresh();
    } else this.like(control);
  }

  async like(button) {
    const card = button.closest('article[data-build-id]');
    const id = card?.dataset.buildId;
    if (!id || this.pendingLikes.has(id)) return;
    if (!this.endpoint) {
      const liked = button.getAttribute('aria-pressed') !== 'true';
      this.setReaction(card, {liked, likes: Number(liked)});
      return;
    }
    this.pendingLikes.add(id);
    const creator = creatorId();
    if (this.viewer.current?.card === card) this.viewer.heart.disabled = true;
    button.setAttribute('aria-disabled', 'true');
    button.setAttribute('aria-busy', 'true');
    try {
      if (!await this.serviceReady()) throw new Error('Offline.');
      if (creator !== creatorId()) return;
      const liked = button.getAttribute('aria-pressed') !== 'true';
      const reaction = await this.request('PUT', {liked}, 'likes/' + encodeURIComponent(id), null, creator);
      if (creator !== creatorId()) return;
      if (!confirmedReaction(reaction)) throw new Error('Unconfirmed like.');
      this.setReaction(card, reaction);
      this.wallStatus.replaceChildren();
      if (this.viewer.current?.card === card) this.viewer.likeStatus.textContent = '';
    } catch {
      const message = 'Your like could not be confirmed. Try the heart again.';
      if (this.viewer.current?.card === card) this.viewer.likeStatus.textContent = message;
      else if (this.isConnected) this.wallStatus.textContent = message;
    } finally {
      this.pendingLikes.delete(id);
      if (this.viewer.current?.card === card) this.viewer.heart.disabled = false;
      button.removeAttribute('aria-disabled');
      button.removeAttribute('aria-busy');
    }
  }

  canUpload() {
    // A private, in-page preview never publishes to the community.
    return !this.endpoint || Boolean(this.dataset.creatorLevel || creatorId());
  }

  openDialog() {
    if (this.dialog.open) return;
    if (!this.canUpload()) {
      const localProfile = document.querySelector('[data-creator-account]');
      location.assign(localProfile?.href || '/kindmind-demo/pages/creator-studio/');
      return;
    }
    this.viewer.close();
    this.dialog.showModal();
    this.dialog.querySelector('h2').focus({preventScroll:true});
  }

  setDraft(draft) {
    this.draft = draft;
    this.submission = null;
    this.submitButton.disabled = !draft;
    this.zone.toggleAttribute('data-selected', Boolean(draft));
    this.preview.hidden = !draft?.image;
    if (draft?.image) this.preview.src = draft.image;
    else this.preview.removeAttribute('src');
    this.movieNote.hidden = true;
    this.movie.hidden = !draft?.video;
    if (this.movie.hasAttribute('src')) {
      this.movie.pause();
      URL.revokeObjectURL(this.movie.src);
      this.movie.removeAttribute('src');
      this.movie.load();
    }
    if (draft?.video) this.movie.src = URL.createObjectURL(draft.video);
  }

  clearForm() {
    this.mediaRevision++;
    this.form.reset();
    this.setDraft(null);
    this.zone.removeAttribute('data-dragging');
    this.uploadStatus.textContent = '';
    if (uploadLink()) {
      const url = new URL(location.href);
      url.hash = '';
      history.replaceState(history.state, '', url);
    }
  }

  async pickMedia() {
    const revision = ++this.mediaRevision;
    const file = this.form.elements.media.files[0];
    this.setDraft(null);
    this.uploadStatus.textContent = file ? 'Preparing your build…' : '';
    if (!file) return;
    try {
      const video = videoFile(file);
      const draft = video ? {video} : {image:await preparePhoto(file)};
      if (revision !== this.mediaRevision || !this.isConnected) return;
      this.setDraft(draft);
      this.uploadStatus.textContent = '';
    } catch (error) {
      if (revision !== this.mediaRevision || !this.isConnected) return;
      this.form.elements.media.value = '';
      this.uploadStatus.textContent = error.message;
    }
  }

  async publish(e) {
    e.preventDefault();
    if (this.sending || !this.draft || !this.form.reportValidity()) return;
    if (!this.canUpload()) {
      this.uploadStatus.textContent = 'Please sign in to post a build.';
      return;
    }
    const name = this.form.elements.title;
    const title = name.value.trim();
    const description = this.form.elements.description.value.trim();
    if (!title || [...title].length > 80) {
      this.uploadStatus.textContent = 'Give your build a title of up to 80 characters.';
      name.focus();
      return;
    }
    this.movie.pause();
    if (!this.endpoint) {
      const card = this.showPost({id:'preview-' + newRequestKey(), title, description, author:'Nell', authorLevel:this.dataset.creatorLevel, ...this.draft});
      this.dialog.close();
      card.querySelector('[data-view-build]').focus();
      return;
    }
    this.sending = true;
    const creator = creatorId();
    const controls = [...this.form.elements, ...this.dialog.querySelectorAll('[data-upload-close]')];
    const enabled = [...new Set(controls.filter(control => !control.disabled))];
    enabled.forEach(control => { control.disabled = true; });
    this.form.setAttribute('aria-busy', 'true');
    this.uploadStatus.textContent = 'Posting your build…';
    try {
      if (!await this.serviceReady()) throw new Error('Offline.');
      if (this.submission?.title !== title || this.submission.description !== description) {
        this.submission = {title, description, key:newRequestKey()};
      }
      const media = this.draft.video ? {video:await asDataUrl(this.draft.video)} : this.draft;
      const data = await this.request('POST', {title, description, author:defaultAuthor, ...media}, null, this.submission.key, creator);
      if (!validPost(data?.post)) throw new Error('Unconfirmed upload.');
      if (!this.isConnected) return;
      const card = this.showPost(data.post);
      this.dialog.close();
      this.wallStatus.textContent = 'Your build is on the wall.';
      if (creator && creator === creatorId()) {
        const profile = document.createElement('a');
        profile.href = '/kindmind-demo/pages/creator-studio/';
        profile.textContent = 'View your creator profile';
        this.wallStatus.append(' ', profile);
      }
      card.querySelector('[data-view-build]').focus();
    } catch (error) {
      if (this.isConnected) this.uploadStatus.textContent = error.uploadMessage || 'Your post could not be confirmed. Keep this window open and try again.';
    } finally {
      this.sending = false;
      this.form.removeAttribute('aria-busy');
      enabled.forEach(control => { control.disabled = false; });
      this.submitButton.disabled = !this.draft;
      if (this.dialog.open && !this.submitButton.disabled) this.submitButton.focus({preventScroll:true});
    }
  }
}

class IdeaViewer {
  constructor(wall, events) {
    this.wall = wall;
    this.pendingPosts = new Map();
    this.dialog = wall.querySelector('[data-view-dialog]');
    const find = name => this.dialog.querySelector('[data-' + name + ']');
    this.art = find('view-art');
    this.scroll = find('view-scroll');
    this.title = find('view-title');
    this.author = find('view-author');
    this.avatar = find('view-avatar');
    this.story = find('view-story');
    this.product = find('view-set');
    this.heart = find('view-like');
    this.list = find('comments');
    this.count = find('view-count');
    this.empty = find('view-empty');
    this.retry = find('comments-retry');
    this.loading = find('comments-status');
    this.status = find('view-status');
    this.likeStatus = find('like-status');
    this.form = find('comment-form');
    this.input = this.form.elements.comment;
    this.send = this.form.querySelector('[type=submit]');
    if (!wall.endpoint) {
      this.send.setAttribute('aria-label', 'Preview comment');
      this.input.placeholder = 'Preview a comment…';
    }
    find('view-close').addEventListener('click', () => this.close(), events);
    this.dialog.addEventListener('click', e => {
      if (e.target === this.dialog) this.close();
    }, events);
    this.dialog.addEventListener('close', () => {
      if (!this.dialog.open) this.clear();
    }, events);
    this.heart.addEventListener('click', () => this.wall.like(this.current.card.querySelector('[data-like]')), events);
    this.retry.addEventListener('click', () => this.loadComments(), events);
    this.input.addEventListener('input', () => this.updateSend(), events);
    this.form.addEventListener('submit', e => {
      e.preventDefault();
      this.postComment();
    }, events);
  }

  open(card) {
    if (this.dialog.open) return;
    const id = card.dataset.buildId;
    this.current = {card, path:'comments/' + encodeURIComponent(id), creator:creatorId()};
    const title = card.querySelector('[data-build-title]').textContent;
    const thumb = card.querySelector('[data-build-image]');
    this.title.textContent = title;
    this.author.textContent = card.querySelector('[data-build-author]').textContent;
    showLevel(this.avatar, card.querySelector('[data-build-avatar]').dataset.level, this.wall.template);
    const story = card.dataset.story?.trim();
    this.story.hidden = !story || story === title;
    this.story.textContent = story || '';
    this.product.hidden = !card.dataset.product;
    if (card.dataset.product) this.product.href = card.dataset.product;
    const like = card.querySelector('[data-like]');
    this.heart.disabled = this.wall.pendingLikes.has(id);
    this.wall.setReaction(card, {
      likes:Number(like.querySelector('[data-like-count]').textContent),
      liked:like.getAttribute('aria-pressed') === 'true'
    });

    const ratio = Number(thumb.getAttribute('width')) / Number(thumb.getAttribute('height'));
    this.dialog.style.setProperty('--art-ratio', Number.isFinite(ratio) && ratio > 0 ? ratio : 1);
    const video = card.dataset.video;
    const media = document.createElement(video ? 'video' : 'img');
    if (video) {
      media.controls = media.playsInline = media.muted = true;
      media.setAttribute('aria-label', title);
      if (thumb.tagName === 'IMG') media.poster = thumb.src;
      media.src = video;
    } else {
      media.alt = thumb.alt || title;
      media.src = thumb.src;
    }
    this.art.replaceChildren(media);
    this.status.textContent = this.likeStatus.textContent = '';
    this.form.reset();
    this.input.readOnly = false;
    this.list.replaceChildren();
    this.count.textContent = '';
    this.loadComments();
    this.dialog.showModal();
    this.scroll.scrollTop = 0;
    if (video) media.play().catch(() => { /* The native play button remains available. */ });
  }

  close() {
    this.dialog.close();
    this.clear();
  }

  clear() {
    this.current = null;
    this.art.querySelector('video')?.pause();
    this.art.replaceChildren();
  }

  updateSend() {
    this.send.disabled = !this.current?.ready || this.input.readOnly || !this.input.value.trim();
  }

  async loadComments() {
    const view = this.current;
    this.loading.textContent = 'Loading comments…';
    this.retry.hidden = this.empty.hidden = true;
    this.updateSend();
    try {
      // The first wall request also sets the anonymous visitor cookie.
      if (!await this.wall.serviceReady()) throw new Error('Offline.');
      // Reopening the same print must not race a comment still being saved.
      const pending = this.pendingPosts.get(view.path);
      if (pending) await pending.catch(() => {});
      if (this.current !== view) return;
      const {comments} = this.wall.endpoint
        ? await this.wall.request('GET', null, view.path, null, view.creator)
        : {comments:this.wall.previewComments.get(view.path) || []};
      if (this.current !== view) return;
      if (!Array.isArray(comments)) throw new Error('Invalid comments.');
      this.list.replaceChildren(...comments.map(entry => this.commentRow(entry)));
      this.showCount();
      this.loading.textContent = '';
      view.ready = true;
      this.updateSend();
    } catch {
      if (this.current !== view) return;
      this.loading.textContent = 'Comments are unavailable.';
      this.retry.hidden = false;
    }
  }

  commentRow(entry) {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = entry.mine ? 'Nell' : entry.author || defaultAuthor;
    const avatar = document.createElement('span');
    avatar.className = 'km-idea-card__avatar';
    showLevel(avatar, entry.authorLevel ?? entry.author_level ?? entry.level, this.wall.template);
    const text = document.createElement('p');
    text.textContent = entry.text;
    item.append(avatar, name, text);
    return item;
  }

  showCount() {
    const total = this.list.childElementCount;
    this.count.textContent = total ? String(total) : '';
    this.empty.hidden = total > 0;
  }

  async postComment() {
    const view = this.current;
    const text = this.input.value.trim();
    if (!view?.ready || this.input.readOnly || !text) return;
    if (!this.wall.endpoint) {
      const comments = this.wall.previewComments.get(view.path) || [];
      const comment = {text, mine:true, authorLevel:this.wall.dataset.creatorLevel};
      comments.push(comment);
      this.wall.previewComments.set(view.path, comments);
      this.list.append(this.commentRow(comment));
      this.showCount();
      this.input.value = '';
      this.updateSend();
      this.scroll.scrollTop = this.scroll.scrollHeight;
      return;
    }
    if (view.submission?.text !== text) view.submission = {text, key:newRequestKey()};
    this.input.readOnly = true;
    this.updateSend();
    this.status.textContent = 'Posting…';
    try {
      const body = {text, author:defaultAuthor};
      const pending = this.wall.request('POST', body, view.path, view.submission.key, view.creator);
      this.pendingPosts.set(view.path, pending);
      const {comment} = await pending;
      if (this.current !== view) return;
      if (!comment?.id || typeof comment.text !== 'string') throw new Error('Missing comment.');
      this.list.append(this.commentRow(comment));
      this.showCount();
      this.input.value = '';
      this.status.textContent = '';
      view.submission = null;
      this.scroll.scrollTop = this.scroll.scrollHeight;
    } catch (error) {
      if (this.current === view) this.status.textContent = error.uploadMessage || 'Couldn’t post your comment. Try sending it again.';
    } finally {
      this.pendingPosts.delete(view.path);
      if (this.current === view) {
        this.input.readOnly = false;
        this.updateSend();
      }
    }
  }
}

if (!customElements.get('km-ideas-wall')) customElements.define('km-ideas-wall', IdeasWall);
