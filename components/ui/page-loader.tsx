/**
 * What a page shows while it loads: a thin grey line with a darker bar that
 * fills it from the left, slides off the end and starts again.
 *
 * The line says "loading" on its own, so `label` is not printed. It is what a
 * screen reader announces in place of the animation.
 */
export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <div
        role="status"
        aria-label={label}
        className="h-[3px] w-40 overflow-hidden rounded-full bg-[#d6d6d6] md:w-60"
      >
        {/* Slower, not stopped, for anyone who has asked for less motion: a
            still line would look like a page that has frozen. */}
        <div className="h-full animate-line-loader rounded-full bg-gradient-to-r from-[#8a8a8a] via-[#4a4a4a] via-60% to-[#8a8a8a] motion-reduce:[animation-duration:4s]" />
      </div>
    </div>
  )
}
