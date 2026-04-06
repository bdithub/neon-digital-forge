

# Add Owner Labels to Project Credentials

## Overview
Show who added each credential (Admin or Client) with a colored badge on each card. Resolve the `created_by` UUID to a role by fetching user roles after loading credentials.

## Changes

### `src/components/dashboard/ProjectCredentials.tsx`

1. **Fetch creator roles**: After fetching credentials, collect unique `created_by` UUIDs and query `user_roles` to determine if each is admin or client. Store in a `Record<string, 'admin' | 'client'>` state.

2. **Add owner badge**: In the credential card header (line ~168, after the "Admin Only" badge), add a role badge:
   - Admin: neon green background (`bg-[#d5f244]/20 text-[#d5f244] border-[#d5f244]/30`) with `👨‍💼 Admin` text
   - Client: blue/gray background (`bg-blue-500/20 text-blue-400 border-blue-500/30`) with `👤 Client` text

3. **Add filter**: Add a filter dropdown/buttons above the credentials list (All / Admin / Client) to filter by creator role.

### No database changes needed
The `created_by` field already stores the user UUID. We resolve roles client-side via the existing `user_roles` table.

## Technical Detail

```typescript
// After fetching credentials, resolve roles:
const [creatorRoles, setCreatorRoles] = useState<Record<string, string>>({});
const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'client'>('all');

// In fetchCredentials, after getting data:
const userIds = [...new Set(data.map((c: any) => c.created_by))];
const { data: roles } = await supabase
  .from('user_roles').select('user_id, role')
  .in('user_id', userIds);
const roleMap: Record<string, string> = {};
roles?.forEach((r: any) => { roleMap[r.user_id] = r.role; });
setCreatorRoles(roleMap);

// Filter credentials before rendering:
const filtered = credentials.filter(c => {
  if (roleFilter === 'all') return true;
  return (creatorRoles[c.created_by] || 'client') === roleFilter;
});
```

