// Audio: synthesized engine, wind, ring chime and harbour bell.
// No files, no network — WebAudio oscillators shaped by throttle and speed.

let audioCtx = null;
let engineOsc = null;
let engineGain = null;
let windGain = null;

function startAudio() {
  if (audioCtx || typeof AudioContext === 'undefined') return;
  audioCtx = new AudioContext();
  engineOsc = audioCtx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 62;
  const engineFilter = audioCtx.createBiquadFilter();
  engineFilter.type = 'lowpass'; engineFilter.frequency.value = 420;
  engineGain = audioCtx.createGain(); engineGain.gain.value = 0.0;
  engineOsc.connect(engineFilter).connect(engineGain).connect(audioCtx.destination);
  engineOsc.start();
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const wind = audioCtx.createBufferSource();
  wind.buffer = buffer; wind.loop = true;
  const windFilter = audioCtx.createBiquadFilter();
  windFilter.type = 'bandpass'; windFilter.frequency.value = 900;
  windGain = audioCtx.createGain(); windGain.gain.value = 0.0;
  wind.connect(windFilter).connect(windGain).connect(audioCtx.destination);
  wind.start();
}

function updateAudio(s) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  engineOsc.frequency.setTargetAtTime(48 + s.throttle * 74, t, 0.08);
  engineGain.gain.setTargetAtTime(0.015 + s.throttle * 0.05, t, 0.1);
  windGain.gain.setTargetAtTime(clamp((s.speed - 50) / 900, 0, 0.09), t, 0.15);
}

function chime(freq, when, dur, gainPeak) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine'; osc.frequency.value = freq;
  const t0 = audioCtx.currentTime + when;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function ringChime(rings) { chime(660 + rings * 110, 0, 0.7, 0.12); chime(990 + rings * 110, 0.09, 0.8, 0.08); }
function harbourBell() { chime(392, 0, 1.6, 0.14); chime(587, 0.35, 1.4, 0.1); chime(784, 0.7, 1.8, 0.08); }
function warningBuzz() { chime(164, 0, 0.32, 0.1); chime(164, 0.4, 0.32, 0.1); }
function splashDown() { chime(196, 0, 0.9, 0.12); chime(147, 0.18, 1.1, 0.1); }
