"use client"

import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

/**
 * The sheet the Filter button opens on phones, holding the same filter rail
 * the desktop shows in its left-hand column.
 *
 * It renders into `document.body` through a portal rather than where it sits
 * in the tree. The page scrolls inside a transformed container, and a
 * `position: fixed` element inside a transformed ancestor is positioned
 * against that ancestor instead of the window — which put the sheet half under
 * the header. A portal takes it out of that container altogether.
 *
 * While the sheet is open the page behind it cannot scroll, so a customer
 * scrolling the filters does not quietly lose their place in the grid.
 */

export function ListingFilterSheet({
  isOpen,
  onClose,
  footerLabel,
  children,
}: {
  isOpen: boolean
  onClose: () => void
  /** The button along the bottom, e.g. "Show 12 products". */
  footerLabel: string
  children: ReactNode
}) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => setIsMounted(true), [])

  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isMounted || !isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[200] lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <span className="text-[11px] uppercase tracking-[0.2em]">Filter</span>
          <button type="button" onClick={onClose} aria-label="Close the filters">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6">{children}</div>

        <button
          type="button"
          onClick={onClose}
          className="bg-black py-4 text-[11px] uppercase tracking-[0.2em] text-white"
        >
          {footerLabel}
        </button>
      </div>
    </div>,
    document.body
  )
}
