# Nimbus: a SaaS landing site

A Next.js marketing site built with [Blox UI](https://bloxui-kit.vercel.app) blocks. Every block and component is in your project, so you can change anything.

## Run it

```bash
npm install   # if you skipped the install when creating it
npm run dev
```

Then open http://localhost:3000.

## What is inside

| Page | Path | Built from |
| --- | --- | --- |
| Home | `app/(site)/page.tsx` | Hero with a live product preview, logo cloud, features, bento grid, stats, testimonials, FAQ, call to action |
| Pricing | `app/(site)/pricing` | Plans with a monthly or yearly switch, pricing FAQ, call to action |
| Blog | `app/(site)/blog` | Post cards, and a page per post with more posts to read |
| Contact | `app/(site)/contact` | Contact details and a validated form; a plan chosen on the pricing page is filled in |

The navbar and footer are in `components/site-header.tsx` and `components/site-footer.tsx`. The blocks themselves are in `components/blocks`.

## Make it yours

All the words, prices, posts and links are in `lib/content.tsx`. Change them there and every page follows. The company, people and numbers are made up.

The site has no backend: the contact form, the newsletter signup and the plan buttons are marked in the code where your own call goes.

## Change the look

- Make a theme in the [theme builder](https://bloxui-kit.vercel.app/themes) and run `npx @bloxui/cli@latest theme "<link>"`.
- Or edit the variables in `styles/blox.css`.

## Add more

```bash
npx @bloxui/cli@latest add block-signup block-login
```

Browse the blocks at [bloxui-kit.vercel.app/blocks](https://bloxui-kit.vercel.app/blocks).
