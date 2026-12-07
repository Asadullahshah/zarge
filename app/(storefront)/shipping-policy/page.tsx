import { Metadata } from "next"
import { getPolicy } from "@/lib/store/policies"
import { PolicyView } from "@/components/policies/policy-view"

/**
 * Served from a stored copy. Written in the admin panel, which throws the copy
 * away on save, so this timer is only a backstop.
 */
export const revalidate = 3600


export const metadata: Metadata = {
  title: "Shipping Policy | Zarge",
  description: "Zarge's shipping methods, timelines, and charges.",
}

export default async function ShippingPolicyPage() {
  const { title, content } = await getPolicy("shipping")
  return <PolicyView title={title} content={content} />
}
