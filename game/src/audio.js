// Gobble Run — all sound is synthesised with WebAudio.
// No audio files: every gobble, chime and fanfare is an oscillator.

export function createAudio() {
  return { ctx: null, muted: false, musicTimer: null, musicStep: 0 };
}

export function ensureAudio(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, { freq = 440, freqEnd = null, dur = 0.15, type = 'sine', gain = 0.12, delay = 0 }) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + delay;
  const osc = audio.ctx.createOscillator();
  const amp = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(amp);
  amp.connect(audio.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(audio, { dur = 0.12, gain = 0.1, delay = 0, low = 1200 }) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
  const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buffer;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const amp = audio.ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(audio.ctx.destination);
  src.start(t0);
}

// The turkey's own voice: two quick descending gobbles.
export function playGobble(audio) {
  tone(audio, { freq: 320, freqEnd: 170, dur: 0.09, type: 'square', gain: 0.07 });
  tone(audio, { freq: 300, freqEnd: 150, dur: 0.11, type: 'square', gain: 0.07, delay: 0.1 });
  tone(audio, { freq: 260, freqEnd: 130, dur: 0.1, type: 'square', gain: 0.06, delay: 0.21 });
}

export function playFlap(audio) {
  noiseBurst(audio, { dur: 0.14, gain: 0.09, low: 900 });
}

export function playCornPickup(audio) {
  tone(audio, { freq: 660, dur: 0.09, type: 'triangle', gain: 0.1 });
  tone(audio, { freq: 880, dur: 0.12, type: 'triangle', gain: 0.1, delay: 0.08 });
}

export function playFeatherPickup(audio) {
  [523, 659, 784, 1047].forEach((f, i) =>
    tone(audio, { freq: f, dur: 0.14, type: 'triangle', gain: 0.09, delay: i * 0.07 }));
}

export function playStumble(audio) {
  tone(audio, { freq: 220, freqEnd: 90, dur: 0.25, type: 'sawtooth', gain: 0.1 });
  noiseBurst(audio, { dur: 0.18, gain: 0.12, low: 700 });
}

// Two-tone alarm while Farmer Gus is closing in.
export function playSpottedAlarm(audio) {
  tone(audio, { freq: 740, dur: 0.12, type: 'square', gain: 0.06 });
  tone(audio, { freq: 554, dur: 0.12, type: 'square', gain: 0.06, delay: 0.14 });
}

export function playCaughtSting(audio) {
  [392, 330, 262, 196].forEach((f, i) =>
    tone(audio, { freq: f, dur: 0.22, type: 'sawtooth', gain: 0.09, delay: i * 0.16 }));
}

export function playEscapeFanfare(audio) {
  [523, 659, 784, 1047, 1319].forEach((f, i) =>
    tone(audio, { freq: f, dur: 0.22, type: 'triangle', gain: 0.1, delay: i * 0.09 }));
  tone(audio, { freq: 1568, dur: 0.5, type: 'triangle', gain: 0.1, delay: 0.48 });
}

export function setMuted(audio, muted) {
  audio.muted = muted;
}

// A plucky little banjo-ish loop, scheduled one note at a time.
const MELODY = [392, 0, 494, 587, 0, 494, 392, 330, 0, 392, 440, 494, 0, 587, 659, 0];
const BASS = [131, 0, 0, 165, 0, 0, 196, 0, 0, 0, 165, 0, 0, 0, 196, 0];

export function startMusic(audio) {
  if (!audio.ctx || audio.musicTimer) return;
  audio.musicTimer = setInterval(() => {
    if (audio.muted || !audio.ctx) return;
    const step = audio.musicStep % MELODY.length;
    const m = MELODY[step];
    const b = BASS[step];
    if (m) tone(audio, { freq: m, dur: 0.16, type: 'triangle', gain: 0.045 });
    if (b) tone(audio, { freq: b, dur: 0.22, type: 'sine', gain: 0.06 });
    audio.musicStep++;
  }, 170);
}

export function stopMusic(audio) {
  if (audio.musicTimer) {
    clearInterval(audio.musicTimer);
    audio.musicTimer = null;
  }
}
