/**
 * Proves every template works as a user gets it.
 *
 * For each template it runs the real `blox create` against the local registry, links the
 * packages its package.json lists from this repo's installs, and type-checks the app. With
 * --build it also runs `next build`, which renders every page.
 *
 *   node scripts/verify-templates.mjs           type-check every template
 *   node scripts/verify-templates.mjs --build   also build them with Next.js
 *   node scripts/verify-templates.mjs --keep    leave the apps in .template-check to look at
 *
 * The packages are linked from this repo's installs rather than downloaded. To click through
 * a built app, run "next start" in .template-check/<name> after --build --keep.
 */

import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { templates } from "../registry/meta.mjs";

// The real path, with the drive letter as Windows spells it: Next.js bundles a file twice if it
// is reached as both "d:\…" and "D:\…", and the app then fails in the browser.
const root = realpathSync.native(join(dirname(fileURLToPath(import.meta.url)), ".."));
const registry = join(root, "apps/www/public/r");
const scratch = join(root, ".template-check");
const bin = join(root, "packages/cli/bin/blox.mjs");
const build = process.argv.includes("--build");

/** Installed packages in this repo, searched in order. pnpm keeps each workspace's own. */
const installs = [join(root, "apps/www/node_modules"), join(root, "packages/ui/node_modules"), join(root, "node_modules")];

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  return { ok: result.status === 0, output: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

/** Links each package the app lists into its node_modules, like an install would. Returns the ones not found. */
async function linkPackages(app) {
  const pkg = JSON.parse(await readFile(join(app, "package.json"), "utf8"));
  const missing = [];
  for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
    const source = installs.map((folder) => join(folder, name)).find((path) => existsSync(path));
    if (!source) {
      missing.push(name);
      continue;
    }
    const target = join(app, "node_modules", name);
    await mkdir(dirname(target), { recursive: true });
    await symlink(source, target, "junction");
  }
  return missing;
}

let failed = false;
await rm(scratch, { recursive: true, force: true });

try {
  for (const name of Object.keys(templates)) {
    const app = join(scratch, name);
    await mkdir(scratch, { recursive: true });
    const created = run(process.execPath, [bin, "create", name, "--template", name, "--registry", registry, "--no-install"], scratch);
    if (!created.ok) {
      console.error(`\n${name}: blox create failed.\n\n${created.output}`);
      failed = true;
      continue;
    }

    const missing = await linkPackages(app);
    if (missing.length) {
      console.error(`\n${name}: package.json lists packages this repo does not install: ${missing.join(", ")}.`);
      failed = true;
      continue;
    }
    await writeFile(join(app, "next-env.d.ts"), '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n');

    const tsc = run(process.execPath, [join(app, "node_modules/typescript/bin/tsc"), "-p", app, "--noEmit"], app);
    if (!tsc.ok) {
      console.error(`\n${name}: the app does not type-check.\n\n${tsc.output}`);
      failed = true;
      continue;
    }

    if (build) {
      const next = run(process.execPath, [join(app, "node_modules/next/dist/bin/next"), "build"], app);
      if (!next.ok) {
        console.error(`\n${name}: next build failed.\n\n${next.output}`);
        failed = true;
        continue;
      }
    }
    console.log(`Template "${name}" verified: created with the CLI and ${build ? "built with Next.js" : "type-checked"}.`);
  }
} finally {
  if (!process.argv.includes("--keep")) await rm(scratch, { recursive: true, force: true });
}

if (failed) process.exitCode = 1;
