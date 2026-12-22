// Minimal argument parser: positionals plus `--flag value` pairs, rejecting unknown flags.
import { UserError } from './store.ts';

export interface Args { positional: string[]; flags: Record<string, string> }

export function parseArgs(argv: string[], allowed: string[]): Args {
  const positional: string[] = [];
  const flags: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? '';
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const name = arg.slice(2);
    if (!allowed.includes(name)) {
      const hint = allowed.length ? `allowed: ${allowed.map((a) => `--${a}`).join(', ')}` : 'this command takes no flags';
      throw new UserError(`unknown flag ${arg}; ${hint}`);
    }
    const value = argv[++i];
    if (value === undefined || value.startsWith('--')) throw new UserError(`flag ${arg} needs a value`);
    flags[name] = value;
  }
  return { positional, flags };
}

/** Rejects a flag value that is not in the list for its flag; flags without a list take any value. */
export function checkValues(flags: Record<string, string>, allowed: Record<string, readonly string[]>): void {
  for (const [name, value] of Object.entries(flags)) {
    const values = allowed[name];
    if (values && !values.includes(value)) {
      throw new UserError(`invalid --${name} "${value}"; use one of: ${values.join(', ')}`);
    }
  }
}
