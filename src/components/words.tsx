import { type CSSProperties, Fragment } from "react";

/**
 * A heading's text, split into words that flip in from the side as it scrolls into view
 * (see src/lib/fly.ts). Screen readers get the sentence whole.
 */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span data-words="" aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="w" style={{ "--wi": i } as CSSProperties}>
              {w}
            </span>
            {i < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </>
  );
}
