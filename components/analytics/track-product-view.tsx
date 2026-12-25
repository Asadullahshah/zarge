"use client"

import { useEffect, useRef } from "react"
import { trackViewContent } from "@/lib/analytics/meta-pixel"

/** Tells Meta a product's page was opened. Once per product, however often it refreshes. */
export function TrackProductView({ id, name, price }: { id: string; name: string; price: number }) {
  const trackedProductId = useRef<string | null>(null)

  useEffect(() => {
    if (trackedProductId.current === id) return
    trackedProductId.current = id
    trackViewContent({ id, name, value: price })
  }, [id, name, price])

  return null
}
