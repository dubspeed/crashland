// Reads the header comment of a source file and turns its first paragraph into a one-sentence purpose.
// Accepts an optional #! line, a run of // line comments, or a leading /* block comment.
// Used by tools/module-map.ts; exported separately so the tests can cover it.
export const MAX_PURPOSE_CHARS = 160;
export const NO_HEADER = '(no header comment)';

/** First comment paragraph of a file, markers stripped and whitespace collapsed; null if there is no header comment. */
export function extractHeader(text: string): string | null {
  const lines = text.replace(/^\uFEFF/, '').split('\n');
  let i = 0;
  if (lines[0]?.startsWith('#!')) i = 1;
  while (i < lines.length && (lines[i] ?? '').trim() === '') i++;
  const first = (lines[i] ?? '').trimStart();
  let bodies: string[];
  if (first.startsWith('//')) {
    bodies = [];
    for (; i < lines.length && (lines[i] ?? '').trimStart().startsWith('//'); i++) {
      bodies.push((lines[i] ?? '').trimStart().slice(2).trim());
    }
  } else if (first.startsWith('/*')) {
    const rest = lines.slice(i).join('\n');
    const end = rest.indexOf('*/');
    if (end < 0) return null;
    bodies = rest.slice(2, end).split('\n').map((line) => line.replace(/^\s*\*?/, '').trim());
  } else {
    return null;
  }
  return firstParagraph(bodies);
}

/** Joins the first non-empty run of comment lines; an empty comment line ends a paragraph. */
function firstParagraph(bodies: string[]): string | null {
  const para: string[] = [];
  for (const body of bodies) {
    if (body === '') {
      if (para.length) break;
      continue;
    }
    para.push(body);
  }
  return para.length ? para.join(' ').replace(/\s+/g, ' ').trim() : null;
}

/** The text up to and including the first ". ", or the whole paragraph if there is none. */
export function firstSentence(paragraph: string): string {
  const cut = paragraph.indexOf('. ');
  return cut < 0 ? paragraph : paragraph.slice(0, cut + 1);
}

/** A markdown table cell: cut to MAX_PURPOSE_CHARS (ellipsis included), with pipes escaped. */
export function tableCell(sentence: string): string {
  const short = sentence.length > MAX_PURPOSE_CHARS
    ? `${sentence.slice(0, MAX_PURPOSE_CHARS - 1).trimEnd()}…`
    : sentence;
  return short.replaceAll('|', '\\|');
}

/** The Purpose cell for a file, given its extracted header paragraph (null = no header comment). */
export function purposeCell(paragraph: string | null): string {
  return paragraph === null ? NO_HEADER : tableCell(firstSentence(paragraph));
}
