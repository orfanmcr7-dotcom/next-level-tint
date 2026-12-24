import { useSyncExternalStore } from "react";

import { getMusicState, onMusicChange, toggleMusic } from "@/lib/music";

const titles = {
  idle: "Music plays when you tap anywhere. Tap here to start it now.",
  loading: "Music is loading. Tap to turn it off.",
  playing: "Music on. Tap to turn it off.",
  off: "Music off. Tap to turn it on.",
} as const;

/** The round sound button in the header: equalizer bars while the music plays. */
export function MusicToggle({ className = "" }: { className?: string }) {
  const state = useSyncExternalStore(onMusicChange, getMusicState, getMusicState);

  return (
    <button
      type="button"
      data-music-toggle=""
      data-state={state}
      className={`music-btn ${className}`}
      aria-label="Background music"
      aria-pressed={state === "playing" || state === "loading"}
      title={titles[state]}
      onClick={toggleMusic}
    >
      <span className="music-bars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <svg className="music-slash" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19 L19 5" />
      </svg>
    </button>
  );
}
