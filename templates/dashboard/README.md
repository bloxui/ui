# Blox Store: an admin dashboard

A Next.js admin dashboard built with [Blox UI](https://bloxui-kit.vercel.app). Every component is in your project, in `components/ui`, so you can change anything.

## Run it

```bash
npm install   # if you skipped the install when creating it
npm run dev
```

Then open http://localhost:3000.

## What is inside

| Page | Path | Shows |
| --- | --- | --- |
| Overview | `app/(dashboard)/page.tsx` | KPI cards with trends, revenue against last year, sales by channel, top products, recent orders |
| Orders | `app/(dashboard)/orders` | Search, sort, filter by status, select rows, CSV export, order details in a side sheet, refund with undo |
| Customers | `app/(dashboard)/customers` | Searchable customer table and an "Add customer" dialog with validation |
| Analytics | `app/(dashboard)/analytics` | Visitors and sign-ups, orders by weekday, conversion against a goal, top pages |
| Settings | `app/(dashboard)/settings` | Profile form, notification switches, light/dark/system theme, a confirmed delete |

The sidebar and header are in `components/dashboard-shell.tsx`. The sidebar collapses to icons on desktop (Ctrl/⌘ + B) and becomes a sheet on phones.

## Use your own data

All the sample data is in `lib/data.ts`. Replace it with calls to your API or database; the pages only read from there.

The template has no backend: saving, refunds, invitations and sign-out show a message instead. Each one is marked in the code where your own call goes.

## Change the look

- Make a theme in the [theme builder](https://bloxui-kit.vercel.app/themes) and run `npx @bloxui/cli@latest theme "<link>"`.
- Or edit the variables in `styles/blox.css`.

## Add more components

```bash
npx @bloxui/cli@latest add calendar command
```

Browse them at [bloxui-kit.vercel.app](https://bloxui-kit.vercel.app/docs/components/button).
