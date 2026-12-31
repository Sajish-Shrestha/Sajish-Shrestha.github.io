// Little synth beeps, and the sound on/off choice.
let sound = true;
try {
  sound = localStorage.getItem('planet-sound') !== 'off';
} catch {
  /* storage may be blocked */
}

let audio = null;
export const beep = (from, to, length, type = 'square', delay = 0) => {
  if (!audio || !sound) return;
  const at = audio.currentTime + delay,
    o = audio.createOscillator(),
    g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  g.gain.setValueAtTime(0.06, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + length);
  o.connect(g).connect(audio.destination);
  o.start(at);
  o.stop(at + length);
};

// browsers only allow sound after a click, so the game calls this when it starts
export const unlockSound = () => {
  try {
    audio ??= new AudioContext();
    audio.resume();
  } catch {
    audio = null;
  }
};
export const soundOn = () => sound;
export const toggleSound = () => {
  sound = !sound;
  try {
    localStorage.setItem('planet-sound', sound ? 'on' : 'off');
  } catch {
    /* fine without */
  }
};
