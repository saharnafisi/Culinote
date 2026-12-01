/**
 * Flatten Next.js 16 per-segment prefetch payloads after static export.
 *
 * The exporter derives each payload's filename from a segment path with
 * `path.join`, so on Windows a segment like `/about/__PAGE__` lands at
 * `out/about/__next.about/__PAGE__.txt`. The client router instead requests the
 * flat, dot-joined name `/about/__next.about.__PAGE__.txt`, which 404s and logs
 * a console error on every prefetch.
 *
 * On POSIX the exporter already writes the flat file, so this script is a no-op.
 * See `docs/02-architecture.md` D-16.
 */
import { copyFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve('out');
const SEGMENT_DIR_PREFIX = '__next.';

async function flattenSegmentDir(dir, prefix, targetDir) {
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const source = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await flattenSegmentDir(source, `${prefix}.${entry.name}`, targetDir);
      continue;
    }

    await copyFile(source, path.join(targetDir, `${prefix}.${entry.name}`));
    await rm(source);
  }

  await rm(dir, { recursive: true, force: true });
}

async function flatten(dir) {
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const full = path.join(dir, entry.name);
    if (entry.name.startsWith(SEGMENT_DIR_PREFIX)) {
      await flattenSegmentDir(full, entry.name, dir);
      continue;
    }

    // `_next` holds hashed framework assets; no segment payloads live there.
    if (entry.name === '_next') continue;
    await flatten(full);
  }
}

await flatten(outDir);
