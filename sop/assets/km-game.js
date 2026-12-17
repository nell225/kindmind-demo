import './km-game-room.js';
import {BlockGame, reward} from './km-pop-engine.js';
import {PopArt} from './km-pop-art.js';
import {PopMusic,beep,land,clearRows} from './km-pop-sounds.js';
import {bindGameKeys} from './km-game-keys.js';
import {GameRewards, dailyLimit} from './km-game-rewards.js';

// Start streaming within the Play gesture. The title screen needs no audio download.
class StreamingMusic extends PopMusic {
  constructor(room, url, signal) {
    super(url, signal);
    this.media=room.querySelector('[data-pop-track]');
    this.media?.addEventListener('error',()=>this.fallback(),{signal});
  }

  // A removed merchant file or a blocked stream can still use the original
  // Web Audio player and the bundled Soft Bounce track.
  fallback() {
    if (!this.media || this.signal.aborted) return;
    const output=this.output;
    this.pause();
    this.media=null;
    if (output) super.play(output);
  }

  play(output) {
    if (!this.media) return super.play(output);
    if (!output || this.output || this.signal.aborted) return;
    this.output=output;
    try {
      if (this.media.error) return this.fallback();
      const audio=output.context;
      this.input ??= audio.createMediaElementSource(this.media);
      this.source=this.input;
      const volume=this.streamVolume=audio.createGain();
      // Keep the original mix and let PopMusic.duck lower it on clears.
      this.level=volume.gain;
      this.level.setValueAtTime(0,audio.currentTime);
      this.level.linearRampToValueAtTime(.12,audio.currentTime+.024);
      this.source.connect(volume).connect(output);
      this.media.preservesPitch=false;
      this.media.playbackRate=this.rate;
      this.media.play().catch(()=>{
        // Pausing during startup can reject an earlier play promise.
        if (this.streamVolume===volume) this.fallback();
      });
    } catch {
      this.fallback();
    }
  }

  setBoosted(enabled) {
    if (!this.media) return super.setBoosted(enabled);
    this.rate=enabled?2:1;
    this.media.playbackRate=this.rate;
  }

  pause(rewind=false) {
    if (!this.media) return super.pause(rewind);
    this.media.pause();
    this.output=null;
    this.source?.disconnect();
    this.streamVolume?.disconnect();
    this.streamVolume=this.source=null;
    if (rewind) {
      if (this.media.currentTime) this.media.currentTime=0;
      this.rate=1;
    }
  }
}

class BlockPop extends HTMLElement {
  find(selector) { return this.querySelector(selector); }

