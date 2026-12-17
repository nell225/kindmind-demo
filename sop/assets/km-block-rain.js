// Each set has its own photograph and destination. Keep one animation per viewport.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let shower;
// Reuse each block’s size on this page. Only its trajectory changes between showers.
const scales = [];
const palette = [
  ['#ffbcd5','#ff589b','#df2272'], ['#9bf4ff','#1ac3ec','#0085cb'],
  ['#ffffac','#ffdc38','#ff9600'], ['#baffed','#2bdfb3','#00a885'],
  ['#dfcaff','#b787ff','#8957f0'], ['#ffdeb7','#ff9d51','#f56129']
];

// Draw at double size once per mould, not on every frame of a fall.
function mould(color, studs, smile) {
  const sprite = document.createElement('canvas');
  const w = 48 * studs + 8;
  sprite.width = 2 * w;
  sprite.height = 136;
  const c = sprite.getContext('2d');
  c.scale(2, 2);
  const [light, body, lip] = color;
  function shade(y, h, ...stops) {
    const gel = c.createLinearGradient(0, y, 0, y+h);
    stops.forEach((stop,i) => gel.addColorStop(i/(stops.length-1),stop));
    return gel;
  }
  function piece(x, y, width, height, r, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x,y,width,height,r);
    c.fill();
  }
  function rim(x, y, width, height, r, stroke, size) {
    c.beginPath();
    c.roundRect(x,y,width,height,r);
    c.lineWidth = size;
    c.strokeStyle = stroke;
    c.stroke();
  }
  // The hollow parts transmit the scene. Keep reflections and the thick edges
  // bright even over dark backdrops, without fading the eyes or smile.
  for (let i = 0; i < studs; i++) {
    const x = 14 + i * 48;
    piece(x,1,28,23,9,shade(1,23,light+'cd',body+'99',lip+'bb'));
    rim(x+1,2,26,20,8,light+'b0',1.8);
    piece(x+1.5,1.5,25,8,5,'#ffffff6b');
    piece(x+5,3,10,2.6,2,'#fffffff2');
    piece(x+3,8,3,7,2,'#ffffff63');
    piece(x+22,8,4,7,2,lip+'62');
  }
  piece(1,15,w-2,51,17,shade(15,51,light+'d5',body+'a8',body+'83',body+'86',lip+'df'));
  rim(2.5,16,w-5,49,16,shade(16,49,'#ffffffcc',body+'be',lip+'b8'),3);
  rim(5.5,20,w-11,39,13,shade(20,39,light+'b0',lip+'49',light+'bd'),3);
  const side = c.createLinearGradient(0,0,w,0);
  side.addColorStop(0,body+'bb');
  side.addColorStop(.16,'#ffffff15');
  side.addColorStop(.64,'#ffffff00');
  side.addColorStop(.92,lip+'35');
  side.addColorStop(1,body+'cc');
  piece(2,17,w-4,47,15,side);
  if (!smile) {
    for(let i = 0; i < studs; i++) {
      const x = 12 + i * 48;
      rim(x,29,32,28,7,shade(29,28,lip+'80',light+'92','#ffffff4c'),2);
      piece(x+1,30,30,25,6,shade(30,25,'#ffffff44','#ffffff08',light+'31'));
    }
  }
  piece(10,19,Math.min(w*.25,25),4,3,'#ffffffdc');
  piece(9,24,3,10,2,'#ffffff83');
  piece(w-11,28,3.5,19,2,'#ffffff8e');
  piece(16,57,w-32,2.5,2,'#ffffff83');
  if (smile) {
    for (const dx of [-14,14]) {
      piece(w/2+dx-3,32,6,9,3,'#172456');
      piece(w/2+dx-5,43,10,4,2,'#fb39755c');
    }
    c.beginPath();
    c.arc(w/2,41,6,0,Math.PI);
    c.fillStyle = '#172456';
    c.fill();
  }
  return sprite;
}

function stopRain() {
  if (!shower) return;
  cancelAnimationFrame(shower.frame);
  shower.canvas.remove();
  shower = null;
}

