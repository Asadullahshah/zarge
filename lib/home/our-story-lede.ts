/**
 * The Our Story text, split into paragraphs, and the short opening the home
 * page shows.
 *
 * One field in the database holds the whole story — admins edit it at
 * /admin/our-story — and two places read it: the home page, which shows only
 * an opening, and /about, which shows all of it. Both of them parse the text
 * with the functions here, so there is one definition of what a paragraph is
 * and nobody maintains two copies of the story.
 *
 * No database import on purpose: the admin form is a client component and
 * previews its own text with `selectHomePageLede` as it is typed.
 */

/**
 * One paragraph of the story.
 *
 * `italic` marks the closing stanza — in the textarea its lines each start
 * with "> ", and it is set in serif italic wherever it is shown. Its lines are
 * kept apart because the stanza is broken deliberately, a line to a thought;
 * ordinary prose joins back into one flowing paragraph.
 */
export type StoryParagraph = {
  italic: boolean
  lines: string[]
}

/** What the home page shows: an opening, a closing stanza, and nothing else. */
export type OurStoryLede = {
  /** The two prose paragraphs that say what Zargé means and where it was made. */
  opening: StoryParagraph[]
  /** The closing stanza, or null if the admin has written no "> " block. */
  closingStanza: StoryParagraph | null
}

/**
 * A prose paragraph has to be at least this long to count as part of the
 * opening. The story is written with a lot of one-line beats ("Each design
 * tells a story without saying too much."), which carry the rhythm when you
 * read the whole thing but read as clutter in a two-paragraph opening. This
 * keeps the opening to paragraphs that actually explain something.
 */
const SUBSTANTIAL_PARAGRAPH_LENGTH = 120

/** How many prose paragraphs the home page shows before the closing stanza. */
const OPENING_PARAGRAPH_COUNT = 2

/**
 * Split the stored text into paragraphs.
 *
 * A blank line starts a new paragraph. A paragraph whose first line starts
 * with ">" is the serif italic stanza, and the marker is stripped from each of
 * its lines.
 */
export function parseStoryParagraphs(text: string): StoryParagraph[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const italic = block.startsWith(">")
      const lines = block
        .split("\n")
        .map((line) => (italic ? line.replace(/^>\s?/, "") : line).trim())
        .filter(Boolean)
      return { italic, lines }
    })
}

/** The paragraph as one string, which is how prose is measured and shown. */
export function paragraphText(paragraph: StoryParagraph): string {
  return paragraph.lines.join(" ")
}

/**
 * Pick the opening the home page shows.
 *
 * The first paragraph of the story is skipped: it is the title line ("Zargé
 * was never meant to be just clothing"), and the heading next to it already
 * says Our Story, so showing both says the same thing twice. It is still the
 * first thing anyone reads on /about.
 *
 * After that, the first two substantial prose paragraphs, then the last "> "
 * stanza in the text. Chosen by position rather than by hand, so an admin who
 * rewrites the story never has to think about which parts the home page takes.
 *
 * If the text is too short or too fragmentary for that rule to find two
 * paragraphs, it falls back to the first prose paragraphs of any length —
 * a short story should still fill the section rather than leave it half empty.
 */
export function selectHomePageLede(text: string): OurStoryLede {
  const paragraphs = parseStoryParagraphs(text)
  const afterTitleLine = paragraphs.slice(1)

  const prose = afterTitleLine.filter((p) => !p.italic)
  const substantial = prose.filter(
    (p) => paragraphText(p).length >= SUBSTANTIAL_PARAGRAPH_LENGTH
  )

  const opening = (substantial.length >= OPENING_PARAGRAPH_COUNT ? substantial : prose).slice(
    0,
    OPENING_PARAGRAPH_COUNT
  )

  const stanzas = paragraphs.filter((p) => p.italic)
  const closingStanza = stanzas.length > 0 ? stanzas[stanzas.length - 1] : null

  return { opening, closingStanza }
}
