

# Simplify Payment Button in Client Portal

## What Changes

In `src/pages/client/ProjectDetail.tsx` (lines ~139-148), replace the two buttons ("Make Payment" + "Copy Payment Link") with a single "Make Payment" button that redirects to the public payment URL `/pay/{payment_token}`.

## Technical Details

**File: `src/pages/client/ProjectDetail.tsx`**

Replace the current button section:
```tsx
// REMOVE this entire block:
<Link to={`/client/payment/${invoice.id}`}>
  <Button className="neon-glow"><CreditCard ... /> Make Payment</Button>
</Link>
<Button variant="outline" onClick={copyPaymentLink}>
  <Copy ... /> Copy Payment Link
</Button>
```

With a single full-width button using `useNavigate`:
```tsx
<Button 
  className="w-full neon-glow" 
  onClick={() => navigate(`/pay/${invoice.payment_token}`)}
>
  <Zap className="mr-2 h-4 w-4" /> Make Payment
</Button>
```

- Remove the `Copy` and `copyPaymentLink` function (no longer needed)
- Add `Zap` icon import from lucide-react
- Button redirects to the same public payment URL that was used by "Copy Payment Link"
- Full width for better mobile UX

