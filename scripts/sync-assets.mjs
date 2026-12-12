/**
 * Copies the 3D models, building preview images and the Kalameh font
 * from the original `iot-3d` project into this template's `public/` folder.
 *
 *   node scripts/sync-assets.mjs
 *
 * Override the source folder when the projects live elsewhere:
 *   node scripts/sync-assets.mjs D:\other\iot-3d\public
 */
import { cp, mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");

const sourceRoot =
  process.argv[2] ?? path.resolve(projectRoot, "..", "iot-3d", "public");

const ASSETS = [
  {
    from: path.join(sourceRoot, "assets", "3dmodel"),
    to: path.join(projectRoot, "public", "models"),
    filter: (name) => name.endsWith(".glb"),
    hint: "floor*.glb",
  },
  {
    from: path.join(sourceRoot, "assets", "images", "building"),
    to: path.join(projectRoot, "public", "images", "building"),
    filter: (name) => name.endsWith(".png"),
    hint: "*.png",
  },
  {
    from: path.join(sourceRoot, "assets", "fonts"),
    to: path.join(projectRoot, "public", "fonts"),
    filter: (name) => /^Kalameh-.+\.(woff2|woff|ttf|eot)$/.test(name),
    hint: "Kalameh-*",
  },
];

function human(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

async function copyGroup({ from, to, filter, hint }) {
  if (!existsSync(from)) {
    console.warn(`  ! skipped  ${path.relative(projectRoot, from)}  (missing)`);
    return 0;
  }

  await mkdir(to, { recursive: true });

  const entries = await readdir(from);
  const matched = entries.filter(filter);

  if (matched.length === 0) {
    console.warn(`  ! nothing matched ${hint} in ${from}`);
    return 0;
  }

  let copied = 0;
  for (const name of matched) {
    const src = path.join(from, name);
    const dest = path.join(to, name);
    const info = await stat(src);
    if (info.isFile()) {
      await cp(src, dest, { force: true });
      copied += 1;
      console.log(`  + ${path.relative(projectRoot, dest)}  ${human(info.size)}`);
    }
  }
  return copied;
}

console.log(`Syncing assets from: ${sourceRoot}\n`);

if (!existsSync(sourceRoot)) {
  console.error(
    `Source folder not found: ${sourceRoot}\n` +
      `Pass it explicitly: node scripts/sync-assets.mjs <path-to-iot-3d-public>`,
  );
  process.exit(1);
}

let total = 0;
for (const group of ASSETS) {
  total += await copyGroup(group);
}

console.log(`\nDone: ${total} file(s) copied.`);
