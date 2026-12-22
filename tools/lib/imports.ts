// Finds the module specifiers of a TypeScript or JavaScript source: `from '…'`, `import '…'`, `import('…')`.
// A small tokenizer, so that comments, strings and regular expressions are not mistaken for imports.

interface Token { type: 'word' | 'string' | 'other'; text: string }

const TOKEN = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|([A-Za-z_$][\w$]*)|'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|([\s\S])/y;
const REGEX = /\/(?:[^/\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
/** after these words a "/" starts a regular expression, not a division */
const BEFORE_REGEX = ['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'];

function regexMayStart(last: Token | undefined): boolean {
  if (!last) return true;
  if (last.type === 'word') return BEFORE_REGEX.includes(last.text);
  return last.type === 'other' && !/^[\w)\]}]$/.test(last.text);
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  /** one entry per open template literal: the depth of braces inside its current `${…}` */
  const templates: number[] = [];
  let at = 0;

  /** reads template text from `at` to the closing backtick or the next `${` */
  const template = (head: boolean): void => {
    const start = at;
    while (at < source.length) {
      if (source[at] === '\\') at += 2;
      else if (source[at] === '`') {
        // only a template without interpolation is a literal string
        tokens.push({ type: head ? 'string' : 'other', text: source.slice(start, at++) });
        return;
      } else if (source.startsWith('${', at)) {
        at += 2;
        templates.push(0);
        tokens.push({ type: 'other', text: '{' });
        return;
      } else at++;
    }
  };

  while (at < source.length) {
    const c = source[at];
    const depth = templates.length - 1;
    if (c === '`') {
      at++;
      template(true);
      continue;
    }
    if (c === '}' && templates[depth] === 0) {
      templates.pop();
      at++;
      template(false);
      continue;
    }
    if (c === '/' && source[at + 1] !== '/' && source[at + 1] !== '*' && regexMayStart(tokens.at(-1))) {
      REGEX.lastIndex = at;
      if (REGEX.test(source)) {
        at = REGEX.lastIndex;
        tokens.push({ type: 'other', text: ')' });
        continue;
      }
    }
    TOKEN.lastIndex = at;
    const [, word, single, double, other] = TOKEN.exec(source)!;
    at = TOKEN.lastIndex;
    if (word !== undefined) tokens.push({ type: 'word', text: word });
    else if (single !== undefined || double !== undefined) tokens.push({ type: 'string', text: single ?? double ?? '' });
    else if (other !== undefined) {
      if (templates.length && other === '{') templates[depth]!++;
      if (templates.length && other === '}') templates[depth]!--;
      tokens.push({ type: 'other', text: other });
    }
  }
  return tokens;
}

/** Every literal specifier in the order of the source; computed `import()` arguments are not reported. */
export function specifiers(source: string): string[] {
  const tokens = tokenize(source);
  return tokens.flatMap((token, i) => {
    if (token.type !== 'string') return [];
    const prev = tokens[i - 1]?.text;
    const call = prev === '(' && tokens[i - 2]?.text === 'import' && tokens[i - 3]?.text !== '.';
    const clause = tokens[i - 1]?.type === 'word' && (prev === 'from' || prev === 'import');
    return call || clause ? [token.text] : [];
  });
}
