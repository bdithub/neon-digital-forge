

# Fix & Improve Project Delete with Confirmation Modal

## What Changes

In `src/pages/admin/ProjectList.tsx`, replace the direct `handleDelete` call with a confirmation dialog that requires typing "DELETE" before the action executes.

## Technical Details

**File: `src/pages/admin/ProjectList.tsx`**

1. **Add state variables** (~line 36 area):
   - `deleteDialogOpen: boolean`
   - `deleteTarget: Project | null`
   - `deleteConfirmText: string`

2. **Update delete button** (line 207): Instead of calling `handleDelete(p.id)` directly, open the confirmation dialog:
   ```tsx
   onClick={() => { setDeleteTarget(p); setDeleteConfirmText(''); setDeleteDialogOpen(true); }}
   ```

3. **Update `handleDelete`** (lines 109-113): Add error handling, only proceed if target exists:
   ```tsx
   const handleDelete = async () => {
     if (!deleteTarget) return;
     const { error } = await supabase.from('projects').delete().eq('id', deleteTarget.id);
     if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
     toast({ title: 'Project deleted' });
     setDeleteDialogOpen(false);
     setDeleteTarget(null);
     fetchData();
   };
   ```

4. **Add Delete Confirmation Dialog** (after the Refund Dialog, ~line 299):
   - Dark modal with red warning styling
   - Shows project title being deleted
   - Warning text: "This action cannot be undone. Please type DELETE to confirm."
   - Input field that must exactly match "DELETE"
   - Cancel button + Delete button (destructive variant, disabled until input === "DELETE")
   - AlertTriangle icon for visual warning

## Summary

| Change | Detail |
|--------|--------|
| 3 new state vars | `deleteDialogOpen`, `deleteTarget`, `deleteConfirmText` |
| Delete button | Opens modal instead of instant delete |
| New dialog | Type "DELETE" confirmation with red warning styling |
| Error handling | Proper error toast on delete failure |

Single file change: `src/pages/admin/ProjectList.tsx`

