let ctx: AudioContext | null = null;

const getCtx = () => {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};

export function playClink() {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  [2350, 3170, 4420].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18 / (i + 1), now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 - i * 0.2);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 1);
  });
}

export function playSip() {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  const len = 0.25;
  const buffer = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(600, now);
  filter.frequency.exponentialRampToValueAtTime(1800, now + len);
  const gain = ac.createGain();
  gain.gain.value = 0.25;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(now);
}
