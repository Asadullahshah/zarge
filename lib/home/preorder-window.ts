/**
 * When the next pre-order window opens, and how we say that in one short line.
 *
 * The home page hero shows a countdown above its two buttons ("10 Days To
 * Preorder"). That number is not typed into the markup anywhere — it is worked
 * out from the one date below, so the only thing to change when a drop moves is
 * `PREORDER_OPENS_ON`.
 *
 * Client-safe: plain dates and strings, no database code, so both the server
 * page and the client hero can import it.
 */

/**
 * The day the pre-order list opens, as a plain calendar date.
 *
 * Written as `YYYY-MM-DD` with a trailing `T00:00:00Z` so it means the same
 * instant no matter which timezone the server or the shopper is in.
 */
export const PREORDER_OPENS_ON = new Date("2026-12-12T00:00:00Z")

/** One whole day, in milliseconds — the unit we count down in. */
const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

/**
 * How many whole days are left before pre-orders open.
 *
 * Returns 0 once the window is open (or the date has passed), so callers never
 * have to deal with a negative count.
 */
export function daysUntilPreorderOpens(now: Date = new Date()): number {
  const millisecondsLeft = PREORDER_OPENS_ON.getTime() - now.getTime()
  if (millisecondsLeft <= 0) return 0
  return Math.ceil(millisecondsLeft / ONE_DAY_IN_MILLISECONDS)
}

/**
 * The countdown as the hero prints it, e.g. "10 Days To Preorder".
 *
 * The wording changes at the edges so it always reads like English: one day
 * left is singular, and once the window is open it says when it ends instead.
 * That last day is typed in here, so change it by hand together with
 * `HOODIE_PREORDER_ENDS_AT` in `lib/hoodies/hoodie-pricing.ts`.
 */
export function preorderCountdownLabel(daysLeft: number): string {
  if (daysLeft <= 0) return "Preorder Till Friday (18th December)"
  if (daysLeft === 1) return "1 Day To Preorder"
  return `${daysLeft} Days To Preorder`
}
