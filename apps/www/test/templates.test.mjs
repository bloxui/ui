/**
 * The site's copy of each template (used by Open in StackBlitz) must be exactly the app
 * `blox create` makes, so what people try online is what they get.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test } from "node:test";
import { getTemplates, templateFiles } from "../lib/templates.ts";

const bin = join(process.cwd(), "../../packages/cli/bin/blox.mjs");
const registry = join(process.cwd(), "public/r");

function listFiles(dir, root = dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? listFiles(path, root) : [relative(root, path).split("\\").join("/")];
  });
}

test("every listed template has pages, components and screenshots", () => {
  const templates = getTemplates().filter((template) => template.listed);
  assert.ok(templates.length > 0);
  for (const template of templates) {
    assert.ok(template.pages.length > 0, template.name);
    assert.ok(template.components.includes("button"), template.name);
    for (const page of template.pages) {
      const stem = page.path === "/" ? "overview" : page.path.slice(1).replaceAll("/", "-");
      for (const mode of ["light", "dark"]) {
        assert.ok(existsSync(join("public/templates", template.name, `${stem}-${mode}.webp`)), `${template.name} ${stem}-${mode}.webp`);
      }
    }
  }
});

test("the StackBlitz files are the app blox create makes", async () => {
  const scratch = await mkdtemp(join(tmpdir(), "blox-template-"));
  try {
    for (const { name } of getTemplates()) {
      const result = spawnSync(process.execPath, [bin, "create", "app", "--template", name, "--registry", registry, "--no-install"], {
        cwd: scratch,
        encoding: "utf8",
      });
      assert.equal(result.status, 0, result.stdout + result.stderr);
      const app = join(scratch, "app");
      const created = Object.fromEntries(listFiles(app).sort().map((path) => [path, readFileSync(join(app, path), "utf8")]));
      const site = templateFiles(name);

      assert.deepEqual(Object.keys(site).sort(), Object.keys(created).sort());
      for (const path of Object.keys(site)) {
        if (path === "blox.json") continue; // create records the registry it was given
        if (path === "package.json") {
          assert.deepEqual({ ...JSON.parse(site[path]), name: "app" }, JSON.parse(created[path]), path);
          continue;
        }
        assert.equal(site[path], created[path], path);
      }
      await rm(app, { recursive: true, force: true });
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});
