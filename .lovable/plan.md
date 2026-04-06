

# Client Review System with Testimonial Integration

## Overview

Build a review submission flow for clients on completed projects, with admin approval and one-click publishing to the homepage testimonials section.

## 1. Database Migration

Create a `reviews` table:

```sql
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  rating integer not null default 5,
  message text not null default '',
  status text not null default 'pending',  -- pending / approved / rejected
  created_at timestamptz not null default now(),
  unique(client_id, project_id)  -- one review per project
);

alter table public.reviews enable row level security;

-- Clients can insert reviews for their own completed projects
create policy "Clients can insert own reviews"
  on public.reviews for insert to authenticated
  with check (client_id = auth.uid());

-- Clients can view their own reviews
create policy "Clients can view own reviews"
  on public.reviews for select to authenticated
  using (client_id = auth.uid());

-- Admins full access
create policy "Admins can manage reviews"
  on public.reviews for all to authenticated
  using (has_role(auth.uid(), 'admin'::app_role))
  with check (has_role(auth.uid(), 'admin'::app_role));
```

## 2. Client Side: Review Form in ProjectDetail

**File: `src/pages/client/ProjectDetail.tsx`**

- Fetch existing review for the project (if any) on load
- When `project.progress === 100` and `project.status === 'completed'` and no review exists yet, show a "Submit Review" card:
  - Star rating picker (1-5)
  - Textarea for review message
  - Submit button that inserts into `reviews` table with `client_id = auth.uid()`
- If review already submitted, show a read-only card with the review and its status badge (Pending/Approved/Rejected)

## 3. Admin Side: Add Client Reviews Tab to TestimonialsTab

**File: `src/pages/admin/WebsiteSettings.tsx`**

Wrap the existing TestimonialsTab content in sub-tabs:

```
Testimonials Tab
├── Manual Testimonials (existing form + table)
└── Client Reviews (new)
```

**Client Reviews sub-tab** displays all reviews joined with profiles and projects:
- Columns: Client Name, Project Title, Rating, Message, Status, Date, Actions
- Actions per row:
  - **Approve** / **Reject** buttons (update `reviews.status`)
  - **Delete** button
  - **Add to Testimonials** button (visible for approved reviews) -- inserts into `site_testimonials` with client name from profile, feedback from review message, rating, and role as project title

## 4. "Add to Testimonials" Logic

When admin clicks "Add to Testimonials":
1. Insert into `site_testimonials`: `client_name` from profile, `feedback` from review message, `rating` from review, `role` = project title
2. Update review status to `approved` if not already
3. Toast confirmation

## Summary of Changes

| File | Change |
|------|--------|
| **Migration** | Create `reviews` table with RLS |
| **`ProjectDetail.tsx`** | Add review form for completed projects |
| **`WebsiteSettings.tsx`** | Add "Client Reviews" sub-tab inside Testimonials tab with approve/reject/delete/add-to-testimonials actions |

