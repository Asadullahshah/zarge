import type { Metadata } from "next"
import { Instagram, Mail } from "lucide-react"
import { ContactForm } from "@/components/contact/contact-form"
import {
  ZARGE_CUSTOMER_SERVICE_EMAIL,
  ZARGE_INSTAGRAM_HANDLE,
  ZARGE_INSTAGRAM_URL,
  customerServiceMailtoHref,
} from "@/lib/store/contact-details"
import { WHATSAPP_LINK_PROPS } from "@/lib/store/whatsapp"

/**
 * Contact: the three ways to reach Zargé, and nothing else.
 *
 * The page used to be a form and only a form. A form is a promise that
 * somebody is reading what it posts, and the shop answers on WhatsApp — so the
 * page was quietly sending customers into an inbox nobody watches while the
 * channel that does get answered was not even named here.
 *
 * So the three real channels are the page now: WhatsApp for anything about an
 * order or a pre-order, email for anything that needs a paper trail, and
 * Instagram for everything else.
 */

/**
 * The write-to-us form is not wanted for now.
 *
 * The form, its validation and its /api/contact route are all still here and
 * still wired up — only the rendering is gated — so bringing it back is a
 * change to this one flag rather than rebuilding it. A named flag rather than
 * a commented-out block: a commented block rots quietly, whereas this says in
 * the code why the form is gone.
 */
const CONTACT_FORM_ENABLED = false

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Talk to Zargé on WhatsApp, by email at customerservice@zargeofficial.com, or on Instagram.",
}

/** The WhatsApp glyph, which lucide does not carry. */
function WhatsappGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

/**
 * One way of getting hold of the shop: what it is, what it is for, and the
 * address itself spelled out.
 *
 * The whole row is the link. A customer on a phone is aiming a thumb, and a
 * card they can hit anywhere is easier to hit than the four words of a link
 * inside it.
 */
function ContactChannel({
  icon,
  name,
  detail,
  description,
  ...linkProps
}: {
  icon: React.ReactNode
  /** The channel, e.g. "WhatsApp". */
  name: string
  /** The address a customer would read out, e.g. the email itself. */
  detail: string
  /** What this one is best used for. */
  description: string
} & React.ComponentPropsWithoutRef<"a">) {
  return (
    <a
      {...linkProps}
      className="group flex items-start gap-5 border border-black/10 p-6 transition-colors duration-300 hover:border-[#B8960C] md:p-8"
    >
      <span className="mt-0.5 shrink-0 text-[#1a1a1a] transition-colors duration-300 group-hover:text-[#B8960C]">
        {icon}
      </span>

      <span className="min-w-0">
        <span className="block text-[10px] uppercase tracking-[0.3em] text-gray-500">
          {name}
        </span>
        {/* `break-words` so a long address wraps inside the card instead of
            pushing the page sideways on a narrow phone, and a notch smaller
            there so the email fits on one line and does not have to. */}
        <span className="mt-2 block break-words text-[13px] font-medium text-[#1a1a1a] transition-colors duration-300 group-hover:text-[#B8960C] sm:text-[15px]">
          {detail}
        </span>
        <span className="mt-2 block text-[13px] font-light leading-relaxed text-gray-600">
          {description}
        </span>
      </span>
    </a>
  )
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-4 text-4xl font-sans font-bold">Contact Us</h1>
        <p className="mb-10 text-[15px] font-light leading-relaxed text-gray-600">
          Have a question about a piece, an order or a pre-order? WhatsApp
          reaches us fastest.
        </p>

        <div className="space-y-4">
          <ContactChannel
            {...WHATSAPP_LINK_PROPS}
            icon={<WhatsappGlyph className="h-6 w-6" />}
            name="WhatsApp"
            detail="Message us on WhatsApp"
            description="Orders, pre-orders, sizing — this is where the drop is actually sold, so it is the quickest way to an answer."
          />

          <ContactChannel
            href={customerServiceMailtoHref()}
            icon={<Mail className="h-6 w-6" aria-hidden="true" />}
            name="Email"
            detail={ZARGE_CUSTOMER_SERVICE_EMAIL}
            description="Exchanges, returns and anything you would rather have in writing."
          />

          <ContactChannel
            href={ZARGE_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            icon={<Instagram className="h-6 w-6" aria-hidden="true" />}
            name="Instagram"
            detail={ZARGE_INSTAGRAM_HANDLE}
            description="New pieces as they are stitched, and our DMs."
          />
        </div>

        {CONTACT_FORM_ENABLED && (
          <div className="mt-12">
            <ContactForm />
          </div>
        )}
      </div>
    </div>
  )
}
