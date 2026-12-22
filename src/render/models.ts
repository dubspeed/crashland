// Loads every GLB part in src/assets/ (bundled by Vite) as a three.js group with shadows enabled.
// Browser / Vite only (import.meta.glob); does not place or modify the parts.
// Entry points: loadModels(), type Models.
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Group, Mesh } from 'three';

/** model name (file name without .glb) -> scene group */
export type Models = Record<string, Group>;

// Models are bundled as base64 data URLs (vite assetsInlineLimit) so the build is one JS file.
const urls = import.meta.glob<string>('../assets/*.glb', { query: '?url', import: 'default', eager: true });
const loader = new GLTFLoader();

async function load(url: string): Promise<Group> {
  const buf = url.startsWith('data:')
    ? Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer
    : await (await fetch(url)).arrayBuffer();
  const g = await loader.parseAsync(buf, '');
  g.scene.traverse((o) => { if ((o as Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g.scene;
}

/** all models, keyed by name; call once at start */
export async function loadModels(): Promise<Models> {
  const entries = await Promise.all(Object.entries(urls).map(async ([path, url]) =>
    [path.match(/([\w-]+)\.glb$/)![1], await load(url)]));
  return Object.fromEntries(entries);
}
