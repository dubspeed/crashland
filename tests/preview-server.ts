// Serves dist/ with `vite preview` for e2e.ts, on a free port, and makes sure the server dies with the run.
// Takes for granted: `npm run build` has been done. Entry point: startPreview().
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

const HOST = '127.0.0.1';
const START_TIMEOUT_MS = 30_000;

/** a port nothing listens on right now (--strictPort makes vite fail if it is taken in the meantime) */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.on('error', reject);
    probe.listen(0, HOST, () => {
      const address = probe.address();
      probe.close(() => (address && typeof address === 'object' ? resolve(address.port) : reject(new Error('no free port'))));
    });
  });
}

/** start the server and return its URL once it answers; throws if it exits or stays silent */
export async function startPreview(): Promise<string> {
  const port = await freePort(), url = `http://${HOST}:${port}/`;
  // vite's own script, not `npx vite`: the child is the server itself, so killing it leaves nothing behind
  const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin/vite.js');
  const server = spawn(process.execPath, [vite, 'preview', '--host', HOST, '--port', String(port), '--strictPort'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const collect = (chunk: Buffer) => { output = (output + chunk).slice(-4000); };
  server.stdout.on('data', collect);
  server.stderr.on('data', collect);

  let stopping = false;
  const stop = () => { stopping = true; server.kill(); };
  process.on('exit', stop);
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]] as const) process.on(signal, () => { stop(); process.exit(code); });

  const gone = () => server.exitCode !== null || server.signalCode !== null;
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (!gone() && Date.now() < deadline) {
    // vite must have printed its own URL: an answer alone could come from somebody else's server
    if (stripVTControlCharacters(output).includes(`:${port}`) && await fetch(url).then((r) => r.ok, () => false)) {
      server.once('exit', (code, signal) => {
        if (stopping) return;
        console.error(`vite preview died during the run (${signal ?? `exit ${code}`}):\n${output}`);
        process.exit(1);
      });
      return url;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  const why = gone() ? `exited (${server.signalCode ?? `exit ${server.exitCode}`})` : `did not answer on ${url}`;
  stop();
  throw new Error(`vite preview ${why}:\n${output}`);
}
