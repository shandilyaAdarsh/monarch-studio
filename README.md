# MONARCH STUDIO

> **WEAR YOUR PERSPECTIVE.**

Experimental luxury fashion and architectural streetwear e-commerce experience built with Next.js App Router, React 19, TypeScript (strict), Tailwind CSS, Three.js / React Three Fiber / Drei, Motion, Lenis, React Hook Form, Zod, Zustand, Supabase (PostgreSQL + Auth + RLS), and optional Stripe Test Mode.

## Architecture & Highlights

- **Cinematic Hero & 3D Centerpiece (`src/components/three/HeroSculpture.tsx`)**: Real-time sculpted chrome monarch butterfly with cutout venation, acid-lime spine inlay, floating fabric ribbons, pointer parallax, and scroll-reactive wing transformation.
- **Interactive 3D Product Lab (`src/components/three/ProductViewer3D.tsx`)**: 360° orbit viewer with 4 procedural fashion objects (`carapace-shell`, `visor-sculpture`, `monolith-boot`, `monarch-wing`), colorway switcher, PBR material finish selector, wireframe study, technical hotspot callouts, and camera reset.
- **Motion System (`src/components/motion/MotionPrimitives.tsx`)**: Split-text headline reveals, `clip-path` image wipes, parallax frames, magnetic buttons, animated SVG wing path drawing, scroll-linked horizontal manifesto gallery, custom desktop cursor, and Lenis smooth scroll with full `prefers-reduced-motion` support.
- **Complete Route Map**:
  - `/` — Cinematic Homepage
  - `/shop`, `/shop/new-arrivals`, `/shop/collections/[slug]` — Filterable catalogue (category, size, color, price, sort, search, recently viewed)
  - `/product/[slug]` — Gallery + zoom + 3D viewer toggle + variant selection + wishlist + related silhouettes
  - `/checkout` — Validated checkout with Stripe Test Mode endpoint (`/api/checkout`) and honest Demo Checkout fallback (`demo_unpaid`, no charge)
  - `/login`, `/register`, `/account`, `/account/orders`, `/account/wishlist`, `/account/profile`
  - `/admin` — Role-gated management console (overview metrics, product creation, inventory stock controls, order fulfillment status, customers, campaigns)
  - `/about`, `/campaigns`, `/campaigns/[slug]`, `/journal`, `/journal/[slug]`, `/contact`, `/shipping-returns`, `/privacy`, `/terms`

## Supabase Database & Security

Schema and Row Level Security policies are included at [`supabase/migrations/0001_monarch_schema.sql`](supabase/migrations/0001_monarch_schema.sql).

Copy `.env.example` to `.env.local` and supply:
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

When credentials are omitted, MONARCH STUDIO transparently runs in **Concept Demo Mode** with clearly labeled concept garments, preview pricing, local demo auth (prefix email with `admin@` to inspect `/admin`), and demo checkout with no payment processed.

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run test:e2e
```
