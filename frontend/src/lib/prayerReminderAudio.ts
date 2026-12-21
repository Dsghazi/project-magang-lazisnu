"use client";

export type PrayerAudioId = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";

type AudioWindow = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

const ADZAN_REGULAR_SRC = "/audio/adzan.mp3";
const ADZAN_SUBUH_SRC = "/audio/adzan-subuh.mp3";

let sharedAudioCtx: AudioContext | null = null;
let sharedAdzanElement: HTMLAudioElement | null = null;
let adzanUnlocked = false;
let activeNodes: Array<{ stop: () => void }> = [];

function getAdzanSrc(prayerId?: PrayerAudioId): string {
  return prayerId === "subuh" ? ADZAN_SUBUH_SRC : ADZAN_REGULAR_SRC;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as AudioWindow;
  const Ctor = w.AudioContext || w.webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

function getAdzanElement(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return null;
  }
  if (!sharedAdzanElement) {
    sharedAdzanElement = new Audio(ADZAN_REGULAR_SRC);
    sharedAdzanElement.preload = "auto";
  }
  return sharedAdzanElement;
}

export async function unlockPrayerAudio(): Promise<boolean> {
  let unlocked = false;

  const ctx = getAudioContext();
  if (ctx) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.00001, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.02);
      unlocked = ctx.state === "running";
    } catch {}
  }

  const el = getAdzanElement();
  if (el && !adzanUnlocked && el.paused) {
    try {
      const prevMuted = el.muted;
      const prevVol = el.volume;
      el.muted = true;
      el.volume = 0;
      await el.play();
      el.pause();
      el.currentTime = 0;
      el.muted = prevMuted;
      el.volume = prevVol || 1;
      adzanUnlocked = true;
      unlocked = true;
    } catch {
      el.muted = false;
      el.volume = 1;
    }
  }

  return unlocked || adzanUnlocked;
}

export function stopPrayerRingtone(): void {
  for (const node of activeNodes) {
    try {
      node.stop();
    } catch {}
  }
  activeNodes = [];

  if (sharedAdzanElement) {
    try {
      sharedAdzanElement.pause();
      sharedAdzanElement.currentTime = 0;
      sharedAdzanElement.onended = null;
    } catch {}
  }
}

function scheduleChimeNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  peakGain = 0.22
): void {
  const fundamental = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  fundamental.type = "sine";
  fundamental.frequency.setValueAtTime(freq, startTime);

  harmonic.type = "triangle";
  harmonic.frequency.setValueAtTime(freq * 2, startTime);

  const harmonicGain = ctx.createGain();
  harmonicGain.gain.setValueAtTime(0.25, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  fundamental.connect(gain);
  harmonic.connect(harmonicGain);
  harmonicGain.connect(gain);
  gain.connect(ctx.destination);

  fundamental.start(startTime);
  harmonic.start(startTime);
  fundamental.stop(startTime + duration + 0.02);
  harmonic.stop(startTime + duration + 0.02);

  activeNodes.push(fundamental, harmonic);
}

/**
 * Memutar nada konfirmasi singkat saat tombol Pengingat diaktifkan.
 */
export async function playReminderConfirmChime(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    for (const node of activeNodes) {
      try {
        node.stop();
      } catch {}
    }
    activeNodes = [];

    const t = ctx.currentTime + 0.02;
    scheduleChimeNote(ctx, 523.25, t, 0.35, 0.16);
    scheduleChimeNote(ctx, 659.25, t + 0.14, 0.45, 0.18);
    return true;
  } catch {
    return false;
  }
}

async function playFallbackChime(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    const base = ctx.currentTime + 0.03;
    const notes = [
      { freq: 523.25, offset: 0.0, dur: 0.5, vol: 0.22 },
      { freq: 659.25, offset: 0.22, dur: 0.5, vol: 0.22 },
      { freq: 783.99, offset: 0.44, dur: 0.65, vol: 0.24 },
      { freq: 1046.5, offset: 0.68, dur: 0.95, vol: 0.24 },
    ];
    for (const n of notes) {
      scheduleChimeNote(ctx, n.freq, base + n.offset, n.dur, n.vol);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Memutar kumandang Adzan (Subuh khusus / reguler) saat waktu sholat tiba.
 * Jika pemutaran MP3 gagal/offline tanpa cache, otomatis fallback ke chime.
 */
export async function playPrayerRingtone(
  prayerId?: PrayerAudioId,
  onEnded?: () => void
): Promise<boolean> {
  stopPrayerRingtone();

  const el = getAdzanElement();
  if (el) {
    const targetPath = getAdzanSrc(prayerId);
    try {
      const currentPathname = el.src ? new URL(el.src, window.location.origin).pathname : "";
      if (currentPathname !== targetPath) {
        el.src = targetPath;
        el.load();
      }
      el.currentTime = 0;
      el.muted = false;
      el.volume = 1;
      el.onended = () => {
        onEnded?.();
      };
      await el.play();
      adzanUnlocked = true;
      return true;
    } catch {
      // Fallback ke nada chime Web Audio bila file belum termuat atau autoplay diblokir
    }
  }

  return playFallbackChime();
}
