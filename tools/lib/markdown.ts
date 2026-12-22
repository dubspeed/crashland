// Small markdown helpers: comment stripping, `## ` section lookup, checkboxes, line counting.

export function stripComments(md: string): string {
  return md.replace(/<!--[\s\S]*?-->/g, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
}

/** Map of `## Heading` -> section text (comments removed). Headings inside code fences are ignored. */
export function sections(body: string): Map<string, string> {
  const result = new Map<string, string>();
  let name = '';
  let fenced = false;
  for (const line of stripComments(body).split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    const heading = fenced ? null : /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      name = heading[1] ?? '';
      result.set(name, '');
    } else if (name) result.set(name, `${result.get(name)}${line}\n`);
  }
  return result;
}

/** Checkboxes that have text behind them. */
export function checkboxes(text: string): { checked: boolean; text: string }[] {
  return [...text.matchAll(/^\s*[-*] \[([ xX])\][ \t]+(\S.*)$/gm)]
    .map((m) => ({ checked: m[1] !== ' ', text: m[2] ?? '' }));
}

/** Append a line to the end of a `## ` section, creating the section if needed. */
export function appendToSection(body: string, heading: string, line: string): string {
  const lines = body.replace(/\n+$/, '').split('\n');
  const start = lines.findIndex((l) => l.trimEnd() === `## ${heading}`);
  if (start < 0) return `${lines.join('\n')}\n\n## ${heading}\n\n${line}\n`;
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  let last = end;
  while (last > start + 1 && lines[last - 1]?.trim() === '') last--;
  const gap = last === start + 1 ? ['', line] : [line];
  lines.splice(last, 0, ...gap);
  return `${lines.join('\n')}\n`;
}

export function countLines(text: string): number {
  if (text === '') return 0;
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}