function rain() {
  stopRain();
  if (calm.matches || !window.CanvasRenderingContext2D || !CanvasRenderingContext2D.prototype.roundRect) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'km-block-rain';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.style.zIndex = '50';
  document.body.append(canvas);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixel = Math.min(1.5,devicePixelRatio || 1);
  canvas.width = width*pixel;
  canvas.height = height*pixel;
  ctx.scale(pixel,pixel);
  const count = Math.max(13,Math.min(34,Math.round(width/45)));
  const unit = Math.min(.98,width/880+.21,height/770);
  const cache = new Map();
  const blocks = Array.from({length:count},(_,i) => {
    const shape = [2,1,2,3,1,2,2][i%7];
    const happy = i%4 === 0;
    const paint = i%palette.length;
    const key = [shape,paint,happy].join('-');
    if (!cache.has(key)) cache.set(key,mould(palette[paint],shape,happy));
    const sprite = cache.get(key);
    scales[i] ??= .55+Math.random()*.56;
    const scale = scales[i]*unit;
    const x = width * (i+.15+Math.random()*.7)/count;
    const sign = Math.random() < .5 ? -1 : 1;
    const fall = .57+Math.random()*.19;
    const start = Math.random() * .44;
    const h = sprite.height/2*scale;
    return {
      sprite, w: sprite.width/2*scale, h, x, sign, start, fall,
      g: 2*(height+h)/(fall*fall), spin: sign*(.38+Math.random()*.9),
      shift: (Math.random()-.5)*width*.14, speed: (94+Math.random()*200)*unit,
      restitution: .47+Math.random()*.21,
    };
  });
  let zero;
  shower = {canvas};
  function draw(now) {
    zero ??= now; // Start on the first painted frame, even in a background tab.
    ctx.clearRect(0,0,width,height);
    const t = (now-zero)/1000;
    let playing = false;
    for (const b of blocks) {
      let age = t-b.start;
      if (age < 0) { playing = true; continue; }
      let x = b.x + b.shift*Math.min(1,age/b.fall);
      let above = height+b.h - .5*b.g*age*age;
      let angle = b.spin*(age/b.fall-1);
      let squash = 0;
      let opacity = 1;
      if (age >= b.fall) {
        age -= b.fall;
        angle = 0;
        above = 0;
        // Two ballistic arcs with decreasing energy. During contact the bottom
        // stays on the floor and the sides bulge, then stretch on take-off.
        let launch = b.g*b.fall*b.restitution;
        for(let hit=0;hit<2;hit++) {
          const hold = hit ? .082 : .115;
          if (age < hold) {
            squash = Math.sin(Math.PI*age/hold)*(hit ? .25 : .51);
            age = 0;
            break;
          }
          age -= hold;
          const flight = 2*launch/b.g;
          x += b.sign*b.speed*Math.min(age,flight);
          if (age < flight) {
            above = launch*age-.5*b.g*age*age;
            angle = b.spin*Math.sin(Math.PI*age/flight)*.84;
            squash = -.21*Math.sin(Math.PI*Math.min(1,age/.14));
            if (hit) opacity = Math.min(1,(flight-age)/.21);
            age = 0;
            break;
          }
          age -= flight;
          launch *= .49;
        }
        if (age > 0) continue;
      }
      playing = true;
      if (above < 105) {
        ctx.fillStyle = 'rgba(20,28,77,'+(.2*(1-above/105)*opacity)+')';
        ctx.beginPath();
        ctx.ellipse(x,height-3,b.w*(.45+squash*.36),5*unit,0,0,Math.PI*2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(x,height-above);
      ctx.rotate(angle);
      ctx.scale(1+squash*.72,1-squash);
      ctx.globalAlpha = opacity;
      ctx.drawImage(b.sprite,-b.w/2,-b.h,b.w,b.h);
      ctx.restore();
    }
    if (playing && t<3.4) shower.frame = requestAnimationFrame(draw);
    else stopRain();
  }
  shower.frame = requestAnimationFrame(draw);
}

const states = new WeakMap();

// Other scenes live in inert templates until the visitor approaches the toy.
function prepareScene(scene) {
  const template = scene?.querySelector('template');
  if (template) template.replaceWith(template.content);
}
function prepareNext(event) {
  const button = event.target.closest?.('.km-squish');
  if (!button || button.contains(event.relatedTarget) || navigator.connection?.saveData) return;
  const hero = button.closest('.km-campaign');
  const scenes = hero?.querySelectorAll('picture[data-set]');
  if (scenes?.length) prepareScene(scenes[((states.get(hero)?.index || 0) + 1) % scenes.length]);
}
document.addEventListener('pointerover', prepareNext);
document.addEventListener('focusin', prepareNext);
document.addEventListener('click', event => {
  const button = event.target.closest('.km-squish');
  if (!button) return;
  const hero = button.closest('.km-campaign');
  if (!hero) return;
  const scenes = Array.from(hero.querySelectorAll('picture[data-set]'));
  if (scenes.length < 2) return;
  const state = states.get(hero) || { index: 0 };
  clearTimeout(state.timer);
  state.index = (state.index+1)%scenes.length;
  states.set(hero,state);
  rain();
  const next = scenes[state.index];
  prepareScene(next);
  function reveal() {
    if (!hero.isConnected || scenes[state.index] !== next) return;
    hero.dataset.scene = next.dataset.set;
    scenes.forEach(scene => {
      if (scene === next) scene.removeAttribute('aria-hidden');
      else scene.setAttribute('aria-hidden','true');
    });
    const tag = hero.querySelector('.km-campaign__caption');
    if (tag) {
      tag.hidden = !next.dataset.link;
      if (tag.hidden) tag.removeAttribute('href');
      else tag.href = next.dataset.link;
      tag.querySelector('b').textContent = next.dataset.name;
    }
  }
  const photo = next.querySelector('img');
  state.timer = setTimeout(() => {
    // Keep the old scene and its link together until the next picture can paint.
    if (photo.decode) photo.decode().then(reveal, () => {
      if (photo.complete && photo.naturalWidth) reveal();
      else if (!photo.complete) photo.addEventListener('load', reveal, { once: true });
    });
    else if (photo.complete && photo.naturalWidth) reveal();
    else photo.addEventListener('load', reveal, { once: true });
  }, shower ? 470 : 0);
});
calm.addEventListener('change',stopRain);
window.addEventListener('pagehide',stopRain);
window.addEventListener('orientationchange',stopRain);

if (document.querySelector('#MainContent[data-template="index"] .km-campaign')) {
  rain();
  // A cached history entry resumes this module without running it again.
  window.addEventListener('pageshow', event => {
    if (event.persisted) rain();
  });
}
