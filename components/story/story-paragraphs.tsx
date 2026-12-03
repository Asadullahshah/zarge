import { paragraphText, type StoryParagraph } from "@/lib/home/our-story-lede"

/**
 * The story's prose, rendered the same way wherever it is shown — the opening
 * on the home page and the whole thing on /about.
 *
 * Ordinary paragraphs join their lines into flowing prose. The "> " stanza is
 * set in serif italic with its line breaks kept, because it is written a line
 * to a thought and loses its shape if it is allowed to reflow.
 *
 * The caller passes the type classes, so each page can set its own size and
 * colour without this component knowing anything about where it is being
 * used.
 */
export function StoryParagraphs({
  paragraphs,
  proseClassName,
  stanzaClassName,
}: {
  paragraphs: StoryParagraph[]
  proseClassName: string
  stanzaClassName: string
}) {
  return (
    <>
      {paragraphs.map((paragraph, index) =>
        paragraph.italic ? (
          <StoryStanza key={index} stanza={paragraph} className={stanzaClassName} />
        ) : (
          <p key={index} className={proseClassName}>
            {paragraphText(paragraph)}
          </p>
        )
      )}
    </>
  )
}

/**
 * The closing stanza on its own — the home page shows it without the
 * paragraphs around it, so it needs to be renderable by itself.
 */
export function StoryStanza({
  stanza,
  className,
}: {
  stanza: StoryParagraph
  className: string
}) {
  return (
    <p className={className}>
      {stanza.lines.map((line, index) => (
        <span key={index}>
          {index > 0 && <br />}
          {line}
        </span>
      ))}
    </p>
  )
}
