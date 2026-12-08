/**
 * Zargé's own WhatsApp, in one place.
 *
 * The brand sells the hoodie drop by conversation rather than by checkout, so
 * this link is a real part of the shop and not just a support contact. It used
 * to be typed into the footer alone; now the footer and every pre-order button
 * read it from here, so changing the number is editing one line rather than
 * hunting for every copy of it.
 *
 * Client-safe: strings, no database code.
 */

/**
 * The shop's WhatsApp number, international digits only — no `+`, no spaces,
 * no dashes. A Pakistani number is the country code and then the number
 * without its leading zero, so 0300 1234567 is written "923001234567".
 *
 * Empty until the real number is filled in, and while it is empty every link
 * falls back to the short link below. That fallback is the whole reason this
 * is allowed to be empty: a wrong number here would send customers into a
 * chat with a stranger, which is worse than a link that carries no message.
 */
export const ZARGE_WHATSAPP_NUMBER = ""

/**
 * The "click to chat" short link, used when no number is set above.
 *
 * It opens the conversation but cannot carry a message: WhatsApp accepts
 * `?text=` on the `wa.me/<number>` form only. Whatever greeting a customer
 * sees when they arrive through this link is the one set against the short
 * link inside the WhatsApp Business app, which no code here can reach.
 */
export const ZARGE_WHATSAPP_SHORT_LINK =
  "https://wa.me/message/CUO35KYU5FHWK1?src=qr"

/**
 * The address that opens a chat with the shop, with `message` already typed
 * into the customer's box for them.
 *
 * The message is a courtesy, not a form: WhatsApp drops it into an editable
 * box, so a customer can rewrite it or delete it before sending. Nothing may
 * depend on arriving as written.
 */
export function whatsappChatHref(message?: string): string {
  if (!ZARGE_WHATSAPP_NUMBER) return ZARGE_WHATSAPP_SHORT_LINK
  const chat = `https://wa.me/${ZARGE_WHATSAPP_NUMBER}`
  if (!message) return chat
  return `${chat}?text=${encodeURIComponent(message)}`
}

/**
 * The props every link to the chat needs, so no caller forgets `rel`.
 *
 * Pass the message a given button should open with; leave it out for a plain
 * "talk to us" link such as the footer's.
 */
export function whatsappLinkProps(message?: string) {
  return {
    href: whatsappChatHref(message),
    target: "_blank",
    // `noopener` matters on a target="_blank" link: without it the page being
    // opened is handed a reference back to this one.
    rel: "noopener noreferrer",
  } as const
}

/** The plain chat link, carrying no message. */
export const WHATSAPP_LINK_PROPS = whatsappLinkProps()
