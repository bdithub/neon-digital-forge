

# Plan: সব এলিমেন্ট বড় করা (Scale Up All Elements)

সব সেকশনে text, icons, cards, spacing ছোট আছে — সবকিছু আরো বড় ও prominent করতে হবে।

## Changes Across All Components

### Hero Section
- Badge text: `text-xs` → `text-sm`
- Headline: `text-5xl/6xl/7xl` → `text-6xl/7xl/8xl`
- Subtext: `text-lg` → `text-xl`
- Buttons: `text-sm` → `text-base`, `px-8` → `px-10`
- Code mockup: `text-xs` → `text-sm`, `p-6` → `p-8`, `max-w-md` → `max-w-lg`
- Floating cards: larger text and padding

### Services Section
- Section label: `text-xs` → `text-sm`
- Heading: `text-3xl/4xl` → `text-4xl/5xl`
- Cards: `p-8` → `p-10`, icon `h-12 w-12` → `h-14 w-14`, icon inner `h-6 w-6` → `h-7 w-7`
- Card title: `text-lg` → `text-xl`
- Card description: `text-sm` → `text-base`

### How We Work Section
- Same heading scale up as Services
- Step cards: `p-8` → `p-10`, icon circle `h-14 w-14` → `h-16 w-16`, icon `h-5 w-5` → `h-6 w-6`
- Step number: `text-[11px]` → `text-xs`
- Step title: `text-lg` → `text-xl`
- Step description: `text-sm` → `text-base`

### Tech Stack Section
- Same heading scale up
- Tech pills: `px-5 py-3` → `px-6 py-4`, emoji `text-lg` → `text-xl`, label `text-xs` → `text-sm`

### Portfolio Section
- Same heading scale up
- Card preview area: `h-48` → `h-56`
- Card bottom: `p-5` → `p-6`, title `text-sm` → `text-base`, category `text-xs` → `text-sm`
- Hover button: `text-xs` → `text-sm`, `px-5 py-2.5` → `px-6 py-3`

### About Section
- Section label & heading: same scale up
- Body text: `text-sm` → `text-base`
- Stat values: `text-2xl` → `text-3xl`
- Stat labels: `text-[11px]` → `text-sm`
- Stat cards: `p-6` → `p-8`

### CTA Section
- Heading: `text-3xl/4xl/5xl` → `text-4xl/5xl/6xl`
- Subtext: `text-sm` → `text-base`
- Button: `text-sm` → `text-base`, `px-10` → `px-12`

### Contact Section
- Same heading scale up
- Form: `max-w-md` → `max-w-lg`, `p-8` → `p-10`
- Inputs/textarea: `text-sm` → `text-base`
- Submit button: `text-sm` → `text-base`
- WhatsApp button: `h-12 w-12` → `h-14 w-14`, icon `h-5 w-5` → `h-6 w-6`

### Footer
- Logo: `text-sm` → `text-base`
- Links: `text-xs` → `text-sm`
- Copyright: `text-[11px]` → `text-xs`
- Padding: `py-10` → `py-12`

### Navbar
- Logo: `text-lg` → `text-xl`
- Links: `text-[13px]` → `text-sm`

## Files Modified
- `src/components/Hero.tsx`
- `src/components/Services.tsx`
- `src/components/HowWeWork.tsx`
- `src/components/TechStack.tsx`
- `src/components/Portfolio.tsx`
- `src/components/About.tsx`
- `src/components/CTA.tsx`
- `src/components/Contact.tsx`
- `src/components/Footer.tsx`
- `src/components/Navbar.tsx`

