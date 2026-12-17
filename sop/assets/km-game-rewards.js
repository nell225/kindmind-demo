import { reward } from './km-pop-engine.js';

const storageKey = "/kindmind-demo:demo-nell:rewards:v1";
export const dailyLimit = 300;

function deviceLedger(round) {
  const day = new Intl.DateTimeFormat('sv-SE').format(new Date());
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  const sameDay = saved.day === day;
  const todayPoints = sameDay ? saved.todayPoints || 0 : 0;
  const totalPoints = saved.totalPoints || 0;
  const previous = saved.rounds ?? (saved.roundId ? {[saved.roundId]: saved.todayPoints} : {});
  const rounds = sameDay ? previous : {};
  const priorRounds = sameDay ? saved.priorRounds ?? {} : previous;
  const state = {day, todayPoints, totalPoints, claimed:todayPoints >= dailyLimit, roundId:sameDay ? saved.roundId : null};
  if (!round) return state;
  const {roundId, clears, checkpoint} = round;
  const receipt = (awarded,replayed=false) => ({
    ...state, roundId, awarded, replayed, ...(!awarded && {code:'daily_limit'})
  });
  if (Object.hasOwn(rounds,roundId)) return receipt(rounds[roundId],true);
  if (Object.hasOwn(priorRounds,roundId)) return {...state, code:'round_used', awarded:0};

  // A checkpoint may be followed by a resume, a late pagehide or the final receipt.
  // Count only additional clears, even when the previous ones hit yesterday's cap.
  const open = saved.open ?? {};
  const prior = open[roundId];
  if (prior) {
    const common = Math.min(prior.clears.length,clears.length);
    if (!prior.clears.slice(0,common).every((rows,i)=>clears[i]===rows)) {
      return {...state, code:'round_mismatch', awarded:prior.awarded};
    }
    if (checkpoint && clears.length<=prior.clears.length) return receipt(prior.awarded,true);
    if (clears.length<prior.clears.length || round.pieces<prior.pieces) {
      return {...state, code:'round_mismatch', awarded:prior.awarded};
    }
  }
  const points = Math.min(reward(clears.slice(prior?.clears.length ?? 0)),dailyLimit-todayPoints);
  if (!Number.isSafeInteger(points) || points<0 || !clears.length) throw new Error('Invalid game score');
  const awarded = (prior?.awarded ?? 0)+points;
  if (checkpoint) open[roundId] = {clears, pieces:round.pieces, awarded, updated:Date.now()};
  else {
    delete open[roundId];
    rounds[roundId] = awarded;
  }
  for (const id in open) {
    if (Date.now()-open[id].updated>7*86400000) delete open[id];
  }
  state.todayPoints += points;
  state.totalPoints += points;
  state.claimed = state.todayPoints>=dailyLimit;
  if (points) state.roundId = roundId;
  localStorage.setItem(storageKey,JSON.stringify({...state, rounds, priorRounds, open}));
  return receipt(awarded);
}

export class GameRewards {
  constructor(host) {
    this.creator = null;
    this.owner = null;
    this.device = !this.owner;
    this.scope = storageKey;
    this.pending = this.scope+'.pending.';
    this.inflight = new Map();
  }

  // Persist before any async work. Mobile browsers can be killed without an unload event.
  async save(round) {
    const key = this.pending+round.roundId;
    const body = JSON.stringify(round);
    const active = this.inflight.get(key);
    if (active?.body===body) return active.task;
    try { localStorage.setItem(key,body); } catch { /* The member service may still be available. */ }
    const task = this.request(round);
    this.inflight.set(key,{body,task});
    try {
      const state = await task;
      try {
        if (localStorage.getItem(key)===body) localStorage.removeItem(key);
      } catch { /* A retry uses the same round ID. */ }
      return state;
    } finally {
      if (this.inflight.get(key)?.task===task) this.inflight.delete(key);
    }
  }

  retry(onSaved) {
    try {
      for (let i=localStorage.length-1;i>=0;i--) {
        const key=localStorage.key(i);
        if (!key?.startsWith(this.pending) || this.inflight.has(key)) continue;
        const round=JSON.parse(localStorage.getItem(key));
        if (!round?.roundId || key!==this.pending+round.roundId || !round.clears?.length) continue;
        this.save(round).then(state=>onSaved?.(round,state)).catch(()=>{});
      }
    } catch { /* No durable storage. */ }
  }

  async request(round) {
    if (this.device) {
      return navigator.locks ? navigator.locks.request(storageKey,()=>deviceLedger(round)) : deviceLedger(round);
    }
    const headers = {Accept:'application/json'};
    if (this.creator) {
      if (this.creator.current()?.id!==this.owner) throw new Error('Player changed');
      headers['X-KindMind-Creator'] = this.owner;
    }
    if (round) headers['Content-Type'] = 'application/json';
    const response = await fetch('/apps/kindmind-game',{
      method:round?'POST':'GET', headers, cache:'no-store', keepalive:!!round,
      body:round ? JSON.stringify(round) : undefined,
      signal:AbortSignal.timeout(8500),
    });
    const state = await response.json();
    if ((!response.ok && response.status!==409) || typeof state.claimed!=='boolean' ||
        !Number.isSafeInteger(state.totalPoints) || !Number.isSafeInteger(state.todayPoints) ||
        state.todayPoints<0 || state.todayPoints>dailyLimit ||
        (round && !state.code && (state.roundId!==round.roundId || !Number.isSafeInteger(state.awarded) || state.awarded<1))) {
      throw new Error('Game points unavailable');
    }
    return state;
  }
}
