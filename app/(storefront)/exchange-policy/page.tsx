import { Metadata } from "next"
import { getPolicy } from "@/lib/store/policies"
import { PolicyView } from "@/components/policies/policy-view"

/**
 * Served from a stored copy. Written in the admin panel, which throws the copy
 * away on save, so this timer is only a backstop.
 */
export const revalidate = 3600


export const metadata: Metadata = {
  title: "Return & Exchange Policy | Zarge",
  description: "Zarge's return and exchange policy.",
}

export default async function ExchangePolicyPage() {
  const { title, content } = await getPolicy("exchange")
  return <PolicyView title={title} content={content} />
}
