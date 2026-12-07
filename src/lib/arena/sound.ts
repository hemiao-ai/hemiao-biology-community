let audio: AudioContext | undefined;

function unlock() {
  if (typeof AudioContext === "undefined") return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => undefined);
  } catch {
    // 禁用音频时仍可完成挑战。
  }
}

function play(notes: number[], duration = 0.1) {
  if (!audio || audio.state !== "running") return;
  const context = audio;
  notes.forEach((frequency, index) => {
    const startsAt = context.currentTime + index * duration;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.045, startsAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startsAt + duration);
    tone.connect(gain);
    gain.connect(context.destination);
    tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    tone.start(startsAt);
    tone.stop(startsAt + duration);
  });
}

export const sfx = {
  unlock,
  countdown: (count: number) => play([640 - count * 40]),
  go: () => play([620, 780]),
  correct: (combo: number, perfect: boolean) => play([440 + Math.min(combo, 12) * 26, perfect ? 880 : 660]),
  retry: () => play([310]),
  wrong: () => play([310, 230]),
  fanfare: (grade: number) => play([440, 554, 659, 880, 1047].slice(0, grade + 1), 0.15),
};
