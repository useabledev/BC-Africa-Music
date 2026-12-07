# BC Africa Music — record label app

TanStack Start + React 19 + Tailwind v4, deployed on Netlify. Responsive (desktop header nav, mobile bottom nav).

## Structure
- `src/routes/` — `/` landing, `/artists` catalog, `/artists/$slug` profile + brand kit, `/studio/*` (royalties, payouts, contracts, brand-kit, lyrics), `/admin` console.
- `src/components/AppShell.tsx` — header, role switcher, mobile nav, persistent player, synced-lyrics sheet, toasts.
- `src/lib/fixtures.ts` — all sample data (artists, tracks, lyrics, contracts, users, deterministic stream generator).
- `src/lib/royalties.ts` — royalty waterfall: streams × platform rate − distribution fee × artist share − recoupment − withholding = payout.
- `src/lib/session.tsx` — client role (localStorage), simulated playback clock, toasts.
- `src/lib/image.ts` — Netlify Image CDN helper; images in `public/img/`.

## Notes
- Roles are a preview switcher, not real auth. Edits (contracts signing, brand kit, lyrics, role changes) are in-memory only.
- Keep fixture shapes stable; they will be replaced by Netlify Database queries.
- Charts use Chart.js and render client-only (`useMounted`).
- See PLAN.md for remaining milestones.
