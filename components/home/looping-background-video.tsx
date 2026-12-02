"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

type LoopingBackgroundVideoProps = {
  src: string
  poster: string
  className?: string
  /**
   * Hold the file back until the section scrolls into view. Leave this off for
   * anything at the top of the page, which should start loading immediately;
   * turn it on further down, so a section nobody has reached yet is not
   * competing with the hero for the visitor's bandwidth.
   */
  playWhenVisible?: boolean
}

/**
 * A muted video that fills its container and loops behind whatever is laid
 * over it, with the poster still standing in until the first frame can
 * actually play.
 *
 * The poster is not decoration. Autoplay is blocked outright on some phones
 * and on any browser set to save data, and a video can simply fail to load, so
 * the still underneath is what those visitors see instead of a black rectangle.
 * It is also what someone who has asked their system for reduced motion sees:
 * in that case the video is never fetched at all, which is the point — a
 * looping film is exactly the kind of movement that setting is asking us to
 * stop.
 *
 * The container must position this itself (`relative`, with a height or an
 * aspect ratio); the video and the poster both fill it absolutely.
 */
export function LoopingBackgroundVideo({
  src,
  poster,
  className = "",
  playWhenVisible = false,
}: LoopingBackgroundVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // The first frame has rendered, so the poster can fade out from over it.
  const [ready, setReady] = useState(false)
  // The file could not be played at all — stay on the poster for good.
  const [failed, setFailed] = useState(false)
  // The video is allowed to download now. Immediately, unless it was told to
  // wait for the section to come into view.
  const [allowedToLoad, setAllowedToLoad] = useState(!playWhenVisible)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setPrefersReducedMotion(query.matches)

    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (allowedToLoad) return

    const container = containerRef.current
    if (!container) return

    // Nothing to gate on without an observer, so just load — an older browser
    // should still get the film, only without the bandwidth courtesy.
    if (typeof IntersectionObserver === "undefined") {
      setAllowedToLoad(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setAllowedToLoad(true)
        observer.disconnect()
      },
      // Start a screen early, so the first frame is usually ready by the time
      // the section is actually under the visitor's eyes.
      { rootMargin: "100% 0px" }
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [allowedToLoad])

  const shouldPlay = allowedToLoad && !prefersReducedMotion && !failed

  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldPlay) return

    const tryPlay = () => {
      video.play().catch(() => {
        // Autoplay can be blocked until the visitor interacts with the page;
        // the poster stays visible, which is the honest fallback.
      })
    }

    tryPlay()

    const onCanPlay = () => {
      setReady(true)
      tryPlay()
    }

    video.addEventListener("canplay", onCanPlay)
    return () => video.removeEventListener("canplay", onCanPlay)
  }, [src, shouldPlay])

  return (
    <div ref={containerRef} className={`absolute inset-0 ${className}`}>
      <Image
        src={poster}
        alt=""
        fill
        sizes="100vw"
        className={`object-cover transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        // Only worth pre-empting the rest of the page for when this is the
        // first thing on it; a section further down can queue normally.
        priority={!playWhenVisible}
      />

      {/* Rendered only once it is allowed to play, so the browser has no
          reason to fetch several megabytes before then. */}
      {shouldPlay && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          onPlaying={() => setReady(true)}
          onError={() => setFailed(true)}
        >
          <source src={src} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
