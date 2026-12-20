# Technical Notes for Antigravity

## Build preference
Use the simplest stable stack already supported by the workspace. If starting fresh, prefer:
- React + TypeScript
- Vite
- Tailwind CSS (or existing styling system)
- Lucide icons
- Local JSON data in `data/`
- React state/local storage for demo-only cart and orders

Do not add a backend unless needed. This is a competition prototype, not a production system.

## Architecture suggestion
- `src/components/` reusable UI
- `src/pages/` Home, Explore, Campus Drop, Group Order, Partner Dashboard
- `src/data/` import local JSON data
- `src/lib/` pricing helpers, filters and demo state
- `src/types/` shared types

## State
Use local state for:
- Cart
- Selected city/zone
- Selected fulfilment mode
- Campus Drop order and status
- Group order participants/items
- Demo dashboard status

Persist only non-sensitive demo state in local storage if useful. Add a reset demo control.

## Data integrity
- Use only the local demo catalogue for menu recommendations.
- Do not imply demo restaurant partners are real.
- Do not hardcode the survey findings as live user analytics.
- Do not use real college names.
- Never request personal student data.

## Quality checks
- Install dependencies and run the app.
- Resolve all compile/runtime errors.
- Check all navigation and primary buttons.
- Verify price calculations.
- Test mobile and desktop widths.
- Ensure every chart/table has a demo-data label.
- Give a concise final report: features built, how to run, known limitations and tested flows.
