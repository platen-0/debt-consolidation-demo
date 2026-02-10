# Debt Consolidation Funnel - Handoff

## Quick Start
```bash
cd debt-consolidation-demo
npm run dev     # http://localhost:3000
```

## Tech Stack
Next.js 16 (App Router) | TypeScript | Tailwind CSS v4 + shadcn/ui | Recharts

## Current State

### Landing Page
- Rolling partner logo ticker (35s animation, seamless loop)
- Square logos use `isSquare: true` for 140x140px sizing (vs 160x70px for wide logos)
- Hero: "$1,380/year" and "financial control" both bold

### Step 3 - Financial X-Ray
- Custom SVG donut chart (Recharts couldn't do full 360°)
- Hover tooltip at top of chart area

### Step 6 - Interactive Modeler
- Controls left (1/3), Recharts LineChart right (2/3)
- X-axis: "Jan '26" format, interval={2}

### Step 8 - Provider Matches
- Provider is "Upstart" (id: `upstart`), not "Upgrade"

## Key Learnings

**Seamless ticker animation:**
```css
.animate-scroll { animation: ticker-scroll 35s linear infinite; width: fit-content; }
@keyframes ticker-scroll { to { transform: translateX(-50%); } }
```
Requires duplicated content (two identical sets).

**SVG donut charts:** Use custom path with `A` arc command + largeArcFlag for >180° segments.

**Square vs wide logos:** Use conditional container sizing based on logo shape.

**Recharts TypeScript:** Formatters need `(v) => (v as number)` type assertion.

**Image caching:** Hard refresh (Cmd+Shift+R) needed after logo file updates.

## Key Files
- `components/landing/SocialProofBar.tsx` - Partner logo ticker
- `app/funnel/step-3/page.tsx` - Custom SVG donut chart
- `app/funnel/step-8/page.tsx` - Provider matching logic
- `lib/constants.ts` - MOCK_PROVIDERS (SoFi, LightStream, Upstart, Best Egg)
- `app/globals.css` - `.animate-scroll` animation
- `public/logos/` - Partner brand logos
