/**
 * Takes the screenshots the /templates pages show, from a running copy of a template.
 *
 *   npx @bloxui/cli create shop --template dashboard && cd shop && npm install && npm run build && npm start
 *   node scripts/capture-template-screenshots.mjs dashboard http://localhost:3000
 *
 * Each page in the template's metadata is shot in light and dark at 1440×900 and saved as
 * apps/www/public/templates/<name>/<page>-<light|dark>.webp. Needs Chrome or Edge; set
 * BROWSER to its path if it is not in the usual place.
 */

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { templates } from "../registry/meta.mjs";

const [name, base = "http://localhost:3000"] = process.argv.slice(2);
const template = templates[name];
if (!template) {
  console.error(`Usage: node scripts/capture-template-screenshots.mjs <${Object.keys(templates).join("|")}> [url]`);
  process.exit(1);
}

const browsers = [
  process.env.BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browserPath = browsers.find((path) => existsSync(path));
if (!browserPath) {
  console.error("No Chrome or Edge found. Set BROWSER to its path.");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "apps/www/public/templates", name);
const width = 1440;
const height = 900;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const profile = await mkdtemp(join(tmpdir(), "blox-shots-"));
const port = 9400 + Math.floor(Math.random() * 400);
const browser = spawn(browserPath, [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  `--window-size=${width},${height}`,
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "about:blank",
]);

try {
  let target;
  for (let i = 0; i < 40 && !target; i += 1) {
    await sleep(250);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((entry) => entry.type === "page");
    } catch {}
  }
  if (!target) throw new Error("The browser did not start.");

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener("open", resolve));
  let id = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      id += 1;
      pending.set(id, (message) => (message.error ? reject(new Error(`${method}: ${message.error.message}`)) : resolve(message.result)));
      socket.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await mkdir(out, { recursive: true });

  for (const mode of ["light", "dark"]) {
    // The template keeps the chosen theme in localStorage, like any Blox UI app.
    await send("Page.navigate", { url: base });
    await sleep(1500);
    await send("Runtime.evaluate", { expression: `localStorage.setItem("blox-theme", "${mode}")` });

    for (const page of template.pages) {
      await send("Page.navigate", { url: new URL(page.path, base).href });
      // Long enough for the charts to finish animating.
      await sleep(3500);
      const { data } = await send("Page.captureScreenshot", { format: "webp", quality: 82 });
      const file = join(out, `${page.path === "/" ? "overview" : page.path.slice(1).replaceAll("/", "-")}-${mode}.webp`);
      await writeFile(file, Buffer.from(data, "base64"));
      console.log(`saved ${file.slice(root.length + 1)}`);
    }
  }
  socket.close();
} finally {
  browser.kill();
  await sleep(500);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
