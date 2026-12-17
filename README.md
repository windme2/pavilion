# Pavilion

### A fractional real estate demo you can click through from Bangkok map to monthly rent.

Pavilion lets you own a slice of a Bangkok home from ฿10,000 and collect your share of the rent each month. This demo is built around that idea. You can browse sixteen properties on a map, compare them, plan the income you want, invest from a demo wallet and watch rent arrive in your portfolio month by month. Nothing is charged and no data leaves the browser. Accounts, wallets and holdings all live in `localStorage`, so the site runs with no backend.

![Home page with the Bangkok map](docs/hero.jpg)

| Browse                                    | Property                                   | Invest (mobile, Thai)                                         |
| ----------------------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| ![Property listings](docs/properties.jpg) | ![Property detail page](docs/property.jpg) | ![Invest sheet on a phone in Thai](docs/invest-mobile-th.jpg) |

![Portfolio](docs/portfolio.jpg)

## Features

**Browse and compare**

- The home page opens on a map of Bangkok with clustered pins that show each property's yield. Tapping a pin opens a card, and pins that sit close together are spread apart so none hide another.
- The listings filter by area, type, value and minimum yield, and can show saved properties only. Search understands plain English and Thai, so "ทองหล่อ", "คอนโดสาทร" or "villa under $900K with 7%" all work.
- Up to three properties can be compared side by side, and the comparison has its own link to share.
- Each property page has a photo gallery, the financials and tenancy, an "if you invest" calculator and its spot on the map.

**Invest and earn**

- Two demo accounts, one tap each: a fresh investor with ฿525,000 ($15,000) in demo funds, or a sample portfolio with three holdings and several months of rent already paid. Either one can be reset before opening.
- Investing takes two steps, amount then review. The sheet shows monthly income, ownership share and a five-year estimate as you type, and offers to top up exactly the amount you're short.
- The portfolio shows value, monthly income, rent earned and the wallet. A demo calendar moves one month at a time and pays rent on every holding, and a chart shows rent or value by month.
- Holdings can be sold back right away at their estimated value, or listed on a simulated secondary market where a buyer can be matched or the order cancelled.
- The income planner works backwards from the rent you want each month to the capital needed, splits it across three properties and lets you test changes in occupancy and rent. Plans can be shared by link.

**Details**

- A demo e-KYC and risk profile, notifications in the header, an FAQ, a how-it-works page and terms, privacy and risk disclosure pages.
- English and Thai throughout, with prices in US dollars in English and in baht in Thai. Headline figures count up to the new amount when the language changes, and the language is remembered between visits.
- On phones, dialogs open as bottom sheets with scrollable content, and holdings and saved properties in the portfolio scroll sideways so the page stays short.
- A favicon, an Apple touch icon and a share image.

![Income planner](docs/planner.jpg)

## Tech stack

| Area      | Choice                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components, partial prefetching), React 19                    |
| Language  | TypeScript                                                                                             |
| Styling   | Tailwind CSS v4                                                                                        |
| Icons     | Lucide                                                                                                 |
| Fonts     | Inter Tight, Instrument Serif, IBM Plex Sans Thai and Kanit (italic Thai accents), through `next/font` |
| Map       | OpenStreetMap tiles saved in `public/map-bkk/`, so no API key is needed                                |

## Getting started

This project requires Node.js 22.13 or later and pnpm. To install the pinned pnpm version, run `npm install --global pnpm@10.28.0`.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

| Command      | What it does               |
| ------------ | -------------------------- |
| `pnpm dev`   | Start the dev server       |
| `pnpm build` | Build for production       |
| `pnpm start` | Serve the production build |
| `pnpm lint`  | Lint with ESLint           |

### Configuration

Nothing needs configuring for local use. There is one optional variable:

| Variable               | What it's for                                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | The public origin used in link previews, for example `https://pavilion.example.com`. Set it before building. On Vercel the production URL is picked up automatically. Everywhere else it falls back to `http://localhost:3000`. |

## Project structure

