/**
 * The checkout's two halves: white on the left for what the customer does,
 * grey on the right for what they are buying, each colour running out to its
 * own edge of the screen. On a phone they stack, and `summaryFirstOnPhone`
 * says which comes first.
 */
export function CheckoutColumns({
  main,
  summary,
  summaryFirstOnPhone = false,
}: {
  main: React.ReactNode
  summary: React.ReactNode
  summaryFirstOnPhone?: boolean
}) {
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="flex justify-center px-5 py-8 lg:justify-end lg:px-10 lg:py-10">
        <div className="w-full max-w-[580px]">{main}</div>
      </div>

      <aside
        className={`bg-[#f5f5f5] lg:order-none lg:border-l lg:border-gray-200 ${
          summaryFirstOnPhone ? "order-first border-b border-gray-200 lg:border-b-0" : "border-t border-gray-200 lg:border-t-0"
        }`}
      >
        <div className="mx-auto w-full max-w-[580px] px-5 lg:sticky lg:top-0 lg:mx-0 lg:max-w-[460px] lg:px-10 lg:py-10">
          {summary}
        </div>
      </aside>
    </div>
  )
}
