import { LoopingBackgroundVideo } from "@/components/home/looping-background-video"

/**
 * The atelier film: the embroidery machines at work, running the full width of
 * the page under the collection row.
 *
 * It is the one moving thing on the home page, and it is placed deliberately
 * late — after the visitor has seen the pieces, as the answer to how they are
 * made. Nothing is laid over it, for two reasons: the band above already
 * carries the season line and the two ways into the catalogue, so a third
 * invitation here would only dilute them; and the film already has the Zargé
 * lockup and its line burned into the middle of the frame.
 *
 * That burned-in type is what sets the shape. At the footage's own 16:9 a
 * phone gets a band barely 210px tall and the line in the middle of it is too
 * small to read, so phones are given a 4:3 window onto the same frame instead
 * — a third taller, at the cost of the outer eighth of the picture down each
 * side. The lockup is centred, so the crop takes machinery, never words. From
 * the small breakpoint up the screen is wide enough that 16:9 reads properly
 * and the full frame is shown.
 *
 * The section itself is a server component — only the video inside it needs
 * the browser.
 */
export function EmbroideryFilmSection() {
  return (
    <section
      // White type is burned into the picture and the frame is dark, so the
      // header switches to its light-on-dark palette while this is behind it.
      data-theme="dark"
      aria-label="Zargé embroidery film"
      className="relative w-full overflow-hidden bg-[#0C0B0A] aspect-[4/3] sm:aspect-video"
    >
      <LoopingBackgroundVideo
        src="/video/embroidery-film.mp4"
        poster="/video/embroidery-film-poster.jpg"
        // Two thirds of the way down the page: no reason to spend the
        // visitor's bandwidth on it until they are nearly there.
        playWhenVisible
      />
    </section>
  )
}
