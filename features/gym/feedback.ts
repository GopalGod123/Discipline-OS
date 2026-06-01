"use client";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

/** Must be called from a user gesture once to unlock audio on mobile. */
export function primeAudio(): void {
  getCtx();
}

function beep(freq: number, durationMs: number, type: OscillatorType = "sine", gain = 0.08): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.start(now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.stop(now + durationMs / 1000);
  } catch {
    //
  }
}

export function vibrate(pattern: number | number[]): void {
  if (typeof navigator === "undefined") return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    //
  }
}

export function tickFeedback(): void {
  beep(880, 60, "triangle", 0.05);
  vibrate(15);
}

export function restCompleteFeedback(): void {
  beep(660, 140, "sine", 0.09);
  setTimeout(() => beep(990, 200, "sine", 0.09), 150);
  vibrate([120, 60, 120]);
  speak("Rest complete");
}

export function workoutCompleteFeedback(): void {
  beep(523, 150);
  setTimeout(() => beep(659, 150), 160);
  setTimeout(() => beep(784, 280), 320);
  vibrate([200, 80, 200]);
}

export function speak(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    u.volume = 0.8;
    window.speechSynthesis.speak(u);
  } catch {
    //
  }
}
