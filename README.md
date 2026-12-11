# Pavilion

### A fractional real estate demo you can click all the way through, from Bangkok map to monthly rent.

Pavilion lets you own a slice of a Bangkok home from ฿10,000 and collect your share of the rent each month. This is a demo of that idea. You can browse sixteen properties on a map, compare them, plan the income you want, invest from a demo wallet and watch rent arrive in your portfolio month by month. Nothing is charged and no data leaves the browser; accounts, wallets and holdings all live in `localStorage`, so the site runs with no backend.

![Home page with the Bangkok map](docs/hero.jpg)

| Browse                                       | Property                                   | Invest (mobile, Thai)                                          |
| -------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------- |
| ![Property listings](docs/properties.jpg)    | ![Property detail page](docs/property.jpg) | ![Invest sheet on a phone in Thai](docs/invest-mobile-th.jpg) |

![Portfolio](docs/portfolio.jpg)

## Features

- The home page opens on a map of Bangkok with clustered pins that show each property's yield. Tapping a pin opens a card, and pins that sit close together are spread apart so none hide another.
- Two demo accounts, one tap each: a fresh investor with ฿525,000 ($15,000) in demo funds, or a sample portfolio with three holdings and several months of rent already paid. Either one can be reset before opening.
- The listings filter by area, type, value and minimum yield, and can show saved properties only. Search understands plain English and Thai, so "ทองหล่อ", "คอนโดสาทร" or "villa under $900K with 7%" all work.
- Up to three properties can be compared side by side, and the comparison has its own link to share.
- Each property page has a photo gallery, the financials and tenancy, an "if you invest" calculator and its spot on the map.
- Investing takes two steps, amount then review. The sheet shows monthly income, ownership share and a five-year estimate as you type, and offers to top up exactly the amount you're short.
- The portfolio shows value, monthly income, rent earned and the wallet. A demo calendar moves one month at a time and pays rent on every holding, and a chart shows rent or value by month.
- Holdings can be sold back right away at their estimated value, or listed on a simulated secondary market where a buyer can be matched or the order cancelled.
- The income planner works backwards from the rent you want each month to the capital needed, splits it across three properties and lets you test changes in occupancy and rent. Plans can be shared by link.
- A demo e-KYC and risk profile, notifications in the header, an FAQ, a how-it-works page and terms, privacy and risk disclosure pages.
- English and Thai throughout, with prices in US dollars in English and in baht in Thai. Headline figures count up to the new amount when the language changes, and the language is remembered between visits.
- On phones, dialogs open as bottom sheets with scrollable content, and holdings and saved properties in the portfolio scroll sideways so the page stays short.

![Income planner](docs/planner.jpg)

## Stack

Next.js 16 (App Router, Turbopack, Cache Components, partial prefetching), React 19, TypeScript and Tailwind CSS v4. Icons from Lucide; `clsx` and `tailwind-merge` for class names. Fonts are Inter Tight, Instrument Serif, IBM Plex Sans Thai and Kanit (italic, for Thai accent words) through `next/font`. Photos are in `public/images/`. The map tiles are © OpenStreetMap contributors, saved in `public/map-bkk/` so the map needs no API key.

## Running it

Needs Node 20.9+ and pnpm (`corepack enable` sets up the version pinned in `package.json`).

```bash
pnpm install
pnpm dev
```

`pnpm build && pnpm start` for a production build, `pnpm lint` to lint.

No environment variables are needed for local development. For link previews, robots.txt and the sitemap when deploying outside Vercel or using a custom domain, set `NEXT_PUBLIC_SITE_URL` to the site's public origin (for example, `https://pavilion.example.com`) before building. Vercel deployments can use the domain provided by Vercel automatically.

## Notes

All state lives in one small store (`src/lib/store.ts`) saved to `localStorage` under `pavilion-demo-v1` and read through `useSyncExternalStore`. The server always renders a signed-out state and the browser switches to the saved one right after hydration, so there's no mismatch. Every account is kept by email, so switching between the two demo accounts keeps each one's wallet and holdings. Changes made in another tab are picked up through the `storage` event.

Every action checks its own input before it touches the wallet. An investment has to be a whole number of baht, at least the property's minimum, no more than the wallet balance and no more than what's left to fund. The dialog shows the same checks as you type, so the confirm button only works when the store will accept the amount. Your own holdings count towards each property's funded percentage.

Amounts are stored in baht and converted only when shown, at a fixed ฿35 to $1. Everything that prints money goes through `money()` from `useLang` (or `formatMoney` in `src/lib/utils.ts`), so a page can't mix the two currencies. In English the invest sheet takes whole dollars, so every amount is a multiple of ฿35 and the ฿10,000 minimum becomes $286. Top-ups and withdrawals work the same way, and the PromptPay QR shows the baht it would actually move under the dollar amount. Quick amounts and the budget filter use round numbers in both currencies ($400K is ฿14M). The income planner moves in ฿3,500 ($100) steps and suggests amounts in ฿17,500 ($500) steps, so a shared plan link reads cleanly in either language. Small dollar amounts, like the monthly rent on a $286 stake, keep their cents.

Each account has its own demo clock (`src/lib/demo-clock.ts`). Advancing it moves one calendar month in Bangkok time, keeping the same day where the month allows it, and pays one month's rent on every holding at the property's net yield. Holdings grow at the property's appreciation rate for the time they've been held, which is what the portfolio value and sale price use.

The search parser (`parse` in `src/components/smart-match.tsx`) reads the property type, bedrooms, a price cap ("under $300K", "ไม่เกิน 5 ล้าน"; a number with no sign is read in the current language's currency), a minimum yield and the area, in either language. A query that matches a name or location is found directly; otherwise the parsed criteria are used as filters.

Filters, the comparison and planner settings are kept in the URL, so any of them can be shared as a link. The sixteen property pages and the legal pages are generated at build time.

## Where things are

- `src/app/`: the home page, `properties/` (listings and `[id]` detail), `portfolio/`, `planner/`, `how-it-works/`, `faq/`, `legal/[slug]` (terms, privacy, risk), `not-found` and the layout
- `src/components/`: one file per section (`hero`, `stats`, `features`, `properties-section`, `testimonials`, `cta`, `how-it-works`, `faq`), the pages' main parts (`browse`, `property-detail`, `property-comparison`, `portfolio`, `portfolio-activity`, `yield-planner`, `smart-match`), the dialogs (`modal`, `auth-dialog`, `invest-dialog`, `wallet-dialog`, `kyc-dialog`, `demo-launcher`, `share-link`) and the pieces they share (`site-header`, `site-footer`, `app-provider`, `listing-card`, `property-card`, `money`, `localized-text`, `logo`, `section-label`)
- `src/lib/data.ts`: the properties, areas with their Thai names, property types and budget ranges
- `src/lib/store.ts`: accounts, wallet, holdings, transactions, sell orders and the derived portfolio numbers
- `src/lib/income-plan.ts`: the income planner's property mix and capital calculation
- `src/lib/demo-clock.ts`: month arithmetic in Bangkok time
- `src/lib/i18n.ts`: the `useLang` hook
- `public/images/`: property, people and avatar photos
- `public/map-bkk/`: the OpenStreetMap tiles for the map

Content changes don't need a component change. To add a property, add an entry to `properties` in `src/lib/data.ts`; if it's in a new area, add the area's Thai name to `AREA_LABELS_TH` as well.

## License

© 2026 Pavilion by windyoncloud. All rights reserved.
