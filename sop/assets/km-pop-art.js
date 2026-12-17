import { COLS, ROWS } from './km-pop-engine.js';

// A translucent shell, a darker foot and two layers of reflected light.
// Cache each mould once. All drawing below uses one board cell as a unit.
const colors = [
  ['#ffacd9','#ff4595','#e91673','#a30e67'],
  ['#fff994','#ffda21','#ffa90b','#e7780b'],
  ['#a8ffda','#2eebbb','#00c4b4','#008fa6'],
  ['#8cfbff','#23c7ff','#1982ff','#3256d9'],
  ['#e6c1ff','#c572ff','#9e44fb','#6733cb'],
  ['#ffdc91','#ff9853','#ff632a','#da3441'],
];
const TAU = 2*Math.PI;
const clamp = n => Math.max(0,Math.min(1,n));
const smooth = n => 1 - (1-clamp(n))**3;

function ellipse(ctx, x,y,rx,ry,fill,angle=0) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,0,TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}
function rect(ctx,x,y,w,h,r,fill,stroke,weight) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}
function shine(ctx,x,y,w,h,stops) {
  const g = ctx.createLinearGradient(x,y,x+w,y+h);
  stops.forEach((stop,i) => g.addColorStop(i/(stops.length-1),stop));
  return g;
}
// A recessed centre, a thick transparent wall and a domed top catch the light
// separately. Reuse the same mould for play, the picker and the next piece.
function mould(color, w=1) {
  const [light,mid,base,dark]=colors[color];
  const texture=document.createElement('canvas');
  texture.width=192*w;
  texture.height=192;
  const c=texture.getContext('2d');
  c.scale(192,192);
  c.lineCap='round';
  const glass=(x,y,dx,dy,...stops)=>shine(c,x,y,dx,dy,stops);
  const gleam=(x,y,r,fill)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,fill);
    g.addColorStop(1,fill.slice(0,7)+'00');
    return g;
  };
  function glint(path,width,tint='#fff') {
    c.lineWidth=width;
    c.strokeStyle=tint;
    c.stroke(new Path2D(path));
  }
  for (let i=0;i<w;i++) {
    const s=i+.25;
    rect(c,s,.053,.5,.26,.066,glass(s,0,.5,0,mid,light,base,dark,base,light,mid),'#fffa',.016);
    ellipse(c,i+.5,.079,.25,.076,glass(0,.005,0,.16,light,mid,light));
    ellipse(c,i+.5,.073,.196,.052,glass(s,0,.5,0,mid,base,mid,light));
    ellipse(c,i+.41,.041,.09,.018,'#fffe',-.1);
    ellipse(c,i+.294,.13,.017,.045,'#fffb',-.25);
  }
  // The tint is strongest where the light has travelled through two walls.
  rect(c,.012,.178,w-.024,.815,.18,glass(.01,0,w,0,mid,dark,base,dark,mid),'#ffffff6b',.012);
  rect(c,.014,.137,w-.028,.812,.177,glass(0,.14,.09,.82,light,mid,base,base,mid,light),'#ffffffbd',.017);
  c.save();
  c.clip();
  rect(c,.007,.157,w-.014,.812,.16,glass(0,.14,0,.83,'#ffffffab','#ffffff00',dark+'35',dark+'56',light+'6a'));
  rect(c,.044,.221,w-.088,.702,.162,glass(0,.22,0,.7,base+'b5',dark+'83',base+'61',light+'bf'),light+'a5',.023);
  // The socket visible through each tile echoes the hollow soft blocks.
  for(let i=0;i<w;i++) {
    rect(c,i+.131,.30,.738,.548,.116,glass(i,.3,.12,.56,dark+'91',mid+'93',mid+'51',light+'98'),
      glass(i,.3,.09,.55,light+'94',dark+'30',light+'cc'),.028);
    rect(c,i+.163,.339,.674,.49,.101,glass(i,.34,.19,.51,mid+'66',base+'24',light+'53'));
  }
  c.fillStyle=gleam(w*.58,.94,w*.49,light+'9e');
  c.fillRect(0,0,w,1);
  c.fillStyle=glass(0,.175,.085,.39,'#ffffff6c','#ffffff06');
  c.fill(new Path2D('M0 .12H'+w+'V.32Q'+(.7*w)+' .3 '+(.28*w)+' .42T0 .55Z'));
  for(const edge of [0,1]) {
    c.save();
    if(edge) {c.translate(w,0);c.scale(-1,1)}
    rect(c,.012,.14,.135,.81,.056,glass(0,0,.148,0,light+'a1',mid+'63',dark+'29',light+'00'));
    glint('M.046 .392V.32Q.05 .175 .222 .172',.025,'#ffffffc9');
    glint('M.067 .67Q.06 .91 .219 .9',.028,light+'e9');
    ellipse(c,.071,.564,.017,.164,'#ffffff57');
    c.restore();
  }
  glint('M.088 .337Q.091 .216 .235 .207L.328 .205',.05);
  ellipse(c,.405,.2,.031,.021,'#fffffff5');
  ellipse(c,.203,.202,.103,.029,'#ffffff99',-.07);
  c.translate(w,0);
  c.scale(-1,1);
  glint('M.089 .708Q.087 .873 .24 .878',.035,'#ffffffb5');
  ellipse(c,.107,.797,.036,.057,'#fffe',-.45);
  ellipse(c,.139,.71,.015,.02,'#ffffffb5');
  c.restore();
  // Leave the middle optically thin so the scenery shows through the resin.
  c.globalCompositeOperation='destination-out';
  rect(c,.128,.273,w-.256,.58,.139,gleam(w*.5,.52,.51,'#ffffff46'));
  return texture;
}
function smile(c,x,y,size,blink,delighted) {
  c.save();
  c.translate(x,y);
  c.scale(size,size);
  const ink='#101645';
  for (const side of [-1,1]) {
    ellipse(c,side*.247,.072,.077,.046,'#ff79a1e0');
    ellipse(c,side*.187,-.035,.071,blink ? .013 : .092,ink);
    if (!blink) ellipse(c,side*.187-.015,-.073,.025,.029,'#fff');
  }
  c.beginPath();
  c.moveTo(-.076,.034);
  c.bezierCurveTo(-.057,delighted ? .19 : .119,.057,delighted ? .19 : .119,.076,.034);
  c.strokeStyle=ink;
  c.lineWidth=.033;
  c.lineCap='round';
  c.stroke();
  if (delighted) {
    c.fillStyle=ink;
    c.fill();
    ellipse(c,0,.123,.042,.019,'#ff94b6');
  }
  c.restore();
}
function star(c,x,y,r,tint='#ffe756') {
  c.save();
  c.translate(x,y);
  c.beginPath();
  c.moveTo(0,-r);
  for (let i=0;i<4;i++) {
    c.quadraticCurveTo(r*.08,-r*.08,r,0);
    c.rotate(Math.PI/2);
  }
  c.fillStyle=tint;
  c.fill();
  c.restore();
}
function buddy(c,skin,x,y,w,time) {
  const wave = Math.sin(time/350);
  c.save();
  c.translate(x,y-wave*.092);
  c.rotate(-.133 + wave*.043);
  c.scale(w*.5*(1-wave*.014),w*.53*(1+wave*.031));
  for (const sign of [-1,1]) {
    c.save();
    c.scale(sign,1);
    c.lineWidth=.105;
    c.strokeStyle='#ff579d';
    c.lineCap='round';
    c.beginPath();
    c.moveTo(.85,.19);
    c.quadraticCurveTo(1.12,.19,1.18,-.08+wave*.07);
    c.stroke();
    ellipse(c,1.18,-.08+wave*.07,.084,.084,'#ff71af');
    c.restore();
  }
  c.drawImage(skin,-1,-.5,2,1);
  smile(c,0,.068,1.38,time%2850>2710,true);
  c.restore();
}

