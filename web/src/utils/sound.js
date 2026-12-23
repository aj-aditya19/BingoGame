const KEY = "bingo-muted";
let ctx = null;
let muted = false;
try {
  muted = localStorage.getItem(KEY) === "1";
} catch {}

const SOUNDS = {
  click: { type: "triangle", notes: [[420, 0, 0.05]] },
  call: {
    type: "sine",
    notes: [
      [520, 0, 0.08],
      [780, 0.06, 0.12],
    ],
  },
  turn: {
    type: "sine",
    notes: [
      [660, 0.3, 0.1],
      [880, 0.42, 0.18],
    ],
  },
  line: {
    type: "triangle",
    notes: [
      [523, 0.12, 0.12],
      [659, 0.22, 0.12],
      [784, 0.32, 0.25],
    ],
  },
  win: {
    type: "triangle",
    notes: [
      [523, 0, 0.15],
      [659, 0.14, 0.15],
      [784, 0.28, 0.15],
      [1047, 0.42, 0.5],
    ],
  },
  lose: {
    type: "sawtooth",
    notes: [
      [392, 0, 0.22],
      [330, 0.22, 0.22],
      [262, 0.44, 0.5],
    ],
  },
  draw: {
    type: "sine",
    notes: [
      [440, 0, 0.2],
      [440, 0.25, 0.35],
    ],
  },
  message: { type: "sine", notes: [[990, 0, 0.07]] },
};

const getContext = () => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

export const playSound = (name) => {
  if (muted) return;
  const audio = getContext();
  if (!audio) return;
  const { type, notes } = SOUNDS[name];
  notes.forEach(([freq, start, length]) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + start;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(
      type === "sawtooth" ? 0.07 : 0.18,
      t + 0.01,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
  });
};

export const isMuted = () => muted;

export const setMuted = (value) => {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {}
};

export const initSounds = () => {
  const onPress = () => {
    if (!muted) getContext();
  };
  const onClick = (e) => {
    const button = e.target.closest?.("button");
    if (button && !button.classList.contains("bd-cell")) playSound("click");
  };
  document.addEventListener("pointerdown", onPress);
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("pointerdown", onPress);
    document.removeEventListener("click", onClick);
  };
};
