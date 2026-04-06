

# Reduce Hero Section Spacing

## Problem
The hero section has excessive vertical padding/gaps — large empty black areas above the content (between navbar and hero) and below it (between hero and services section).

## Solution

**File: `src/components/Hero.tsx` (line 21)**

Reduce the vertical padding on the hero section container:

- Change `min-h-screen` → remove it (let content define height)
- Change `py-32 lg:py-40` → `py-20 lg:py-24` (line 37)

This will tighten the space above and below the hero content, eliminating the large black gaps visible in the screenshots.

