# Cruit CRM — Redesign Gallery

A static, deploy-anywhere preview of every CRM admin screen, redesigned against the
4.1 / 10 audit baseline. Built as zero-dependency HTML so the team can open it
locally, deploy to Vercel, share a link, and hand-pick what ships.

## What's in the box

```
crm-redesign/
├── index.html             # Gallery shell · sticky header (accent / font / theme switchers)
├── tokens.css             # Single source of truth for every color, font, motion token
├── shell.js               # Shared sidebar + topbar + theme listener (injected into each screen)
├── screens/
│   ├── dashboard.html
│   ├── employees.html
│   ├── jobs-ats.html
│   ├── jobs-referable.html
│   ├── introductions.html
│   ├── referrals.html
│   ├── leads.html             ← was a single broken row · now a kanban board
│   ├── store.html
│   ├── challenges.html
│   ├── challenge-detail.html
│   ├── missions.html
│   ├── leaderboard.html
│   ├── recognition.html       ← brand-new celebration surface
│   ├── content.html
│   ├── analytics.html
│   ├── activity.html
│   ├── notifications.html
│   ├── settings.html
│   └── empty-state.html       ← the universal pattern that replaces every "No results."
└── README.md
```

## Live controls (top of `index.html`)

| Control     | What it does                                                  |
|-------------|---------------------------------------------------------------|
| Accent      | Purple · Blue · Coral · Teal — re-themes every iframe via HSL |
| Font (A/B/C)| Plus Jakarta+Inter · Geist · Outfit+DM Sans — switch live     |
| Light/Dark  | Full dark theme with proper contrast and tinted shadows       |

The gallery broadcasts changes to every iframe via `postMessage`. Each screen
listens for `{ type:'theme', theme, accent, font }` and updates `data-*`
attributes on `<html>`. CSS custom properties do the rest. **Zero hardcoded
colors anywhere.**

## What the redesign fixes (mapped to the audit)

| Audit finding (4.1 / 10)                          | Redesign answer                                        |
|---------------------------------------------------|--------------------------------------------------------|
| 3 button primaries (gray/indigo/black)            | One `--accent` token, gold for rewards, neutrals everywhere else |
| Sidebar active state is `bg-gray-200`             | `--accent-soft` bg, accent text, 3px left accent bar with spring slide-in |
| `react-confetti` / `react-countup` installed but unused | Recognition screen has glow-pulse hero, SVG confetti, mono CountUp |
| Bare `"No results."` in every TableV2             | One designed empty state per surface (`empty-state.html` showcase) |
| Static numbers, no "alive" signal                 | Mono tabular numerals, breathe-pulse live dots, sparkline + trends, delta chips |
| Cards with zero hover                             | Every card has `translateY(-2px)` + bloom shadow + faint accent border tint on hover |
| Leads page is a single-row broken table          | Full 7-column Kanban board with deal cards, prizes, stages |
| No celebration moments                            | Recognition hero card with confetti, glow-pulse animation, reactions, CountUp credits |
| Plain `bg-violet-600 !important` on notifications | Branded compose bar, channel pills, live phone preview |
| Generic gray neutrals                             | "Slate-violet" undertone — the Linear/Vercel trick |
| Indigo-themed credit pills                        | Recognition gold everywhere rewards/credits surface  |

## Design tokens (`tokens.css`)

Everything theme-able lives in one file:

- **Accent** — HSL-based, swap by changing 3 numbers (`--accent-h/s/l`)
- **Gold** — full scale for rewards, XP, credits, balances
- **Slate-violet neutrals** — the faint purple cast that ties everything to brand
- **Surfaces** — canvas / 1 / 2 / 3 / overlay / glass — for both light and dark
- **Semantic** — success / warning / error / info, each with bg/border/text trios
- **Spacing** — strict 8px grid (0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80)
- **Radius** — sm/md/lg/xl/full
- **Elevation** — xs/sm/md/lg/xl + brand glow + gold glow
- **Motion** — 5 durations × 4 easings, all named, all reduced-motion safe
- **Type scale** — 13 levels · display vs body vs mono · all switchable per font option

## Animations (restraint over flash)

12 named animations, all gated by `prefers-reduced-motion`:

1. `fade-up` — page enter with 40ms stagger (every list, grid, card)
2. Card hover lift + shadow bloom + accent border tint
3. Button press `scale(0.97)` + accent glow on primary hover
4. Sidebar active slide-in with spring overshoot
5. `breathe` — subtle pulse on live dots only (max 2 per screen)
6. Focus ring expand from 0 → 3px (accent)
7. `shimmer` — single skeleton primitive
8. `number-land` — stat values arrive with blur+scale+spring
9. `glow-pulse` — recognition celebration (3 cycles, then stops)
10. Dropdown scale-in from origin
11. Row action slide-in on hover
12. SVG confetti fade-in for celebration screens

## How to deploy

```bash
# Local preview
cd crm-redesign
python3 -m http.server 8000   # or `npx serve .`
# open http://localhost:8000

# Vercel (zero-config — it's static HTML)
vercel --prod
```

## Build order

The gallery was built in this order for maximum impact:

1. `tokens.css` (the design system)
2. `index.html` (the shell)
3. `dashboard.html` (highest-visibility screen)
4. `employees.html` + `leads.html` (most-used + most-broken)
5. `recognition.html` (the missing celebration layer)
6. Engagement: `challenges`, `challenge-detail`, `leaderboard`, `missions`
7. Tables: `jobs-ats`, `jobs-referable`, `introductions`, `referrals`
8. `store`, `content`, `analytics`, `activity`, `notifications`
9. `settings`, `empty-state`

## What this gallery is NOT

- A working app (no auth, no API, no persistence)
- A React port of the production code
- A migration plan (that's the audit's §9 roadmap)

It is a **design north star** — show the team what the CRM should *feel* like
once the redesign ships, in a format anyone can review without spinning up the
backend.

---

Built against `apps/cruit-web` · audit baseline 4.1 / 10 · target 9 / 10.
