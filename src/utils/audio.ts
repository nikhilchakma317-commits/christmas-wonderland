export interface RadioTrack {
  name: string;
  notes: number[];
}

export const RADIO_TRACKS: RadioTrack[] = [
  {
    name: 'Last Christmas (Music Box)',
    notes: [659.25, 659.25, 587.33, 440, 659.25, 659.25, 698.46, 587.33, 587.33, 587.33, 659.25, 698.46, 659.25, 587.33, 523.25, 493.88],
  },
  {
    name: 'Silent Night (Music Box)',
    notes: [392, 440, 392, 329.6, 392, 440, 392, 329.6, 587.3, 587.3, 493.9, 523.3, 523.3, 392],
  },
  {
    name: 'Jingle Bells (Festive Chimes)',
    notes: [329.6, 329.6, 329.6, 329.6, 329.6, 329.6, 329.6, 392, 261.6, 293.7, 329.6],
  },
  {
    name: 'Winter Hearth & Wind',
    notes: [261.6, 329.6, 392, 493.9, 392, 329.6, 293.7, 349.2, 440, 392],
  },
];

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioContextClass();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playMusicBoxNote(freq: number, volumeScale = 0.05): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volumeScale), ctx.currentTime + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.85);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.9);
}

export function playGiftChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startAt = ctx.currentTime + idx * 0.08;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.06, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + 0.6);
  });
}
