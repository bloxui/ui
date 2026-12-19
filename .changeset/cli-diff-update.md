---
"@bloxui/cli": minor
---

Add `blox diff` and `blox update`, which keep the components in your project up to date. `diff` lists the components, blocks and helpers Blox UI has changed since you added them; name one to see the exact lines an update would change. `update` brings in the latest versions, of everything or only what you name: a file you haven't changed is replaced, a file you changed gets Blox UI's changes merged in around yours, and where both changed the same lines both versions are kept between git-style conflict markers. A file that doesn't match any Blox UI version is left alone, and components and packages the new versions need are added. `create` also accepts `--template landing`.
