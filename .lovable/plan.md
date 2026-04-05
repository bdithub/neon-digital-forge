

# Agency Management System for Websiy Agency

## Overview
Build a full-featured agency management platform with Admin dashboard, Client portal, and Public tracking — all using Supabase for auth, database, and storage.

## Database Schema (Supabase Migrations)

### Tables to create:

1. **profiles** — `id (uuid, FK auth.users)`, `full_name`, `email`, `phone`, `company`, `role (admin/client)`, `created_at`
2. **user_roles** — `id`, `user_id (FK auth.users)`, `role (app_role enum: admin, client)`
3. **projects** — `id`, `client_id (FK profiles)`, `tracking_id (unique, auto-generated)`, `title`, `description`, `budget`, `payment_type (full/partial)`, `status (pending/in_progress/completed)`, `progress (0-100)`, `last_update_note`, `created_at`, `updated_at`
4. **invoices** — `id`, `project_id (FK projects)`, `client_id (FK profiles)`, `total_amount`, `payment_type`, `status (unpaid/partial/paid)`, `created_at`
5. **invoice_payments** — `id`, `invoice_id (FK invoices)`, `amount`, `payment_method (bkash/nagad/rocket)`, `payment_number`, `screenshot_url`, `status (pending/verified/rejected)`, `created_at`
6. **payment_methods** — `id`, `name (bkash/nagad/rocket)`, `account_number`, `instructions`, `is_active`, `created_at`
7. **storage bucket** — `payment-screenshots` (public read for authenticated users)

### RLS Policies:
- Admin can CRUD all tables (via `has_role` security definer function)
- Clients can read their own profiles, projects, invoices, payments
- Clients can insert payment screenshots
- Public can read projects by tracking_id (for public tracking page)

### Triggers:
- Auto-create profile on signup
- Auto-generate tracking_id on project insert (e.g., `WS-XXXXX`)
- Auto-create invoice when project is created

## App Architecture

### Routes:
```text
/                    — Landing page (existing)
/login               — Auth page (login/signup)
/admin               — Admin dashboard layout (sidebar)
  /admin/clients     — Client list + CRUD
  /admin/projects    — Project list + management
  /admin/invoices    — Invoice list + details
  /admin/payments    — Payment tracking + methods config
  /admin/accounting  — Revenue stats, paid/unpaid
/client              — Client dashboard layout (sidebar)
  /client/dashboard  — Project overview
  /client/projects/:id — Project detail + invoice + payment
  /client/payment/:invoiceId — Payment page with instructions
/track               — Public tracking page (no auth)
/thank-you           — Post-payment confirmation
```

### Shared Layout Components:
- **AdminLayout** — Sidebar with nav (Clients, Projects, Invoices, Payments, Accounting) + header with user info
- **ClientLayout** — Sidebar with nav (Dashboard, Projects) + header

### Key UI Components (~30 new components):

**Auth:**
- `AuthPage` — Login/signup form with role selection

**Admin:**
- `AdminDashboard` — Stats cards (revenue, pending, clients, projects)
- `ClientList` — Table with search, add/edit/delete dialogs
- `ProjectList` — Table with filters by status/client
- `ProjectForm` — Dialog for creating/editing projects
- `InvoiceList` — Table with status badges
- `InvoiceDetail` — Printable/downloadable invoice view
- `PaymentManagement` — Payment tracking table + method config
- `AccountingDashboard` — Revenue charts, paid vs unpaid breakdown

**Client:**
- `ClientDashboard` — Project cards with status/progress
- `ProjectDetail` — Full project info + invoice + progress bar
- `PaymentPage` — Payment instructions + screenshot upload
- `ThankYouPage` — Confirmation with tracking ID

**Public:**
- `TrackingPage` — Input tracking ID, show project status + progress

**Shared:**
- `ProgressBar` — Styled progress indicator (0-100%)
- `StatusBadge` — Color-coded status chips
- `InvoicePDF` — Printable invoice layout

## Implementation Order (Phased)

### Phase 1: Database + Auth
- Create all Supabase tables, RLS, triggers, functions
- Build auth page with login/signup
- Role-based routing (admin vs client redirect)

### Phase 2: Admin Dashboard
- Admin layout with sidebar
- Client CRUD
- Project CRUD with auto-invoice generation
- Payment methods configuration

### Phase 3: Invoice & Payment System
- Invoice list and detail views
- Payment tracking (manual)
- Payment status management

### Phase 4: Client Portal
- Client dashboard with project list
- Project detail with invoice and payment
- Payment page with screenshot upload
- Thank you page

### Phase 5: Public Tracking + Accounting
- Public tracking page
- Accounting dashboard with revenue stats

## Technical Details

- **Auth**: Supabase Auth with email/password
- **Role check**: `has_role()` security definer function to avoid RLS recursion
- **Storage**: `payment-screenshots` bucket for payment proof uploads
- **PDF Invoice**: CSS print-optimized component (no external PDF lib needed — use browser print)
- **Tracking ID**: Generated via DB trigger using `'WS-' || LPAD(nextval('tracking_seq')::text, 5, '0')`
- **State management**: React Query for all Supabase data fetching
- **UI**: Existing shadcn/ui components (Card, Table, Badge, Dialog, Input, Button, Sidebar, Progress, Tabs)