  connectedCallback() {
    this.events = new AbortController();
    const {signal} = this.events;
    const on = (selector,fn)=>this.find(selector).addEventListener('click',fn,{signal});
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.dialog = this.find('dialog');
    const room=this.closest('km-game-room');
    this.room = room;
    const icon=room.querySelector('[data-game="block-pop"] [data-icon]');
    this.art = new PopArt(this.find('[data-board]'),this.find('[data-next]'),icon);
    this.zh=document.documentElement.lang.startsWith('zh');
    this.setPlayer();
    this.music = new StreamingMusic(room,this.find('[data-sound]').dataset.music,signal);
    this.controls = [...this.querySelectorAll('[data-arrow]')];
    this.players = this.find('.pop-players');
    this.friends = this.find('.pop-friends');
    this.keys = bindGameKeys({
      signal, pad:this.find('.pop-pad'),
      active:()=>this.visible && !this.dialog.open && !this.covered(),
      move:direction=>{
        if (!this.playing) this.start();
        this.press(direction,true);
      },
      pause:()=>this.pause(),
    });
    on('[data-play]',()=>this.start());
    on('[data-sound]',()=>{
      this.soundOn = !this.soundOn;
      this.find('[data-sound]').setAttribute('aria-pressed',this.soundOn);
      if (this.soundOn) {
        this.playSound(beep,500,740);
        if (this.playing && !this.dialog.open) this.music.play(this.output);
      }
      else if (this.output) {
        this.music.pause();
        // Fade even notes scheduled for later in a multi-row clear.
        this.output.gain.linearRampToValueAtTime(0,this.audio.currentTime+.008);
        this.output=null;
      }
    });
    on('[data-help]',()=>this.help());
    on('[data-pause]',()=>this.pause());
    on('[data-primary]',()=>this.primary?.());
    on('[data-secondary]',()=>this.secondary?.());
    on('[data-close]',()=>this.dismiss());
    this.dialog.addEventListener('cancel',event=>{event.preventDefault(); this.dismiss();},{signal});
    this.soundOn=true;
    this.find('[data-play]').disabled=false;
    this.reset();
    this.restore();
    window.addEventListener('pagehide',()=>this.pause(),{signal});
    window.addEventListener('pageshow',event=>{
      if (!event.persisted) return;
      // Another game page in this tab may have continued or finished the round.
      this.setPlayer();
      if (this.playing || this.savedGame()) {
        this.dialog.close();
        this.reset();
        this.restore();
      }
    },{signal});
    window.addEventListener('online',()=>this.retry(),{signal});
    window.addEventListener('km:creator-change',()=>{
      if (!this.rewards.creator || (this.rewards.creator.current()?.id || null)===(this.rewards.owner || null)) return;
      this.saveGame();
      this.dialog.close();
      this.reset();
      this.setPlayer();
      this.restore();
    },{signal});
    this.observer = new IntersectionObserver(([entry])=>{
      this.visible = entry.intersectionRatio>=.55;
      if (!this.visible) this.pause();
      this.schedule();
    },{threshold:[0,.55]});
    this.observer.observe(this.find('.pop-machine'));
  }

  disconnectedCallback() {
    this.saveGame();
    this.dialog.close();
    this.events.abort();
    this.visible=false;
    clearTimeout(this.retryTimer);
    this.observer.disconnect();
    this.music.pause();
    this.audio?.close();
    this.audio=null;
    this.output=null;
    cancelAnimationFrame(this.frame);
    this.frame=0;
  }

  covered() {
    return !!document.querySelector('dialog[open], .km-header details[open], #cart-drawer[open]');
  }

  playSound(effect,...args) {
    if (!this.soundOn || !window.AudioContext) return;
    this.audio ??= new AudioContext();
    const audio=this.audio;
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    if (!this.output) {
      this.output=audio.createGain();
      this.output.connect(audio.destination);
    }
    effect(this.output,...args);
  }

  reset() {
    this.music.pause(true);
    // Keep the preview through Play and Help. Change scenes only between rounds.
    if (this.round) {
      const choices = this.querySelectorAll('.pop-scenery template[data-scene]');
      const next = choices[Math.floor(Math.random()*choices.length)];
      const current = this.find('.pop-scenery img');
      if (current && next?.content.firstElementChild) {
        current.replaceWith(next.content.firstElementChild);
        next.content.append(current);
        const previous = this.room.dataset.world;
        this.room.dataset.world = next.dataset.scene;
        next.dataset.scene = previous;
      }
    }
    this.round=null;
    this.runId=null;
    this.savedLines=0;
    this.needsPause=false;
    this.game=new BlockGame();
    this.art.reset();
    this.friends.getAnimations().forEach(a=>a.cancel());
    if (this.classList.contains('is-playing')) this.players.getAnimations().forEach(a=>a.cancel());
    this.elapsed=0;
    this.clock=0;
    this.playing=false;
    this.keys.clear();
    this.setStats();
    this.classList.remove('is-playing','is-boosted');
    this.find('.pop-start').hidden=false;
    this.find('[data-pause]').disabled=true;
    this.find('.pop-toast').getAnimations().forEach(a=>a.cancel());
    this.find('.pop-toast').textContent='';
    this.find('.pop-next').hidden=true;
    this.schedule();
  }

