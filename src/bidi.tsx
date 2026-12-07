import { type ReactNode } from 'react';

/**
 * Matches a parenthetical that contains at least one Latin letter, e.g.
 * "(SELECT *)", "(Projection)", "(Views)", "(Logical Query Processing)".
 */
const LATIN_PAREN_RE = /\([^()]*[A-Za-z][^()]*\)/g;

/**
 * Wrap Latin-script parentheticals in `<bdi>` so they render as isolated LTR
 * islands inside RTL (Persian) text.
 *
 * Without this, the bidi algorithm mirrors the ASCII parentheses of an English
 * phrase embedded in Persian: "(SELECT *)" lays out on screen as ")…(" — the
 * parentheses (and a trailing symbol like the `*`) land on the wrong sides, so
 * the phrase reads reversed. `<bdi>` isolates the parenthetical with a first-
 * strong-isolate direction (LTR here), restoring "(SELECT *)".
 *
 * Text with no Latin parenthetical is returned unchanged as a single node, so
 * this is safe to apply to any localized string (fa/en/de).
 */
export function isolateLatinParentheticals(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LATIN_PAREN_RE)) {
    const idx = match.index ?? 0;
    if (idx > last) nodes.push(text.slice(last, idx));
    nodes.push(
      <bdi key={`bdi-${idx}`}>{match[0]}</bdi>,
    );
    last = idx + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
