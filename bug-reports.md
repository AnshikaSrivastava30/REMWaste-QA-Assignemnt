# Bug Reports — Skip Booking Flow

**Project:** SkipBook — Waste Skip Booking  
**Version:** 1.0.0  
**Reporter:** QA Engineer  
**Date:** 2024-01-15

---

## Bug Index

| ID | Title | Severity | Priority | Status |
|---|---|---|---|---|
| BUG-001 | Plasterboard sub-option not cleared when switching waste type mid-flow | High | P1 | Open |
| BUG-002 | 4-yard skip price shows ex-VAT in skip grid but full total label says "inc. VAT" — mismatch in review | Medium | P2 | Open |
| BUG-003 | Back navigation from Step 4 → Step 3 does not re-render skip list (blank grid on Safari) | High | P1 | Open |
| BUG-004 | Step indicator aria-current not removed from previous step after advancing | Low | P3 | Open |

---

## BUG-001 — Plasterboard sub-option persists in state after switching waste type

**Severity:** High  
**Priority:** P1  
**Environment:** Chrome 120, macOS 14.2, Desktop (1440×900)  
**Component:** Step 2 — Waste Type Selection / State Management

### Description
When a user selects "Plasterboard" and chooses a handling option (e.g. "Mixed with General Waste"), then switches to "General Waste", the `plasterboardOption` value is not cleared from the booking state. This means the confirmation API call incorrectly includes a non-null `plasterboardOption` with a non-plasterboard waste type — causing potential backend confusion and incorrect booking records.

### Steps to Reproduce
1. Navigate to the app and complete Step 1 with postcode `SW1A 1AA`.
2. On Step 2, click **Plasterboard**.
3. Click **Mixed with General Waste**.
4. Click **General Waste**.
5. Click **Continue**.
6. Select any enabled skip and click **Review Booking**.
7. Open browser DevTools → Network → Find the POST `/api/booking/confirm` request.
8. Inspect the request payload.

### Expected Result
`plasterboard: false` and `plasterboardOption: null` in the confirm payload.

### Actual Result
`plasterboard: false` but `plasterboardOption: "mixed_general"` — stale value not cleared.

### Evidence
```json
// Actual booking payload (BUG):
{
  "postcode": "SW1A 1AA",
  "addressId": "addr_1",
  "heavyWaste": false,
  "plasterboard": false,
  "plasterboardOption": "mixed_general",   ← should be null
  "skipSize": "4-yard",
  "price": 120
}
```

### Impact
Incorrect booking data stored. Could trigger wrong handling workflows downstream. Affects branching state transition logic specifically.

### Suggested Fix
In `WasteTypeStep.tsx`, when a non-plasterboard type is selected, explicitly dispatch `plasterboardOption: null` to the shared state:
```ts
if (type.id !== "plasterboard") {
  setPlasterboardOption(null);
  onUpdate({ wasteType: type.id, plasterboardOption: null });
}
```

---

## BUG-002 — Price labelling inconsistency: skip grid shows ex-VAT but review header says "Total (inc. VAT)"

**Severity:** Medium  
**Priority:** P2  
**Environment:** Chrome 120, Firefox 121, Desktop & Mobile  
**Component:** Step 3 — Skip Selection / Step 4 — Review

### Description
The skip selection grid displays prices with the label "Prices shown ex. VAT" in the subtitle. However, in the Review step, the total label reads "Total (inc. VAT)" with the calculated total. While technically correct, the jump from e.g. "4-yard — £120" to "Total — £144.00" without an intermediate explanation in the skip step causes user confusion. Users perceive a surprise £24 price increase at checkout — a dark pattern-adjacent UX issue.

### Steps to Reproduce
1. Complete Steps 1–2 (any valid postcode + General Waste).
2. On Step 3, note the displayed price for 4-yard skip: **£120**.
3. Select the 4-yard skip and proceed to Step 4.
4. Observe the price breakdown: **Total: £144.00**.

### Expected Result
Either:
- (a) Skip grid shows the VAT-inclusive price (£144) with clear "inc. VAT" label, OR
- (b) Skip grid shows ex-VAT price AND a tooltip/inline note showing what the total will be after VAT.