  start() {
    const friends=this.friends;
    const from=!this.motion.matches && !this.dialog.open && friends.getBoundingClientRect();
    this.dialog.close();
    this.reset();
    this.runId=crypto.randomUUID();
    this.playing=true;
    this.classList.add('is-playing');
    this.find('.pop-start').hidden=true;
    this.find('.pop-next').hidden=false;
    this.art.next(this.game.next);
    // Let the players hop from the cover to the score, wherever it sits.
    if (from?.width && friends.offsetWidth) {
      const to=friends.getBoundingClientRect();
      const x=from.left-to.left+(from.width-to.width)/2;
      const y=from.top-to.top+(from.height-to.height)/2;
      friends.animate([
        {transform:`translate(${x}px,${y}px) scale(${from.width/to.width})`},
        {transform:`translate(${x*.52}px,${y*.52-to.height*.6}px) rotate(-8deg) scale(1.4)`,offset:.42},
        {transform:'translateY(5%) rotate(3deg)',offset:.79},
        {transform:'none'}
      ],{duration:450,easing:'ease-out'});
    }
    this.find('[data-pause]').disabled=false;
    this.find('[data-announce]').textContent='Game started. Use the four arrow keys.';
    this.playSound(beep,330,659,.11);
    this.music.play(this.output);
    this.schedule();
  }

  setStats() {
    for (const key of ['points','level','lines']) {
      const field=this.find('[data-'+key+']');
      const value=String(this.game[key]);
      if (field.textContent===value) continue;
      field.textContent=value;
      if (this.playing && !this.motion.matches) field.animate(
        [{transform:'scale(1)'},{transform:'scale(1.27)'},{transform:'scale(1)'}],{duration:310});
    }
  }

  schedule() {
    this.previous=performance.now();
    this.playTick=this.previous;
    if (this.visible && !this.frame && !this.dialog.open) this.frame=requestAnimationFrame(t=>this.tick(t));
  }

  setBoosted(enabled) {
    this.classList.toggle('is-boosted',enabled);
    this.music.setBoosted(enabled);
  }

  // Count real play time even on slow frames. Only the falling physics are capped.
  advanceTime() {
    const now=performance.now();
    const {level,boostRemaining}=this.game;
    this.game.advanceTime(now-this.playTick);
    this.playTick=now;
    if (this.game.level!==level) this.setStats();
    if (boostRemaining && !this.game.boostRemaining) {
      this.setBoosted(false);
      this.find('[data-announce]').textContent='Double points ended.';
    }
  }

  tick(t) {
    this.frame=0;
    if (!this.visible || !this.playing || this.dialog.open) return;
    const delta=Math.min(90,Math.max(0,t-this.previous));
    this.previous=t;
    const motion=!this.motion.matches;
    if (this.covered()) {
      if (!this.needsPause) this.pause();
    } else if (this.needsPause) {
      this.pause();
    } else {
      this.advanceTime();
      if (this.output && !this.music.output) this.music.play(this.output);
      this.clock+=delta;
      this.elapsed+=delta;
      this.update(t,motion);
      this.art.render(this.game,this.clock,this.elapsed,motion);
      for (const key of this.controls) {
        key.classList.toggle('pressed',this.keys.held.has(key.dataset.arrow));
      }
    }
    if (!this.dialog.open) this.frame=requestAnimationFrame(time=>this.tick(time));
  }

  update(t,motion) {
    const game=this.game;
    if (game.phase==='fall') {
      for (const [direction,since] of this.keys.held) {
        if (direction==='up') continue;
        const fast=direction==='down';
        const delay=fast?46:102;
        if (t-since>=(fast?94:186) && t-this.lastPress[direction]>=delay) this.press(direction);
      }
      if (game.phase==='fall' && this.elapsed>=game.delay) {
        const remainder=this.elapsed-game.delay;
        this.press('down');
        if (game.phase==='fall') this.elapsed=remainder;
      }
    } else if (game.phase==='pop' && this.elapsed>=(motion?650:120)) {
      this.art.drops=new Map(game.release().map(({cell,distance})=>[cell,distance]));
      this.elapsed=0;
    } else if (game.phase==='settle' && this.elapsed>=(motion?300:70)) {
      game.scan();
      this.afterScan();
    }
  }

