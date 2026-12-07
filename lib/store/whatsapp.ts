/**
 * Zargé's own WhatsApp, in one place.
 *
 * The brand sells the hoodie drop by conversation rather than by checkout, so
 * this link is a real part of the shop and not just a support contact. It used
 * to be typed into the footer alone; now the footer and every pre-order button
 * read it from here, so changing the number is editing one line rather than
 * hunting for every copy of it.
 *
 * Client-safe: a string, no database code.
 */

/**
 * The chat link.
 *
 * This is a "click to chat" short link rather than a phone number, which is
 * why nothing here pre-fills a message: the `wa.me/message/<code>` form opens
 * the conversation but carries no text with it. Writing the first message is
 * the customer's. If the plain number is ever put here instead, as
 * `https://wa.me/<number>`, a `?text=` can be appended and the pre-order
 * buttons can introduce themselves.
 */
export const ZARGE_WHATSAPP_URL = "https://wa.me/message/CUO35KYU5FHWK1?src=qr"

/** The props every link to the chat needs, so no caller forgets `rel`. */
export const WHATSAPP_LINK_PROPS = {
  href: ZARGE_WHATSAPP_URL,
  target: "_blank",
  // `noopener` matters on a target="_blank" link: without it the page being
  // opened is handed a reference back to this one.
  rel: "noopener noreferrer",
} as const
