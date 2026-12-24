/**
 * Background music: an original loop ("Midnight Glass", public/audio), a
 * melodic trap instrumental made for the site.
 *
 * Browsers only allow sound after the visitor taps, clicks or presses a key,
 * so the music starts on that first gesture and fades in. The loop plays
 * through Web Audio for a gapless repeat: the file holds the 32-bar loop plus
 * half a second of its own start, and we loop a window inside it, so any
 * encoder padding at the start of the file can't cause a click at the seam.
 *
 * The sound button turns it off and on; "off" is remembered on this device.
 * The music pauses while the tab is hidden.
 */

export type MusicState = "idle" | "loading" | "playing" | "off";

const SRC = `${import.meta.env.BASE_URL}audio/midnight-glass.mp3`;
const LOOP_START = 0.25; // seconds into the file
const LOOP_LENGTH = 2257920 / 44100; // exactly 32 bars at 150 BPM
const VOLUME = 0.9;
const KEY = "nlt-sound";

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let source: AudioBufferSourceNode | null = null;
let buffer: Promise<AudioBuffer> | null = null;
let suspendTimer = 0;
let state: MusicState = initialState();
const listeners = new Set<() => void>();

function initialState(): MusicState {
  try {
    if (localStorage.getItem(KEY) === "off") return "off";
  } catch {
    /* storage blocked: fall through */
  }
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return conn?.saveData ? "off" : "idle";
}

function setState(next: MusicState) {
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
}

function remember(on: boolean) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
}

function context() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
  }
  return ctx;
}

function wake() {
  if (ctx && ctx.state !== "running") void ctx.resume().catch(() => {});
}

function fade(to: number, seconds: number) {
  if (!ctx || !gain) return;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(to, now + seconds);
}

function load(c: AudioContext) {
  buffer ??= fetch(SRC)
    .then((r) => {
      if (!r.ok) throw new Error(`music ${r.status}`);
      return r.arrayBuffer();
    })
    .then((data) => c.decodeAudioData(data));
  return buffer;
}

/** Turn the music on. Call it from inside a tap, click or key press. */
export async function playMusic() {
  const c = context();
  if (!c) return;
  window.clearTimeout(suspendTimer);
  wake();
  remember(true);
  if (source) {
    setState("playing");
    fade(VOLUME, 1.2);
    return;
  }
  setState("loading");
  let buf: AudioBuffer;
  try {
    buf = await load(c);
  } catch {
    buffer = null;
    if (state === "loading") setState("idle");
    return;
  }
  if (state !== "loading" || source) return; // turned off while it loaded
  source = c.createBufferSource();
  source.buffer = buf;
  source.loop = true;
  source.loopStart = LOOP_START;
  source.loopEnd = Math.min(LOOP_START + LOOP_LENGTH, buf.duration);
  source.connect(gain!);
  source.start();
  setState("playing");
  fade(VOLUME, 2.5);
}

/** Fade the music out and remember that this visitor wants quiet. */
export function stopMusic() {
  remember(false);
  setState("off");
  fade(0, 0.5);
  window.clearTimeout(suspendTimer);
  suspendTimer = window.setTimeout(() => {
    if (state === "off") void ctx?.suspend().catch(() => {});
  }, 600);
}

export function toggleMusic() {
  if (state === "playing" || state === "loading") stopMusic();
  else void playMusic();
}

export function getMusicState() {
  return state;
}

export function onMusicChange(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Start on the first gesture anywhere on the page, and keep the audio awake after that. */
export function watchMusic() {
  const gesture = (e: Event) => {
    if (e instanceof KeyboardEvent && (e.key === "Escape" || e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey)) return;
    // The sound button handles its own clicks.
    if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
    if (state === "idle") void playMusic();
    else if (state === "playing" || state === "loading") wake();
  };
  for (const type of ["pointerdown", "pointerup", "touchend", "keydown", "click"]) {
    window.addEventListener(type, gesture, { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (!ctx || state !== "playing") return;
    if (document.hidden) void ctx.suspend().catch(() => {});
    else wake();
  });
}
