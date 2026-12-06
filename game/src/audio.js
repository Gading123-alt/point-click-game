// Procedural sound: short WebAudio blips, no audio files. Everything is
// synthesised, so the game needs no network and no assets.
export function createAudio() {
  let context = null;
  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = undefined;
      }
    }
    return context ?? null;
  }
  function blip(frequency, duration, type, volume) {
    const ctx = ensure();
    if (ctx === null) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }
  return {
    click() { blip(660, 0.07, 'sine', 0.08); },
    pickup() { blip(520, 0.09, 'triangle', 0.1); blip(780, 0.12, 'triangle', 0.08); },
    unlock() { blip(392, 0.1, 'square', 0.05); blip(523, 0.14, 'square', 0.05); },
    chime() {
      for (const [index, note] of [523, 659, 784, 1047].entries()) {
        window.setTimeout(() => blip(note, 0.35, 'sine', 0.09), index * 110);
      }
    },
    error() { blip(180, 0.16, 'sawtooth', 0.05); },
  };
}