export class PopArt {
  constructor(board, next, icon) {
    this.c = board.getContext('2d');
    this.c.setTransform(board.width/COLS,0,0,board.height/ROWS,0,0);
    this.preview = next.getContext('2d');
    this.tiles = colors.map((_,i)=>mould(i));
    this.duo = mould(0,2);
    this.icon(icon.getContext('2d'));
    this.reset();
  }
  reset() {
    this.c.clearRect(0,0,COLS,ROWS);
    this.drops = new Map();
    this.locked = new Set();
    this.shift = null;
    this.lastPiece = null;
    this.lockTime = -1000;
    this.hit=null;
  }
  icon(c) {
    c.setTransform(c.canvas.width/4,0,0,c.canvas.height/4,0,0);
    c.clearRect(0,0,4,4);
    c.save();
    c.translate(.47,2.16);
    c.scale(1.45,1.45);
    this.tile(c,0,0,4,false);
    this.tile(c,1,0,3,false);
    c.restore();
    star(c,.42,.79,.36,'#fff');
    star(c,3.31,.67,.24,'#fff');
    star(c,3.58,3.34,.28);
    buddy(c,this.duo,2,1.53,3.07,0);
  }
  tile(c,x,y,color,face,blink=false,joined=false) {
    const tile=this.tiles[color];
    if (joined) {
      // A seated stud sits inside the block above it.
      c.drawImage(tile,0,24,192,168,x,y,1,1);
    } else c.drawImage(tile,x,y,1,1);
    if (face) smile(c,x+.5,y+.55,1.09,blink,!blink);
  }
  piece(c,piece,blink,shineAt) {
    piece.cells.forEach(({x,y},i)=>{
      const joined=y>0 && piece.cells.some(cell=>cell.x===x && cell.y===y-1);
      this.tile(c,x,y,piece.color,i===0,blink,joined);
      // A travelling reflection crosses the upper bevel as the piece moves.
      if (shineAt!==undefined) {
        const reflection=.5+.32*Math.sin(shineAt-x*.82+y*.69);
        ellipse(c,x+reflection,y+(joined ? .082 : .204),.103,.022,'#ffffffa8',-.065);
      }
    });
  }
  next(piece) {
    if (piece === this.lastPiece) return;
    this.lastPiece=piece;
    const c=this.preview, {width,height}=c.canvas;
    const unit=Math.min(width/Math.max(piece.width,2),height/Math.max(piece.height,2));
    c.clearRect(0,0,width,height);
    c.save();
    c.translate((width-unit*piece.width)/2,(height-unit*piece.height)/2);
    c.scale(unit,unit);
    this.piece(c,piece,false);
    c.restore();
  }
  // Squish across the row, then spray gumdrop beads and glints in little arcs.
  burst(x,y,color,progress) {
    const c=this.c;
    const p=clamp(progress);
    for (let i=0;i<6;i++) {
      const a=i*TAU/6 + x*.57;
      const sx=x+.5+Math.cos(a)*smooth(p)*.87;
      const sy=y+.53+Math.sin(a)*smooth(p)*1.09-4.6*p+4.2*p*p;
      const r=(.105+.077*(i%2))*(1-p*p);
      if (i%3===0) star(c,sx,sy,r*1.7);
      else {
        const [light,mid,base]=colors[color];
        ellipse(c,sx,sy,r,r,shine(c,sx,sy-r,0,2*r,[light,mid,base,light]));
        ellipse(c,sx-.3*r,sy-.36*r,.36*r,.24*r,'#fffe',-.28);
      }
    }
  }
  render(game,time,elapsed,motion) {
    const c=this.c;
    c.clearRect(0,0,COLS,ROWS);
    this.next(game.next);
    const blink=motion && time%3000>2880;
    const popping=game.phase==='pop';
    const beads=[];
    const settle=clamp(elapsed/300);
    const press=clamp((time-this.lockTime)/370);
    if (motion && this.hit && press<1) {
      const {x,y,color}=this.hit;
      c.save();
      c.globalAlpha=(1-press)*.68;
      c.lineWidth=.095*(1-press);
      c.strokeStyle=colors[color][0];
      c.beginPath();
      c.ellipse(x,y-.14,1.45*smooth(press),.42*smooth(press),0,0,TAU);
      c.stroke();
      for (const side of [-1,1]) {
        star(c,x+side*(.58+1.28*smooth(press)),y-.54-2.8*press+1.68*press*press,.21*(1-press));
      }
      c.restore();
    }
    game.board.forEach((row,y)=>{
      const full=popping && game.full.includes(y);
      row.forEach((cell,x)=>{
        if (!cell) return;
        let squish=0, dy=0;
        if (full) {
          const p=(elapsed-20*x)/465;
          if (motion && p>.32) {
            beads.push([x,y,cell.color,(p-.32)/.68]);
            return;
          }
          if (motion && p>0) squish=p<.2?p*2.2:.44-(p-.2)*5;
        } else if (motion && game.phase==='settle' && this.drops.has(cell)) {
          dy=-this.drops.get(cell)*(1-Math.min(1,settle/.7)**2);
          if (settle>.7) squish=.21*Math.sin((settle-.7)/.3*Math.PI);
        } else if (motion && press<1 && this.locked.has(cell)) {
          squish=Math.sin(press*Math.PI*3.2)*.39*(1-press)**1.55;
        }
        const joined=!!game.board[y-1]?.[x] && !dy && !full;
        if (squish || dy) {
          c.save();
          c.translate(x+.5,y+dy+1);
          c.scale(1+.44*squish,1-squish);
          this.tile(c,-.5,-1,cell.color,cell.face,blink || squish>.19,joined);
          c.restore();
        } else this.tile(c,x,y,cell.color,cell.face,blink,joined);
      });
    });
    beads.forEach(args=>this.burst(...args));
    const p=game.active;
    if (!p) return;
    const land=game.landingY();
    if (land>p.y) {
      c.save();
      c.setLineDash([.124,.077]);
      const glow=motion ? .87+.1*Math.sin(time/210):.9;
      c.globalAlpha=glow;
      for (const {x,y} of p.cells) {
        rect(c,p.x+x+.035,land+y+.128,.93,.84,.2,colors[p.color][1]+'62','#edfaff',.043);
        ellipse(c,p.x+x+.5,land+y+.091,.195,.06,colors[p.color][0]);
      }
      c.restore();
    }
    c.save();
    c.translate(p.x,p.y);
    if (motion) {
      const breath=.021*Math.sin(time/190);
      c.translate(p.width/2,p.height);
      c.scale(1-breath*.6,1+breath);
      c.translate(-p.width/2,-p.height);
    }
    if (motion && this.shift) {
      const {time:start,dx,dy,turn}=this.shift;
      const age=clamp((time-start)/(turn?207:dy?129:170));
      const k=(1-age)**2*(1-2.31*age);
      c.translate(-dx*k,-dy*k);
      c.translate(p.width/2,p.height/2);
      c.rotate(turn?-k*Math.PI/2:dx*k*.08);
      c.scale(1-(dy ? .09 : -.108)*k,1+(dy ? .106 : -.09)*k);
      c.translate(-p.width/2,-p.height/2);
    }
    this.piece(c,p,blink,motion ? time/470 : undefined);
    c.restore();
  }
}