  lastPress={};
  press(direction,fromInput=false) {
    const g=this.game;
    if (g.phase!=='fall') return;
    if (fromInput && !this.motion.matches) {
      const cap=this.find('.pop-hints [data-arrow="'+direction+'"]');
      cap.animate([{transform:'scale(1)'},{transform:'scale(1.1,.8)'},{transform:'scale(.97,1.07)'},{transform:'none'}],{duration:210});
      this.find('[data-pad="'+direction+'"]').animate({opacity:[1,1,0]},{duration:300});
      const turn=direction==='left'||direction==='down'?-5:5;
      this.players.animate({transform:['none','rotate('+turn+'deg)','none']},{duration:250});
    }
    this.lastPress[direction]=performance.now();
    const dx=direction==='left'?-1:direction==='right'?1:0;
    const dy=direction==='down'?1:0;
    const turn=direction==='up';
    if (dy) this.elapsed=0;
    if (turn?g.rotate():g.move(dx,dy)) {
      this.art.shift={time:this.clock,dx,dy,turn};
      if (turn) this.playSound(beep,470,660,.08);
    } else if (dy) {
      const p=g.active;
      if (fromInput) this.advanceTime();
      g.lock();
      this.art.locked=new Set(p.cells.map(c=>g.board[p.y+c.y][p.x+c.x]));
      this.art.hit={x:p.x+p.width/2,y:p.y+p.height,color:p.color};
      this.art.lockTime=this.clock;
      this.art.shift=null;
      if (g.phase!=='pop') this.playSound(land,p.cells.length);
      this.afterScan();
    }
  }

  afterScan() {
    const g=this.game;
    this.elapsed=0;
    this.setStats();
    if (g.phase==='over') {
      this.finish();
    } else if (g.phase==='pop') {
      this.saveGame();
      const four=g.full.length>=4;
      if (four) this.setBoosted(true);
      if (!this.motion.matches) {
        this.players.animate([
          {transform:'none'},
          {transform:'translateY(-15%) rotate(-7deg)',offset:.32},
          {transform:'translateY(-13%) rotate(6deg)',offset:.56},
          {transform:'translateY(2%) rotate(-2deg)',offset:.84},
          {transform:'none'},
        ],{duration:520,easing:'ease-in-out'});
        this.querySelectorAll('.pop-flash').forEach(light=>
          light.animate({opacity:[0,1,0]},{duration:245,iterations:2}));
        this.find('.pop-earned svg').animate([
          {transform:'rotate(-10deg)'},{transform:'rotate(12deg) scale(1.24) translateY(-9%)'},
          {transform:'rotate(-17deg) scale(1.06,.9)'},{transform:'rotate(-10deg)'},
        ],{duration:490});
      }
      let label=g.full.length>1?'Big pop!':'Pop!';
      if (g.chain>1) label='Chain ×'+g.chain+'!';
      if (g.boostRemaining) label=four?'2× Boost!':'2× Pop!';
      const toast=this.find('.pop-toast');
      toast.textContent=label;
      const message=four?'Four rows! Double row points!':label;
      this.find('[data-announce]').textContent=message+' '+g.lines+' rows. '+g.points+' points.';
      toast.getAnimations().forEach(a=>a.cancel());
      toast.animate(this.motion.matches ? [{opacity:1},{opacity:0}] : [
        {opacity:0,transform:'scale(.45) rotate(-8deg)'},
        {opacity:1,transform:'scale(1.15) rotate(-6deg)',offset:.23},
        {opacity:1,transform:'scale(1) translateY(-15%)',offset:.58},
        {opacity:0,transform:'translateY(-80%)'},
      ],{duration:770,fill:'forwards'});
      this.music.duck(g.full.length);
      this.playSound(clearRows,g.full.length,g.chain);
    }
  }