### Actual Result
Skip grid shows £120 with "ex. VAT" text only in subtitle. Review shows £144 with no visual link back to the skip card price. No "price will increase by 20%" warning at point of selection.

### Evidence
- Step 3 screenshot: 4-yard card shows "£120" in brand-green
- Step 4 screenshot: breakdown shows "Skip hire (ex. VAT): £120.00 | VAT (20%): £24.00 | **Total: £144.00**"
- User expectation gap: £120 → £144 appears as unexpected 20% surcharge at checkout

### Suggested Fix
Add inline VAT preview on each skip card:
```tsx
<span className="text-xs text-surface-500">
  {formatPrice(skip.price)} ex. VAT
  <span className="text-brand-300/70 ml-1">
    ({formatPrice(skip.price * 1.2)} inc. VAT)
  </span>
</span>
```

---

## BUG-003 — Skip list blank on back-navigation in Safari (Step 4 → Step 3)

**Severity:** High  
**Priority:** P1  
**Environment:** Safari 17.2, macOS 14.2, Desktop (1440×900). Not reproducible on Chrome/Firefox.  
**Component:** Step 3 — Skip Selection / Back Navigation

### Description
When the user navigates back from Step 4 (Review) to Step 3 (Skip Selection) using the Back button, Safari does not re-trigger the `useEffect` fetch call because it uses a cached version of the component. The skip grid renders with zero items and the "Review Booking" button remains disabled. The user cannot proceed without refreshing the page.

### Steps to Reproduce
1. Open the app in **Safari 17**.
2. Complete Steps 1–2.
3. On Step 3, select any skip and proceed to Step 4.
4. On Step 4, click **Back**.
5. Observe Step 3.

### Expected Result
Skip grid re-renders with all 8 skip options; previously selected skip highlighted.

### Actual Result
Skip grid is empty/blank. No error message shown. "Review Booking" button disabled. No console errors.

### Evidence
```
// Console output (Safari):
[No errors — silent render with empty state]

// React state: skips = []  ← stale state not restored from parent
```

### Root Cause
`SkipStep` stores fetched skips in local component state, but when navigating back, the component re-mounts with `state.skips = []` because the parent `BookingPage` also re-renders the step. The `useEffect` dependency array is `[]` (runs once on mount), but in Safari's bfcache (back-forward cache), the effect is not re-triggered.

### Suggested Fix
Pass `state.skips` as a prop and pre-populate local state if non-empty, skipping the fetch if data already exists:
```ts
const [skips, setSkips] = useState<Skip[]>(state.skips.length > 0 ? state.skips : []);

useEffect(() => {
  if (skips.length === 0) fetchSkips();
}, []);
```

---

## BUG-004 — Step indicator retains aria-current="step" on completed steps

**Severity:** Low  
**Priority:** P3  
**Environment:** All browsers, Desktop & Mobile  
**Component:** StepIndicator — Accessibility

### Description
The `StepIndicator` component sets `aria-current="step"` on the active step circle. However, when the user advances to step 2, step 1's circle still has `aria-current="step"` in some render cycles due to a stale prop comparison. This is an accessibility defect — screen readers may announce the wrong step as the current one.

### Steps to Reproduce
1. Open app with screen reader (VoiceOver on macOS or NVDA on Windows).
2. Complete Step 1 and advance to Step 2.
3. Focus the step indicator using keyboard navigation.
4. Listen to screen reader announcement, OR inspect the DOM.

### Expected Result
Only the active step (2) has `aria-current="step"`. Completed steps have no `aria-current`.

### Actual Result
In certain renders, step 1's circle retains `aria-current="step"` alongside step 2's circle.

### Evidence
```html
<!-- Actual DOM after advancing to Step 2 (BUG): -->
<div aria-current="step">1</div>  ← STALE
<div aria-current="step">2</div>  ← CORRECT

<!-- Expected DOM: -->
<div>1</div>
<div aria-current="step">2</div>
```

### Suggested Fix
Ensure the conditional is strictly `current === step.n`:
```tsx
aria-current={active ? "step" : undefined}
```
And verify React's reconciliation is not batching the prop updates across re-renders by wrapping the step advance in a `flushSync` call.
