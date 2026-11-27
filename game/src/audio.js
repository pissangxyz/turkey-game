// WebAudio synth sounds — no audio files, everything is generated.
export function createAudio() {
  let ctx = null;
  let muted = false;
  const audio = {
    get muted() { return muted; },
    ensure() {
      if (!ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    },
    toggleMute() { muted = !muted; return muted; },
  };

  function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    const c = audio.ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol = 0.08, delay = 0, lowpass = 1200) {
    const c = audio.ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(t0);
  }

  audio.gobble = () => { tone(320, 0.09, 'square', 0.07, 180); tone(300, 0.09, 'square', 0.07, 170, 0.1); tone(340, 0.12, 'square', 0.07, 190, 0.2); };
  audio.jump = () => tone(280, 0.16, 'sine', 0.1, 620);
  audio.slide = () => noise(0.18, 0.06, 0, 900);
  audio.corn = () => { tone(880, 0.08, 'sine', 0.09); tone(1318, 0.12, 'sine', 0.09, null, 0.07); };
  audio.hit = () => { noise(0.2, 0.16, 0, 500); tone(140, 0.25, 'sawtooth', 0.1, 60); };
  audio.nearMiss = () => tone(1500, 0.07, 'sine', 0.06, 2100);
  audio.spotted = () => { tone(880, 0.09, 'square', 0.08, 660); tone(660, 0.14, 'square', 0.09, 440, 0.1); };
  audio.caught = () => { tone(392, 0.22, 'sawtooth', 0.1, 370); tone(311, 0.22, 'sawtooth', 0.1, 294, 0.2); tone(233, 0.5, 'sawtooth', 0.12, 110, 0.4); };
  audio.escaped = () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.13)); };
  audio.stage = () => { tone(660, 0.1, 'triangle', 0.08); tone(990, 0.16, 'triangle', 0.08, null, 0.09); };
  return audio;
}
