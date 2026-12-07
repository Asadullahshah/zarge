"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * The product photographs.
 *
 * There is one row of photographs here, laid side by side in a track that
 * scrolls sideways, and two sets of controls over it that suit the screen it
 * is on:
 *
 *   - on a phone the track runs edge to edge and you swipe it, with a row of
 *     dots underneath saying which photograph you are on;
 *   - from `lg` up — where the product page splits into two columns — the
 *     track is framed, the dots give way to the strip of thumbnails down the
 *     left, and arrows fade in across the photograph on hover.
 *
 * Both sets of controls do the same thing: choose a photograph. The track is
 * the one thing that moves, so the two can never disagree about which
 * photograph is the current one.
 *
 * ── Why the phone layout changed ───────────────────────────────────────────
 * The gallery used to be the thumbnail strip at every width. On a phone that
 * strip ate a quarter of the screen, and the arrows only appear on hover,
 * which a touch screen does not have — so there was no way to reach the second
 * photograph except by tapping an 80px thumbnail.
 *
 * ── Why there is no carousel library here ──────────────────────────────────
 * The swiping is CSS scroll snapping, not JavaScript. Each photograph is
 * exactly one track wide and `snap-mandatory` makes the browser settle on one
 * rather than halfway between two. Because it is the browser's own scrolling,
 * the momentum and the rubber-band at either end are the ones the operating
 * system uses everywhere else, which is the thing a hand-written carousel
 * never quite gets right. It costs nothing to download, and the photographs
 * can still be scrolled through before the JavaScript has run.
 *
 * ── Why one track rather than one layout each ──────────────────────────────
 * The obvious build is a phone layout and a desktop layout side by side, with
 * CSS hiding one. It was built that way first and it is wrong: a lazy image
 * inside a `display: none` layout is still downloaded, because the browser
 * cannot tell it will stay hidden. Every desktop visitor would have fetched
 * all of the photographs at full size to look at one. Sharing a single track
 * means each photograph exists once, and the ones you have not reached yet are
 * not fetched until you do.
 */

interface ImageGalleryProps {
  images: Array<{
    id: string
    url: string
    alt?: string
    isPrimary?: boolean
    color?: string
  }>
  productName: string
  selectedColor?: string | null
  /**
   * The shape every photograph is shown in, as a Tailwind aspect class.
   *
   * Square by default, because catalogue photography is square. The hoodie
   * drop was shot portrait on a model, and squaring those would crop the
   * picture top and bottom — which on a photograph of a person means taking
   * the head off.
   */
  aspectClassName?: string
}

/**
 * The track is the full width of the screen on a phone and about half of it
 * once the page is in two columns. 1023px rather than 1024px because
 * Tailwind's `lg` starts at 1024px, and this has to be the width below it.
 */
const IMAGE_SIZES = "(max-width: 1023px) 100vw, 50vw"

/**
 * How long the track must hold still before it is read, in milliseconds.
 *
 * Long enough to outlast the gap between two scroll events as a flick slows
 * down and snaps, short enough that the dots look like they answer the thumb.
 */
const TRACK_SETTLE_MS = 120

