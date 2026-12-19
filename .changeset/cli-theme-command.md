---
"@bloxui/cli": minor
---

Add `theme <link>` and `init --theme <link>`, which add a theme made in the theme builder (https://bloxui-kit.vercel.app/themes). The theme is written to `blox-theme.css` next to `blox.css` and imported right after it, so it overrides the defaults; running it again with another link replaces it. Links that do not come from the theme builder are refused before anything is written.
