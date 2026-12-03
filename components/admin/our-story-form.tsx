"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { CheckCircle2, Loader2 } from "lucide-react"
import {
  paragraphText,
  parseStoryParagraphs,
  selectHomePageLede,
} from "@/lib/home/our-story-lede"

/**
 * The one place the Our Story text is written.
 *
 * It is saved to a single setting, and two pages read it: the home page,
 * which shows an opening, and /about, which shows all of it. Because the home
 * page picks its opening by position rather than by hand, this form shows
 * which paragraphs it will take as the text is typed — otherwise saving here
 * and seeing the result there is a guessing game.
 */

interface OurStoryFormProps {
  initialContent: string
}

export function OurStoryForm({ initialContent }: OurStoryFormProps) {
  const [content, setContent] = useState(initialContent)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  // Re-read as the admin types, with the same functions the two pages use, so
  // the preview can never drift from what the site will actually show.
  const { opening, closingStanza } = useMemo(() => selectHomePageLede(content), [content])
  const totalParagraphs = useMemo(() => parseStoryParagraphs(content).length, [content])

  const handleSave = async () => {
    setSaving(true)
    setError("")
    setSaved(false)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ our_story_content: content }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to save")
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      setError(err.message || "Failed to save Our Story")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-sm text-[#BDBDBD]">
        <p>
          Leave a blank line between paragraphs. Start a paragraph with{" "}
          <code className="px-1 rounded bg-black/5">&gt; </code> to show it in serif italic —
          that is the closing stanza, and its line breaks are kept as you type them.
        </p>
        <p>
          The whole story appears on the{" "}
          <span className="text-[#F7F7F7]">Our Story page</span> (/about). The home page
          shows a short opening and links to it: the first paragraph is skipped, because the
          heading beside it already says Our Story, then the next two full paragraphs and the
          closing stanza are used. The panel below shows exactly what that comes to.
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive text-destructive p-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="bg-[#121213] p-6 rounded-lg border border-[#1A1A1B] space-y-4">
        <h2 className="text-xl font-serif font-bold">Our Story</h2>
        <div>
          <Label htmlFor="ourStoryContent">Content</Label>
          <textarea
            id="ourStoryContent"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            className="mt-1 flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm font-mono leading-relaxed"
          />
          <p className="mt-2 text-xs text-[#8A8A8A]">
            {totalParagraphs} paragraph{totalParagraphs === 1 ? "" : "s"} in total.
          </p>
        </div>
      </div>

      {/* What the home page will take, rendered from the same functions the
          home page itself uses. */}
      <div className="bg-[#121213] p-6 rounded-lg border border-[#1A1A1B] space-y-4">
        <div>
          <h2 className="text-xl font-serif font-bold">On the home page</h2>
          <p className="mt-1 text-sm text-[#BDBDBD]">
            Shown beside the photograph. Everything else is on the Our Story page.
          </p>
        </div>

        {opening.length === 0 && !closingStanza ? (
          <p className="text-sm text-[#E0A800]">
            Nothing to show yet — the home page needs at least one paragraph after the
            opening line.
          </p>
        ) : (
          <div className="rounded-md bg-white p-6 space-y-4">
            <p className="font-sans text-2xl font-extralight uppercase leading-none tracking-[0.07em] text-[#111]">
              Our Story
            </p>
            {opening.map((paragraph, index) => (
              <p
                key={index}
                className="font-sans max-w-[44ch] text-sm font-light leading-[1.9] text-[#2A2724]"
              >
                {paragraphText(paragraph)}
              </p>
            ))}
            {closingStanza && (
              <p className="border-l border-[#BFA36A] pl-4 font-serif text-base italic leading-[1.5] text-[#111]">
                {closingStanza.lines.map((line, index) => (
                  <span key={index}>
                    {index > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            )}
            <p className="font-sans inline-block border-b border-[#1a1a1a] pb-1 text-[10px] uppercase tracking-[0.2em] text-[#1a1a1a]">
              Read our story
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…
            </>
          ) : (
            "Save Our Story"
          )}
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-green-500 text-sm">
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
        )}
      </div>
    </div>
  )
}
