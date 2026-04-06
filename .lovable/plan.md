

# Client Portal Upgrade: Announcements, Spending Overview & Mobile

## Overview
Add an announcement system (admin CRUD + client display), spending overview cards, and full mobile responsiveness to the client portal.

---

## 1. Database: `announcements` table + `announcement_reads` table

**Migration:**
```sql
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'info',  -- info, update, offer
  status text NOT NULL DEFAULT 'active',  -- active, inactive
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can manage announcements" ON public.announcements
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Clients can view active announcements" ON public.announcements
  FOR SELECT TO authenticated USING (status = 'active');

CREATE TABLE public.announcement_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id uuid NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(announcement_id, user_id)
);

ALTER TABLE public.announcement_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own reads" ON public.announcement_reads
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
```

---

## 2. Admin: Announcements Page

**New file: `src/pages/admin/Announcements.tsx`**
- Table listing all announcements (title, type badge, status, date)
- Add/Edit dialog with fields: Title, Message, Type (Info/Update/Offer select), Status (Active/Inactive)
- Delete with confirmation
- CRUD via Supabase `announcements` table

**Update `AdminSidebar.tsx`**: Add "Announcements" nav item with `Megaphone` icon, URL `/admin/announcements`

**Update `App.tsx`**: Add route `<Route path="announcements" element={<Announcements />} />` under admin layout

---

## 3. Client: Announcement Display

**New file: `src/components/dashboard/AnnouncementBell.tsx`**
- Bell icon with unread count badge (count = active announcements minus user's reads)
- Click opens a dropdown/popover listing announcements (title, type badge, date, "NEW" for unread)
- Clicking an announcement marks it as read (insert into `announcement_reads`)

**Update `ClientLayout.tsx` header**: Add `<AnnouncementBell />` next to "Client Portal" text

**Update `ClientDashboard.tsx`**: Add announcement banner at top showing latest unread announcement with dismiss

---

## 4. Client: Spending Overview Cards

**Update `ClientDashboard.tsx`**:
- Fetch invoices for the client: `supabase.from('invoices').select('*').eq('client_id', user.id)`
- Calculate:
  - Total Spent = sum of `total_amount` across all invoices
  - Total Paid = sum of `paid_amount`
  - Total Due = Total Spent - Total Paid
- Replace existing 3 stat cards (Total Projects / In Progress / Completed) with 6 cards in 2 rows:
  - Row 1: Total Projects, In Progress, Completed (existing)
  - Row 2: Total Spent (💰), Paid (🟢 green), Due (🔴 red/primary)

---

## 5. Mobile Responsiveness

**`ClientLayout.tsx`**:
- Main padding: `p-4 md:p-6`
- Header already has SidebarTrigger (hamburger on mobile via shadcn sidebar `collapsible="icon"`)

**`ClientSidebar.tsx`**:
- Change to `collapsible="offcanvas"` so sidebar fully hides on mobile instead of icon strip

**`ClientDashboard.tsx`**:
- Stat cards: `grid-cols-2 md:grid-cols-3` (2 cols on mobile, 3 on desktop)
- Project cards: already `grid-cols-1 md:grid-cols-2` (good)

**`ProjectDetail.tsx`**:
- Info grid: `grid-cols-2` stays (works on mobile)
- Invoice grid: `grid-cols-1 sm:grid-cols-3` instead of fixed `grid-cols-3`
- Buttons already `w-full`
- Container: remove `max-w-3xl` constraint or keep it

**`PaymentPage.tsx`**:
- Remove `max-w-lg`, use `max-w-lg mx-auto` for centering
- Buttons already full-width (good)

**`ClientProjects.tsx`**:
- Already responsive (good)

---

## Files Changed Summary

| File | Action |
|------|--------|
| DB migration | Create `announcements` + `announcement_reads` tables |
| `src/pages/admin/Announcements.tsx` | New - admin CRUD page |
| `src/components/dashboard/AdminSidebar.tsx` | Add Announcements nav item |
| `src/components/dashboard/AnnouncementBell.tsx` | New - bell icon with dropdown |
| `src/components/dashboard/ClientSidebar.tsx` | Change to `collapsible="offcanvas"` |
| `src/layouts/ClientLayout.tsx` | Add AnnouncementBell, mobile padding |
| `src/pages/client/ClientDashboard.tsx` | Add spending cards + announcement banner |
| `src/pages/client/ProjectDetail.tsx` | Mobile grid fixes |
| `src/pages/client/PaymentPage.tsx` | Mobile layout fix |
| `src/App.tsx` | Add admin announcements route |

