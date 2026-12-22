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
