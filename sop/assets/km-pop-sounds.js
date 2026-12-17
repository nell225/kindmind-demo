// Soft Bounce, our 24-bar arrangement of Korobeiniki. Load on the first
// audible round and let the audio clock handle the loop, independent of FPS.
const musicLevel=.12;
export class PopMusic {
  constructor(url,signal) {
    this.url=url;
    this.signal=signal;
    this.offset=0;
    this.rate=1;
  }

  async play(output) {
    if (!output || this.output || this.signal.aborted) return;
    this.output=output;
    const audio=output.context;
    try {
      this.track ??= fetch(this.url,{signal:this.signal})
        .then(response=>response.arrayBuffer())
        .then(data=>audio.decodeAudioData(data));
      const buffer=await this.track;
      // Pause, mute, or retry may have happened while decoding.
      if (this.signal.aborted || this.output!==output || this.source) return;
      const source=audio.createBufferSource();
      source.buffer=buffer;
      source.loop=true;
      source.playbackRate.value=this.rate;
      const volume=audio.createGain();
      this.level=volume.gain;
      this.level.setValueAtTime(0,audio.currentTime);
      this.level.linearRampToValueAtTime(musicLevel,audio.currentTime+.024);
      source.connect(volume).connect(output);
      source.onended=()=>{source.disconnect();volume.disconnect();};
      this.begin=audio.currentTime;
      source.start(this.begin,this.offset);
      this.source=source;
    } catch {
      // A missing track must not interrupt play. Retry on the next start.
      this.track=null;
    }
  }

  // Keep the playhead in track seconds across speed changes and pauses.
  position(now) {
    return (this.offset+(now-this.begin)*this.rate)%this.source.buffer.duration;
  }

  setBoosted(enabled) {
    const rate=enabled?2:1;
    if (rate===this.rate) return;
    if (this.source) {
      const now=this.source.context.currentTime;
      this.offset=this.position(now);
      this.begin=now;
      this.source.playbackRate.setValueAtTime(rate,now);
    }
    this.rate=rate;
  }

  pause(rewind=false) {
    this.output=null;
    if (this.source) {
      const now=this.source.context.currentTime;
      this.offset=this.position(now);
      this.level.cancelScheduledValues(now);
      this.level.setTargetAtTime(0,now,.006);
      this.source.stop(now+.032);
      this.source=null;
    }
    if (rewind) {
      this.offset=0;
      this.rate=1;
    }
  }

  duck(rows) {
    if (!this.source) return;
    const now=this.source.context.currentTime;
    this.level.cancelScheduledValues(now);
    this.level.setTargetAtTime(musicLevel*.38,now,.009);
    this.level.setTargetAtTime(musicLevel,now+.12*rows,.085);
  }
}

// Schedule each layer on the audio clock, including the gaps between notes.
function tone(output, at, from, to, duration, volume, attack, dip) {
  const audio=output.context;
  const osc=audio.createOscillator();
  const gain=audio.createGain();
  osc.frequency.setValueAtTime(from,at);
  if (dip) osc.frequency.exponentialRampToValueAtTime(dip,at+duration*.24);
  osc.frequency.exponentialRampToValueAtTime(to,at+duration);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(gain).connect(output);
  osc.start(at);
  osc.stop(at+duration);
}

export function beep(output,start,end,duration=.105) {
  tone(output,output.context.currentTime,start,end,duration,.062,.009);
}

// From a single stud to a five-cell bridge or flower. A bright tap gives
// way to a lower, longer resonance as the piece gets heavier.
const pitches=[659.26,493.88,392,293.66,220];
export function land(output,cells) {
  const t=output.context.currentTime;
  const mass=Math.min(cells,pitches.length)-1;
  const pitch=pitches[mass];
  const length=.095+mass*.019;
  tone(output,t,pitch*1.36,pitch,length,.046+mass*.004,.004,pitch*.91);
  tone(output,t,pitch*2.45,pitch*2,.046,.024-mass*.004,.002);
  if (mass>0) {
    tone(output,t+.004,pitch*.68,pitch*.5,length*1.12,.011*mass,.007,pitch*.47);
  }
}

// Singles keep the original sweep, including its lift on a cascade.
// Only rows cleared in the same wave earn a rising response.
const double=[784,987.77];
const triple=[587.33,784,987.77,1174.66];
export function clearRows(output,rows,chain) {
  const t=output.context.currentTime;
  beep(output,370,880+chain*120,.25);
  if (rows<2) return;
  const notes=rows===2 ? double : triple;
  const spacing=rows===2 ? .106 : .079;
  notes.forEach((pitch,i)=>{
    const at=t+.078+i*spacing;
    const last=i===notes.length-1;
    tone(output,at,pitch*.92,pitch,last ? .22 : .135,.048,.005,pitch);
    if (last) {
      tone(output,at,pitch/2,pitch/2,.235,.026,.008);
      tone(output,at,pitch*2,pitch*2,.085,.009,.003);
    }
  });
}
