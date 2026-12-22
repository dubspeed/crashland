// Parser and serializer for the restricted YAML frontmatter used by planning files.
// Supported: `key: scalar`, inline lists `[a, "b, c"]`, block lists `  - item`, full-line `#` comments.

export type Value = string | string[];
export type Fields = Record<string, Value>;
export interface Doc { fields: Fields; body: string }

function unquote(raw: string): string {
  const s = raw.trim();
  // Strip quotes only if the whole value is one quoted string: `'a' = 'a'` stays as it is.
  if (/^"(?:[^"\\]|\\.)*"$/.test(s)) {
    try { return String(JSON.parse(s)); } catch { throw new Error(`bad double-quoted value ${s}`); }
  }
  if (/^'(?:[^']|'')*'$/.test(s)) return s.slice(1, -1).replaceAll("''", "'");
  return s;
}

/** Split the inside of `[...]` on commas that are not inside quotes. */
function splitInline(inner: string): string[] {
  const items: string[] = [];
  let current = '';
  let quote = '';
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i] ?? '';
    if (quote) {
      current += c;
      if (c === '\\' && quote === '"') current += inner[++i] ?? '';
      else if (c === quote) quote = '';
    } else if (c === '"' || (c === "'" && !/[\p{L}\p{N}]$/u.test(current))) {
      // A quote protects commas anywhere in an item; an apostrophe inside a word is not a quote.
      quote = c;
      current += c;
    } else if (c === ',') {
      items.push(current);
      current = '';
    } else current += c;
  }
  items.push(current);
  return items.map(unquote).filter((s) => s !== '');
}

export function parseValue(raw: string): Value {
  const s = raw.trim();
  if (s.startsWith('[')) {
    if (!s.endsWith(']')) throw new Error(`inline list is not closed: ${s}`);
    return splitInline(s.slice(1, -1));
  }
  return unquote(s);
}

export function parse(text: string): Doc {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines[0] !== '---') throw new Error('file must start with a "---" frontmatter line');
  const end = lines.indexOf('---', 1);
  if (end < 0) throw new Error('frontmatter is not closed with "---"');
  const fields: Fields = {};
  let listKey = '';
  for (let i = 1; i < end; i++) {
    const line = lines[i] ?? '';
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (item) {
      if (!listKey) throw new Error(`line ${i + 1}: list item without a "key:" line above it`);
      const prev = fields[listKey];
      fields[listKey] = [...(Array.isArray(prev) ? prev : []), unquote(item[1] ?? '')];
      continue;
    }
    const pair = /^([A-Za-z_][\w-]*):(.*)$/.exec(line);
    if (!pair) throw new Error(`line ${i + 1}: expected "key: value", got "${line}"`);
    const key = pair[1] ?? '';
    if (key in fields) throw new Error(`line ${i + 1}: duplicate key "${key}"`);
    const rest = (pair[2] ?? '').trim();
    fields[key] = parseValue(rest);
    listKey = rest === '' ? key : '';
  }
  return { fields, body: lines.slice(end + 1).join('\n') };
}

function scalar(s: string): string {
  const risky = s !== s.trim() || /^[["'#-]/.test(s) || /[\n\r\t]/.test(s);
  return risky ? JSON.stringify(s) : s;
}

export function serialize(doc: Doc): string {
  const out = ['---'];
  for (const [key, value] of Object.entries(doc.fields)) {
    if (!Array.isArray(value)) out.push(`${key}: ${scalar(value)}`.trimEnd());
    else if (value.length === 0) out.push(`${key}: []`);
    else out.push(`${key}:`, ...value.map((v) => `  - ${scalar(v)}`));
  }
  out.push('---');
  return `${out.join('\n')}\n${doc.body}`;
}