```
src/
├── app/                   home page, properties/ (listings and [id] detail), portfolio/, planner/,
│                          how-it-works/, faq/, legal/[slug], not-found, layout, icons, robots
├── components/            one file per section or page, plus the dialogs and pieces they share
└── lib/
    ├── data.ts            properties, areas with their Thai names, property types and budget ranges
    ├── store.ts           accounts, wallet, holdings, transactions, sell orders and portfolio numbers
    ├── income-plan.ts     the income planner's property mix and capital calculation
    ├── demo-clock.ts      month arithmetic in Bangkok time
    ├── i18n.ts            the useLang hook
    ├── site.ts            the public site URL
    ├── use-count-up.ts    count-up animation for headline figures
    └── utils.ts           formatMoney and class name helpers
public/images/             property, people and avatar photos
public/map-bkk/            the OpenStreetMap tiles for the map
docs/                      screenshots for this README
```

The section components are `hero`, `stats`, `features`, `properties-section`, `testimonials`, `cta`, `how-it-works` and `faq`. The pages' main parts are `browse`, `property-detail`, `property-comparison`, `portfolio`, `portfolio-activity`, `yield-planner` and `smart-match`. These files are shared between them:

| File             | What it holds                                                |
| ---------------- | ------------------------------------------------------------ |
| `modal`          | The base dialog, a bottom sheet on phones                    |
| `auth-dialog`    | Sign in and sign up                                          |
| `invest-dialog`  | The two-step invest sheet                                    |
| `wallet-dialog`  | Top-ups and withdrawals, with the PromptPay QR               |
| `kyc-dialog`     | The demo e-KYC and risk profile                              |
| `demo-launcher`  | The two demo accounts and their reset                        |
| `share-link`     | Copyable links for comparisons and plans                     |
| `site-header`    | Navigation, language switch and notifications                |
| `site-footer`    | Footer links                                                 |
| `app-provider`   | Opens the auth and invest dialogs, saves properties, toasts  |
| `listing-card`   | A property in the listings and the portfolio                 |
| `property-card`  | A property on the home page, the map and detail pages        |
| `money`          | Prices in the current currency                               |
| `localized-text` | Text that switches with the language                         |
| `logo`           | The logo                                                     |
| `section-label`  | Section headings                                             |

### Adding content

Content changes don't need any component code.

- **Property:** add an entry to `properties` in `src/lib/data.ts`.
- **Area:** if the property is in a new area, add the area's Thai name to `AREA_LABELS_TH` as well.

## How it works

**Saved state.** All state lives in one small store (`src/lib/store.ts`) saved to `localStorage` under `pavilion-demo-v1` and read through `useSyncExternalStore`. The server always renders a signed-out state and the browser switches to the saved one right after hydration, so the two never mismatch. Every account is kept by email, so switching between the two demo accounts keeps each one's wallet and holdings. Changes made in another tab are picked up through the `storage` event.

**Validation.** Every action checks its own input before it touches the wallet. An investment has to be a whole number of baht, at least the property's minimum, no more than the wallet balance and no more than what's left to fund. The dialog shows the same checks as you type, so the confirm button only works when the store will accept the amount. Your own holdings count towards each property's funded percentage.

**Currency.** Amounts are stored in baht and converted only when shown, at a fixed ฿35 to $1. Everything that prints money goes through `money()` from `useLang` (or `formatMoney` in `src/lib/utils.ts`), so a page can't mix the two currencies. In English the invest sheet takes whole dollars, so every amount is a multiple of ฿35 and the ฿10,000 minimum becomes $286. Top-ups and withdrawals work the same way, and the PromptPay QR shows the baht it would actually move under the dollar amount. Quick amounts and the budget filter use round numbers in both currencies ($400K is ฿14M). The income planner moves in ฿3,500 ($100) steps and suggests amounts in ฿17,500 ($500) steps, so a shared plan link reads cleanly in either language. Small dollar amounts, like the monthly rent on a $286 stake, keep their cents.

**Demo clock.** Each account has its own clock (`src/lib/demo-clock.ts`). Advancing it moves one calendar month in Bangkok time, keeping the same day where the month allows it, and pays one month's rent on every holding at the property's net yield. Holdings grow at the property's appreciation rate for the time they've been held, which is what the portfolio value and sale price use.

**Search.** The parser (`parse` in `src/components/smart-match.tsx`) reads the property type, bedrooms, a price cap ("under $300K", "ไม่เกิน 5 ล้าน"; a number with no sign is read in the current language's currency), a minimum yield and the area, in either language. A query that matches a name or location is found directly. Otherwise the parsed criteria are used as filters.

**Shareable URLs.** Filters, the comparison and planner settings are kept in the URL, so any of them can be shared as a link. The sixteen property pages and the legal pages are generated at build time.

## License

© 2026 Pavilion by windyoncloud. All rights reserved.
