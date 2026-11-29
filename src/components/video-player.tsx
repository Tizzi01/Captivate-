"use client";

/* ============================================================================
 *  video-player.tsx — a YouTube video that is a still until it is clicked.
 *
 *  The thumbnail swaps to the real player on click. That keeps pages light (no
 *  YouTube iframes loading on arrival, no tracking until someone actually asks
 *  to watch) and keeps them quiet visually. Shared by /scripts and /editing.
 * ========================================================================= */

import { useState } from "react";

import { useSound } from "@/components/sound";
import { youtubeId } from "@/lib/youtube-id";

export function VideoPlayer({
  youtubeUrl,
  title,
  vertical = false,
}: {
  youtubeUrl: string;
  title: string;
  /** A Short: 9:16 frame, and YouTube's portrait still. */
  vertical?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  /* maxresdefault is the only still YouTube stores at full 16:9 720p. The
   * hqdefault one is 480x360, so filling a widescreen frame with it both
   * upscales and crops: that is the blur. Not every video has a maxres, and
   * for those YouTube serves a tiny placeholder rather than a 404, so fall
   * back on error. Shorts have their own portrait still, oar2. */
  const [fullRes, setFullRes] = useState(true);
  const { play } = useSound();
  const id = youtubeId(youtubeUrl);
  const aspect = vertical ? "aspect-[9/16]" : "aspect-video";
  const still = vertical
    ? fullRes
      ? "oar2"
      : "hqdefault"
    : fullRes
      ? "maxresdefault"
      : "hqdefault";

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      {id === null ? (
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={`grid ${aspect} place-items-center text-muted transition-colors duration-200 hover:text-ink`}
        >
          Watch on YouTube
        </a>
      ) : playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={`${aspect} w-full`}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            play("click");
            setPlaying(true);
          }}
          onPointerEnter={() => play("hover")}
          aria-label={`Play ${title}`}
          className={`group relative block ${aspect} w-full`}
        >
          {/* Plain img: YouTube's still, straight from their CDN. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/${still}.jpg`}
            onError={() => setFullRes(false)}
            alt=""
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            loading="lazy"
          />
          <span className="absolute inset-0 grid place-items-center bg-black/15 transition-colors duration-300 group-hover:bg-black/25">
            <span className="grid size-12 place-items-center rounded-full bg-bg/85 text-ink backdrop-blur-sm transition-transform duration-300 ease-out group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ml-0.5 size-5"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