  // A modal freezes the simulation clock, including a pop in progress.
  show(title) {
    this.music.pause();
    this.dialog.classList.remove('pop-success');
    this.find('.pop-daily').hidden=true;
    this.keys.clear();
    this.controls.forEach(key=>key.classList.remove('pressed'));
    this.find('#pop-dialog-title').textContent=title;
    this.find('#pop-instructions').hidden=true;
    this.find('.pop-round').hidden=true;
    this.find('.pop-result').hidden=true;
    this.find('.pop-note').textContent='';
    this.find('[data-close]').disabled=false;
    if (!this.dialog.open) this.dialog.showModal();
  }

  options(main,primary,other,secondary) {
    this.primary=primary;
    this.secondary=secondary;
    this.find('[data-primary]').textContent=main;
    this.find('[data-primary]').disabled=!primary;
    this.find('[data-secondary]').textContent=other||'';
    this.find('[data-secondary]').hidden=!secondary;
  }

  setPlayer() {
    this.rewards=new GameRewards(this.room);
    this.sessionKey=this.rewards.scope+'.game';
    this.room.querySelectorAll('[data-device-note]').forEach(note=>{ note.hidden=!this.rewards.device; });
    this.retry();
  }

  retry() {
    const player=this.rewards;
    player.retry((round,state)=>{
      if (this.rewards===player && this.round?.roundId===round.roundId && !round.checkpoint && this.dialog.open) {
        this.receipt(state);
      }
    });
  }

  score() {
    const {pieces,lines,clears}=this.game;
    return {roundId:this.runId,pieces,lines,clears:[...clears]};
  }

  // Only this tab can resume the board. Points survive closing the tab.
  saveGame() {
    if (!this.playing) return;
    const {runId,elapsed,clock,soundOn}=this;
    try {
      const saved={runId,elapsed,clock,soundOn,time:Date.now(),game:this.game.snapshot()};
      sessionStorage.setItem(this.sessionKey,JSON.stringify(saved));
    } catch { /* Session storage may be disabled independently of the ledger. */ }
    if (this.game.lines<=this.savedLines) return;
    const score=this.score();
    this.savedLines=score.lines;
    this.rewards.save({...score,checkpoint:true}).catch(()=>{
      if (this.runId===score.roundId && this.savedLines===score.lines) this.savedLines=0;
    });
  }

  savedGame() {
    try {
      const data=JSON.parse(sessionStorage.getItem(this.sessionKey));
      if (data?.runId && typeof data.runId==='string' && Number.isFinite(data.elapsed) &&
          Number.isFinite(data.clock) && Date.now()-data.time<7*86400000) return data;
    } catch { /* Start fresh if there is no readable board. */ }
    return null;
  }

  restore() {
    const saved=this.savedGame();
    if (!saved) return;
    const game=BlockGame.restore(saved.game);
    if (!game) return;
    this.game=game;
    this.runId=saved.runId;
    this.elapsed=saved.elapsed;
    this.clock=saved.clock;
    this.soundOn=saved.soundOn;
    this.find('[data-sound]').setAttribute('aria-pressed',this.soundOn);
    this.playing=true;
    this.classList.add('is-playing');
    this.find('.pop-start').hidden=true;
    this.find('.pop-next').hidden=false;
    this.find('[data-pause]').disabled=false;
    this.setBoosted(game.boostRemaining>0);
    this.setStats();
    this.art.render(game,this.clock,this.elapsed,false);
    this.pause();
  }

  dismiss() {
    this.dialog.close();
    if (!this.playing) this.reset();
    else {
      if (!this.visible) this.find('.pop-machine').scrollIntoView({block:'center',behavior:'instant'});
      if (!this.output) this.playSound(beep,330,659,.11);
      this.music.play(this.output);
    }
    this.schedule();
  }

  help() {
    this.show('How to play');
    this.find('#pop-instructions').hidden=false;
    this.options(this.playing?'Resume':'Got it',()=>this.dismiss());
  }

