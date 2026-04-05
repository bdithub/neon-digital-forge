

# Plan: Add Testimonials Section

## Overview
Create a new `Testimonials.tsx` component and place it between About and CTA in the page layout.

## New File: `src/components/Testimonials.tsx`

- Section with `id="testimonials"`, dark background, `py-32` padding
- Section label: "Testimonials" in primary color, uppercase tracking
- Title: "What Our Clients Say"
- Subtitle: "Real feedback from clients..."
- **Grid**: `grid-cols-1 md:grid-cols-2 lg:grid-cols-2` for 4 cards (2x2 on desktop, 1 column mobile)
- **Each card**: 
  - Quote icon (lucide `Quote`) in primary color, top-left
  - Feedback text in muted-foreground
  - 5 yellow stars (lucide `Star` with fill)
  - Avatar circle with initials (using existing Avatar component)
  - Client name (foreground) + role (muted-foreground)
  - Card styling: `bg-card rounded-2xl border border-border/50 p-8`
  - Hover: `hover:border-primary/30 hover:neon-glow hover:-translate-y-1 transition-all duration-300`
- **Scroll animation**: `useScrollAnimation` hook, staggered fade-up per card
- **CTA below cards**: "Join our happy clients..." text + "Get Started" neon button linking to `#contact`

## Modified File: `src/pages/Index.tsx`
- Import `Testimonials`
- Add `<Testimonials />` between `<About />` and `<CTA />`

## 4 Testimonials Data
1. Rahim Ahmed — Business Owner
2. Tanvir Hasan — Startup Founder
3. Nusrat Jahan — eCommerce Manager
4. Mahmudul Karim — Entrepreneur

