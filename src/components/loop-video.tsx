import { useEffect, useRef, useState } from "react";

import { work } from "@/content";

type Props = {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** What the clip shows, used in the play/pause button's name. */
  label: string;
  className?: string;
  buttonClassName?: string;
};

/**
 * A muted, looping clip that plays only while it's on screen.
 * It never autoplays under reduced motion, and a pause the visitor chose
 * sticks when the clip scrolls out and back in.
 */
export function LoopVideo({ src, poster, width, height, label, className, buttonClassName }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.setAttribute("muted", "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) userPaused.current = true;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Autoplay can be refused (iOS Low Power Mode); the button stays on "Play".
          if (!userPaused.current) v.play().catch(onPause);
        } else if (!v.paused) {
          v.pause();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(v);

    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.pause();
    };
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        className={className}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        type="button"
        className={`vid-toggle ${buttonClassName ?? ""}`}
        onClick={toggle}
        aria-label={`${playing ? work.pause : work.play}: ${label}`}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
          {playing ? (
            <>
              <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
              <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
            </>
          ) : (
            <path d="M4.5 2.8v10.4c0 .6.7 1 1.2.6l8-5.2c.5-.3.5-.9 0-1.2l-8-5.2c-.5-.4-1.2 0-1.2.6Z" />
          )}
        </svg>
      </button>
    </>
  );
}
