// The part of Playwright that e2e.ts uses, typed here because Playwright is not a dependency of this repo
// (a local or global install is loaded at run time). Entry point: loadChromium().
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

export interface Page {
  on(event: 'pageerror', handler: (error: Error) => void): void;
  on(event: 'console', handler: (message: { type(): string; text(): string }) => void): void;
  goto(url: string): Promise<unknown>;
  /** the functions given to waitForFunction / evaluate run in the browser: they cannot see node variables */
  waitForFunction(fn: () => unknown, arg?: null, options?: { timeout: number }): Promise<unknown>;
  evaluate<R>(fn: () => R): Promise<R>;
  evaluate<A, R>(fn: (arg: A) => R, arg: A): Promise<R>;
  keyboard: { press(key: string): Promise<void> };
  waitForTimeout(ms: number): Promise<void>;
  screenshot(options: { path: string }): Promise<unknown>;
  close(): Promise<void>;
}
export interface Browser {
  newPage(options: { viewport: { width: number; height: number } }): Promise<Page>;
  close(): Promise<void>;
}
export interface Chromium {
  launch(options: { args: string[] }): Promise<Browser>;
}

/** Playwright's chromium from this project or the global install; exits with a message if there is none */
export function loadChromium(): Chromium {
  const require = createRequire(import.meta.url);
  try { return require('playwright').chromium; } catch {
    try { return require(execSync('npm root -g').toString().trim() + '/playwright').chromium; }
    catch { console.error('Playwright not found (npm i -D playwright, or a global install)'); process.exit(1); }
  }
}