  pause() {
    if (!this.playing) return;
    this.saveGame();
    this.keys.clear();
    this.music.pause();
    if (this.dialog.open) return;
    this.needsPause=this.covered();
    if (this.needsPause) return;
    this.show(this.zh?'游戏暂停':'Game paused');
    this.options(this.zh?'继续游戏':'Resume',()=>this.dismiss(),this.zh?'结束游戏':'End game',()=>this.finish());
  }

  async finish() {
    if (!this.playing) return;
    this.playing=false;
    const round=this.round=this.score();
    const zh=this.zh;
    const points=reward(round.clears);
    this.game.boostRemaining=0;
    this.setBoosted(false);
    this.find('[data-pause]').disabled=true;
    const task=points ? this.rewards.save(round) : this.rewards.request();
    try { sessionStorage.removeItem(this.sessionKey); } catch { /* No session storage. */ }
    this.show(zh?'本局结束':'Round complete!');
    this.dialog.classList.add('pop-success');
    this.options(zh?'再玩一局':'Play again',()=>this.start(),zh?'完成':'Done',()=>this.dismiss());
    const stats=this.find('.pop-round');
    stats.hidden=false;
    stats.textContent=zh?'放置 '+round.pieces+' 块 · 消除 '+round.lines+' 行':
      round.pieces+' placed · '+round.lines+(round.lines===1?' row':' rows')+' cleared';
    const bonus=points-reward(round.clears.map(Math.abs));
    if (bonus) stats.textContent+=' · +'+bonus+(zh?' 奖励':'\u00a0bonus');
    this.find('.pop-note').textContent=zh?'正在统计积分…':'Updating points…';
    this.find('#pop-dialog-title').focus({preventScroll:true});
    try {
      const state=await task;
      if (this.round===round && this.dialog.open) this.receipt(state);
    } catch {
      if (this.round!==round || !this.dialog.open) return;
      if (!this.rewards.device && points) {
        clearTimeout(this.retryTimer);
        this.retryTimer=setTimeout(()=>this.retry(),3000);
      }
      this.find('.pop-note').textContent=this.rewards.device
        ? (zh?'无法保存积分，请允许浏览器存储数据。':'Allow browser storage to save your points.')
        : (zh?'积分暂未确认，联网后将自动重试。':'Points pending. We’ll retry when you’re online.');
    }
  }

  receipt(state) {
    const zh=this.zh;
    const note=this.find('.pop-note');
    if (state.code==='round_mismatch') {
      note.textContent=zh?'本局进度不一致，已保留之前的积分。':'This round changed. Your previous points are safe.';
      return;
    }
    const points=state.awarded || 0;
    if (points) this.find('#pop-dialog-title').textContent=zh?'积分已到账！':'Points added!';
    const result=this.find('.pop-result');
    result.hidden=false;
    result.textContent='+'+points+(zh?' 积分':points===1?' point':' points');
    this.find('.pop-daily').hidden=false;
    this.find('[data-today]').textContent=state.todayPoints+' / '+dailyLimit;
    const bar=this.find('[role="progressbar"]');
    bar.setAttribute('aria-valuemax',dailyLimit);
    bar.setAttribute('aria-valuenow',state.todayPoints);
    bar.firstElementChild.style.width=(state.todayPoints/dailyLimit*100)+'%';
    note.textContent='';
    if (state.claimed) {
      const raw=reward(this.round.clears);
      note.textContent=zh?'今日积分已满，明天还可以继续赚积分！':'Daily limit reached. Earn more tomorrow!';
      if (points<raw) {
        this.find('.pop-round').textContent=zh?'本局获得 '+raw+' 分，消除 '+this.round.lines+' 行':
          raw+(raw===1?' point':' points')+' scored · '+this.round.lines+(this.round.lines===1?' row':' rows')+' cleared';
      }
    } else if (!this.round.lines) note.textContent=zh?'消除一行就能获得积分。':'Clear a row to earn points.';
    else if (state.code==='round_used') note.textContent=zh?'本局已结算。':'This round was already counted.';
    if (points) this.playSound(beep,510,1200,.32);
  }
}
if (!customElements.get('km-block-pop')) customElements.define('km-block-pop',BlockPop);
