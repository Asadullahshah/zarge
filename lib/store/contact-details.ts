/**
 * How to reach Zargé, in one place.
 *
 * The address and the Instagram handle were each typed out in two places —
 * the structured data in the page head and the footer — which is how a brand
 * ends up answering an inbox it closed six months ago. They live here now, and
 * the contact page, the footer and the search-engine schema all read them.
 *
 * WhatsApp is deliberately not here. It is more than a contact detail for this
 * shop — the hoodie drop is actually sold over it — so it keeps its own module
 * at lib/store/whatsapp.ts, with the message-prefilling the pre-order buttons
 * need.
 *
 * Client-safe: strings, no database code.
 */

/** The inbox a customer writes to. Monitored by the shop, not by a person. */
export const ZARGE_CUSTOMER_SERVICE_EMAIL = "customerservice@zargeofficial.com"

/** The handle, written the way it is shown to a reader. */
export const ZARGE_INSTAGRAM_HANDLE = "@zargeofficial"

/** The profile itself. */
export const ZARGE_INSTAGRAM_URL = "https://www.instagram.com/zargeofficial/"

/**
 * A `mailto:` for the inbox above, optionally with the subject line already
 * filled in.
 *
 * A courtesy and not a form: a mail client drops the subject into an editable
 * field, and some clients ignore it outright, so nothing may depend on it
 * arriving as written.
 */
export function customerServiceMailtoHref(subject?: string): string {
  const address = `mailto:${ZARGE_CUSTOMER_SERVICE_EMAIL}`
  if (!subject) return address
  return `${address}?subject=${encodeURIComponent(subject)}`
}
