import { rng } from '../random';

const cues = {
  step: [140, 60, .06, .035, 620],
  land: [155, 49, .14, .065, 840],
  jump: [105, 200, .09, .023, 0],
  sword: [780, 140, .17, .043, 1620],
  hit: [960, 330, .16, .066, 0],
  rasp: [130, 64, .23, .045, 460],
  flame: [220, 85, .06, .026, 550],
  door: [102, 44, .3, .061, 380],
  chest: [440, 280, .17, .035, 0],
  item: [540, 710, .14, .029, 0],
} as const;
type Cue = keyof typeof cues;
let audio: AudioContext | undefined, noise: AudioBuffer | undefined, master: GainNode | undefined;
export let muted = false;

export function unlock() {
  if (!window.AudioContext || navigator.userActivation?.hasBeenActive === false) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = muted ? 0 : .72;
    master.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const stream = noise.getChannelData(0), random = rng(836);
    for (let i = 0; i < stream.length; i++) stream[i] = random() * 2 - 1;
  }
  if (audio.state === 'suspended') void audio.resume().catch(() => {});
}

export function toggleSound() {
  muted = !muted;
  if (audio && master) master.gain.setTargetAtTime(muted ? 0 : .72, audio.currentTime, .015);
}

export function sound(cue: Cue, amount = 1) {
  if (!audio || audio.state !== 'running' || muted || !master) return;
  const [start, end, duration, volume, cutoff] = cues[cue];
  const now = audio.currentTime;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(.001, volume * amount), now + .009);
  gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
  gain.connect(master);
  let source: AudioScheduledSourceNode;
  let filter: BiquadFilterNode | undefined;
  if (cutoff) {
    const buffer = audio.createBufferSource();
    buffer.buffer = noise!;
    filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(cutoff * end / start, now + duration);
    buffer.connect(filter).connect(gain);
    source = buffer;
    buffer.start(now, now % .61);
  } else {
    const tone = audio.createOscillator();
    tone.type = cue === 'hit' ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(start, now);
    tone.frequency.exponentialRampToValueAtTime(end, now + duration);
    tone.connect(gain);
    source = tone;
    tone.start(now);
  }
  source.stop(now + duration + .015);
  source.onended = () => { source.disconnect(); filter?.disconnect(); gain.disconnect(); };
}