export function ImageGallery({
  images,
  productName,
  selectedColor,
  aspectClassName = "aspect-square",
}: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  /** The scrolling track, so the controls can move it. */
  const trackRef = useRef<HTMLDivElement>(null)
  /** False until the track has been positioned once — see the positioning effect. */
  const hasPositionedTrackRef = useRef(false)
  /** Waits for the track to stop moving — see `handleTrackScroll`. */
  const trackSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  /**
   * The mouse drag in progress, or null when nobody is dragging.
   *
   * A touch screen needs none of this: dragging the track with a finger *is*
   * scrolling, and the browser does it. A mouse is the odd one out — a native
   * scroller ignores a held-down mouse button entirely, so on a desktop the
   * photographs could only be changed with the thumbnails and the arrows. This
   * is what lets the same gesture work with a mouse: it remembers where the
   * drag started and how far along the track was at that moment, and the move
   * handler turns the distance travelled into a scroll position.
   */
  const dragRef = useRef<{ startX: number; startScrollLeft: number } | null>(null)
  /** Drives the grabbing cursor, which is the only part of a drag the page has to show. */
  const [isDragging, setIsDragging] = useState(false)

  // A timer left running after the gallery leaves the page would fire into a
  // component that is no longer there.
  useEffect(() => {
    return () => {
      if (trackSettleTimerRef.current) clearTimeout(trackSettleTimerRef.current)
    }
  }, [])

  // Find the index of the first image matching the selected color
  const findColorImageIndex = useCallback((color: string | null) => {
    if (!color || !images || images.length === 0) return null
    
    const colorLower = color.trim().toLowerCase()
    const index = images.findIndex(img => {
      const imgColor = img.color?.trim().toLowerCase() || ''
      return imgColor === colorLower
    })
    
    return index >= 0 ? index : null
  }, [images])

  const nextImage = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % images.length)
  }, [images.length])

  const prevImage = useCallback(() => {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length)
  }, [images.length])

  // When color changes, find and select the matching image
  useEffect(() => {
    if (selectedColor) {
      const colorImageIndex = findColorImageIndex(selectedColor)
      if (colorImageIndex !== null) {
        setSelectedIndex(colorImageIndex)
      }
    } else {
      // If no color selected, show primary image or first image
      const primaryIndex = images.findIndex(img => img.isPrimary)
      setSelectedIndex(primaryIndex >= 0 ? primaryIndex : 0)
    }
  }, [selectedColor, images, findColorImageIndex])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (images.length <= 1) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevImage()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        nextImage()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [images.length, prevImage, nextImage])

  /**
   * Reads the track once it has stopped, and names the photograph it landed on.
   */
  const handleTrackScroll = () => {
    // Waiting for the track to stop is what keeps the swipe and the controls
    // from undoing each other. The track moves for two reasons — a thumb, or
    // this component gliding it to a photograph someone picked — and both
    // throw off a stream of scroll events on the way. Reading any single one
    // of those mid-flight positions would name a photograph the track is only
    // passing through, make that the current one, and send the track back to
    // it, cancelling the movement in the frame it began. Reading only once the
    // movement has stopped gives one answer, and it is the photograph actually
    // on screen, whichever of the two put it there.
    if (trackSettleTimerRef.current) clearTimeout(trackSettleTimerRef.current)

    trackSettleTimerRef.current = setTimeout(() => {
      const track = trackRef.current
      if (!track || track.clientWidth === 0) return

      // A drag in progress is not a track that has stopped — it is a hand
      // holding it still for a moment. Naming a photograph now would glide the
      // track out from under the cursor. The release settles it instead.
      if (dragRef.current) return

      setSelectedIndex(photographNearestTo(track))
    }, TRACK_SETTLE_MS)
  }

  /**
   * Which photograph the track is closest to showing.
   *
   * It scrolls by whole photographs, so how far along it is, divided by the
   * width of one, is the index. Rounded because a settled scroll sits a pixel
   * or two off the mark, and clamped because a rubber-banded overscroll can
   * read a little past either end.
   */
  const photographNearestTo = (track: HTMLDivElement) => {
    const scrolledPhotographs = Math.round(track.scrollLeft / track.clientWidth)
    return Math.min(Math.max(scrolledPhotographs, 0), images.length - 1)
  }

  /**
   * Dragging the photographs with a mouse, which is the desktop half of the
   * same gesture a finger makes.
   *
   * A touch screen needs none of this — dragging the track with a finger *is*
   * scrolling, and the browser does it, momentum and all. A mouse is the odd
   * one out: a native scroller ignores a held-down mouse button completely, so
   * these three handlers do by hand what the browser does for a finger.
   */
  const handleTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || images.length <= 1) return
    // Leave every other kind of pointer to the browser. Handling touch here
    // too would mean two things scrolling the same track against each other.
    if (event.pointerType !== "mouse") return

    dragRef.current = { startX: event.clientX, startScrollLeft: track.scrollLeft }
    setIsDragging(true)

    // Snapping has to stand down for the length of the drag. It exists to stop
    // the track resting between two photographs, which is exactly what a hand
    // mid-drag is doing; left on, it would haul the track to the nearest
    // photograph after every pixel of movement.
    track.style.scrollSnapType = "none"

    // Keeps the drag alive when the cursor leaves the photograph mid-gesture,
    // which it will, because the gesture is horizontal and the frame is not
    // very wide.
    track.setPointerCapture(event.pointerId)
  }

  const handleTrackPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const track = trackRef.current
    if (!drag || !track) return

    // The photographs follow the hand: dragging left pulls the next one in.
    track.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX)
  }

  const handleTrackPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!dragRef.current || !track) return

    dragRef.current = null
    setIsDragging(false)
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId)
    }

    // A drag made of scroll positions ends wherever the hand stopped, which is
    // usually between two photographs. Snapping goes back on, and the track is
    // walked to the nearer one rather than being jerked there.
    track.style.scrollSnapType = ""

    const nearest = photographNearestTo(track)
    setSelectedIndex(nearest)
    track.scrollTo({ left: nearest * track.clientWidth, behavior: "smooth" })
  }

  /**
   * Everything that is not a swipe — a thumbnail, a dot, an arrow, the arrow
   * keys, picking a colour — changes `selectedIndex`, and this is what turns
   * that into movement.
   *
   * It never has to undo a swipe, because a swipe leaves the track exactly
   * where this would have sent it: see the early return.
   */
  useEffect(() => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return

    const targetScrollLeft = selectedIndex * track.clientWidth

    // Claimed on the first run rather than the first movement. Usually the
    // first run has nothing to do, because photograph one is already the one
    // on screen; were the flag left unclaimed until something moved, the first
    // glide a customer asked for would be the one that jumps.
    const isFirstPositioning = !hasPositionedTrackRef.current
    hasPositionedTrackRef.current = true

    // Already there, so there is nothing to move. This is the swipe case: the
    // track arrived under its own steam and the settled read above simply
    // named where it stopped.
    if (Math.abs(track.scrollLeft - targetScrollLeft) < 2) return

    track.scrollTo({
      left: targetScrollLeft,
      // The first positioning jumps rather than glides: a product whose
      // primary photograph is not the first one would otherwise be seen
      // sliding into place as the page loads.
      behavior: isFirstPositioning ? "auto" : "smooth",
    })
  }, [selectedIndex])

  if (!images || images.length === 0) {
    return (
      <div className={`relative overflow-hidden rounded-lg border border-gray-200 bg-[#f0f0ed] flex items-center justify-center ${aspectClassName}`}>
        <span className="text-gray-500">No Image Available</span>
      </div>
    )
  }

  return (
    <div className="lg:flex lg:gap-4">
      {/* The thumbnail strip, down the left of the two-column layout. A phone
          has the dots under the photographs instead. */}
      {images.length > 1 && (
        <div className="hidden lg:flex flex-col gap-2 max-h-[600px] overflow-y-auto pr-2 product-thumbnails-scroll">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setSelectedIndex(index)}
              className={`relative w-20 h-20 rounded overflow-hidden border-2 transition-all flex-shrink-0 ${
                selectedIndex === index
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-gray-200 hover:border-primary/60"
              }`}
            >
              <Image
                src={image.url}
                alt={image.alt || `${productName} - Image ${index + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="lg:flex-1">
        {/* `-mx-4` cancels the product page container's own `px-4`, so on a
            phone the photographs reach both edges of the screen. The page
            keeps its padding; only this escapes it. */}
        <div className="relative group -mx-4 lg:mx-0">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            // A drag that ends outside the window, or that the browser takes
            // over, still has to put the track down tidily.
            onPointerCancel={handleTrackPointerUp}
            className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain product-swipe-track select-none lg:rounded-lg lg:border lg:border-gray-200 ${
              // The cursor is the only part of the drag the page has to show,
              // and only a mouse has one. A grabbing hand while the button is
              // down is what tells someone the photographs move at all.
              isDragging ? "lg:cursor-grabbing" : "lg:cursor-grab"
            }`}
            // The dots and the thumbnails already say where you are, so the
            // browser's own scrollbar under the photographs would be a third
            // answer to the same question. WebKit is told in globals.css.
            style={{ scrollbarWidth: "none" }}
            role="group"
            aria-roledescription="carousel"
            aria-label={`${productName} photographs`}
          >
            {images.map((image, index) => (
              <div
                key={image.id}
                // `w-full` against the track, so one photograph is one screen
                // and the browser has an obvious place to settle. `shrink-0`
                // stops flex squeezing them all onto one screen instead.
                className={`relative w-full shrink-0 snap-center bg-[#f0f0ed] ${aspectClassName}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`Photograph ${index + 1} of ${images.length}`}
              >
                <Image
                  src={image.url}
                  alt={image.alt || `${productName} - Image ${index + 1}`}
                  fill
                  sizes={IMAGE_SIZES}
                  className="object-cover"
                  // Browsers let a photograph be dragged out of the page as a
                  // file, which on this track means every attempt to drag the
                  // gallery picks the picture up instead of moving it.
                  draggable={false}
                  // Only the photograph on screen is worth blocking the page
                  // for. The rest are fetched as they are reached, which is
                  // what keeps a visitor who looks at one photograph from
                  // downloading all of them.
                  priority={index === 0}
                />
              </div>
            ))}
          </div>

          {/* The arrows belong to the mouse, so they are not in the phone
              layout — they only appear on hover, and a touch screen has none.
              They sit outside the track, or they would scroll away with it. */}
          {images.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-black shadow-sm transition-opacity z-10 opacity-0 group-hover:opacity-100"
                onClick={prevImage}
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-black shadow-sm transition-opacity z-10 opacity-0 group-hover:opacity-100"
                onClick={nextImage}
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </Button>
            </>
          )}
        </div>

        {/* The dots: where you are, and a tap target for jumping straight
            there. One photograph needs no position indicator, and the
            thumbnail strip is the two-column layout's answer to this. */}
        {images.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2 lg:hidden">
            {images.map((image, index) => {
              const isCurrent = index === selectedIndex

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`Go to photograph ${index + 1} of ${images.length}`}
                  aria-current={isCurrent}
                  // The dot is drawn small, but the button around it is padded
                  // out to 24px so it can be hit with a thumb.
                  className="flex h-6 w-6 items-center justify-center"
                >
                  <span
                    className={`block h-1.5 w-1.5 rounded-full transition-colors ${
                      isCurrent ? "bg-black" : "bg-black/25"
                    }`}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
