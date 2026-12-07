// Suara Warung Senja: semuanya disintesis WebAudio, tanpa file audio eksternal.
// Gamelan pentatonik lembut (slendro-ish), denting cangkir, desis ketel, dan meong Oyen.
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

export function createAudio() {
  let ctx = null;
  let master = null;
  let hissNode = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      return false;
    }
    return true;
  }

  /** Nada petik seperti bonang: sine + harmonic yang cepat meredam. */
  function pluck(freq, when, dur, vol) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    overtone.type = 'triangle';
    overtone.frequency.value = freq * 2.01;
    const og = ctx.createGain();
    og.gain.value = 0.25;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    overtone.connect(og);
    og.connect(gain);
    gain.connect(master);
    osc.start(when);
    overtone.start(when);
    osc.stop(when + dur + 0.05);
    overtone.stop(when + dur + 0.05);
  }

  /** Satu motif gamelan pendek, dipakai saat langkah cerita selesai. */
  function motif() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.02;
    const notes = [0, 2, 4, 3, 1, 4];
    notes.forEach((n, i) => pluck(PENTA[n % PENTA.length], t0 + i * 0.16, 0.9, 0.22));
  }

  /** Denting cangkir: dua nada tinggi singkat. */
  function clink() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    pluck(1567.98, t0, 0.5, 0.16);
    pluck(2093.0, t0 + 0.07, 0.4, 0.1);
  }

  /** Meong Oyen: glissando naik-turun. */
  function meow() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t0);
    osc.frequency.linearRampToValueAtTime(880, t0 + 0.18);
    osc.frequency.linearRampToValueAtTime(540, t0 + 0.45);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.14, t0 + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.55);
  }

  /** Desis ketel mendidih: white noise yang difilter, hidup selama `seconds`. */
  function startHiss(seconds) {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    stopHiss();
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 5200;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    const t0 = ctx.currentTime;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.07, t0 + 0.4);
    gain.gain.setValueAtTime(0.07, t0 + Math.max(0.5, seconds - 0.4));
    gain.gain.linearRampToValueAtTime(0, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + seconds + 0.05);
    hissNode = src;
  }

  function stopHiss() {
    if (hissNode) {
      try { hissNode.stop(); } catch { /* sudah berhenti */ }
      hissNode = null;
    }
  }

  /** Arpeggio kemenangan: kopi tersaji, warung tutup dengan senyum. */
  function winChime() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.02;
    [0, 2, 4, 6, 4, 2, 0].forEach((n, i) => pluck(PENTA[n % PENTA.length], t0 + i * 0.18, 1.1, 0.2));
  }

  /** Siulan ketel saat mendidih: dua nada tinggi naik-turun. */
  function whistle() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, t0);
    osc.frequency.linearRampToValueAtTime(2400, t0 + 0.25);
    osc.frequency.linearRampToValueAtTime(1800, t0 + 0.5);
    osc.frequency.linearRampToValueAtTime(2400, t0 + 0.75);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.09, t0 + 0.05);
    gain.gain.setValueAtTime(0.09, t0 + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.95);
  }

  /** Tuangan kopi ke cangkir: desir air singkat. */
  function pour() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const len = Math.floor(ctx.sampleRate * 0.7);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    const t0 = ctx.currentTime;
    gain.gain.setValueAtTime(0.16, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  /** Jingle radio tua: motif gamelan yang lebih panjang dan riang. */
  function radioJingle() {
    if (!ensure() || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.02;
    [0, 2, 4, 6, 5, 4, 2, 0].forEach((n, i) => pluck(PENTA[n % PENTA.length], t0 + i * 0.14, 0.8, 0.16));
  }

  return {
    motif, clink, meow, startHiss, stopHiss, winChime, whistle, pour, radioJingle,
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    get muted() { return muted; },
  };
}
