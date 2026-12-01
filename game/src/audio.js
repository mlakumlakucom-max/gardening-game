// Sunnybrook Garden — every sound is synthesized live with WebAudio: no
// audio files, no network. A short birdsong loop plays over the garden.

export function createAudio() {
  const audio = {
    context: null,
    muted: false,
    birdsongTimer: 0,
  };

  function context() {
    if (!audio.context) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      audio.context = new Ctor();
    }
    if (audio.context.state === 'suspended') audio.context.resume();
    return audio.context;
  }

  function tone(freq, at, dur, type, gain) {
    const ctx = context();
    if (!ctx || audio.muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(gain, at + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function noise(at, dur, filterFreq, gain) {
    const ctx = context();
    if (!ctx || audio.muted) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    source.connect(filter).connect(amp).connect(ctx.destination);
    source.start(at);
  }

  function now() {
    const ctx = context();
    return ctx ? ctx.currentTime : 0;
  }

  return {
    get muted() { return audio.muted; },
    toggleMute() {
      audio.muted = !audio.muted;
      return audio.muted;
    },
    unlock() { context(); },
    plant() {
      const t = now();
      tone(320, t, 0.12, 'sine', 0.16);
      tone(520, t + 0.07, 0.14, 'sine', 0.14);
    },
    water() {
      const t = now();
      noise(t, 0.35, 1400, 0.12);
      tone(620, t + 0.05, 0.1, 'sine', 0.05);
    },
    harvest() {
      const t = now();
      [660, 830, 990].forEach((freq, i) => tone(freq, t + i * 0.08, 0.16, 'triangle', 0.14));
    },
    coin() {
      const t = now();
      tone(990, t, 0.1, 'sine', 0.12);
      tone(1320, t + 0.09, 0.18, 'sine', 0.12);
    },
    buy() {
      const t = now();
      tone(440, t, 0.09, 'triangle', 0.12);
      tone(660, t + 0.08, 0.12, 'triangle', 0.12);
    },
    error() {
      const t = now();
      tone(180, t, 0.16, 'square', 0.06);
    },
    dayEnd() {
      const t = now();
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, t + i * 0.11, 0.2, 'triangle', 0.1));
    },
    season() {
      const t = now();
      [392, 523, 659, 784, 1047].forEach((freq, i) => tone(freq, t + i * 0.09, 0.22, 'sine', 0.1));
    },
    /** A soft two-note bird chirp, called by the main loop every few seconds. */
    birdsong(dt) {
      if (audio.muted) return;
      audio.birdsongTimer -= dt;
      if (audio.birdsongTimer > 0) return;
      audio.birdsongTimer = 4 + Math.random() * 5;
      const t = now();
      const base = 2200 + Math.random() * 900;
      tone(base, t, 0.09, 'sine', 0.035);
      tone(base * 1.25, t + 0.12, 0.08, 'sine', 0.03);
      tone(base * 1.1, t + 0.26, 0.1, 'sine', 0.025);
    },
  };
}
