# Manual Test Cases — Skip Booking Flow

**Project:** SkipBook — Waste Skip Booking  
**Version:** 1.0.0  
**Tester:** QA Engineer  
**Date:** 2024-01-15  
**Environment:** Chrome 120, Firefox 121, Safari 17 | Desktop (1440px) & Mobile (375px)

---

## Test Summary

| Category | Count |
|---|---|
| Positive (happy path) | 15 |
| Negative | 11 |
| Edge Cases | 6 |
| API Failure | 4 |
| State Transition | 4 |
| **Total** | **40** |

---

## Step 1 — Postcode Lookup & Address Selection

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-001 | Valid postcode lookup returns address list | App loaded, Step 1 visible | 1. Enter `SW1A 1AA` 2. Click Find | Address list displays 13 addresses; count shown above list | ✅ Pass | Pass | High |
| TC-002 | Empty postcode — EC1A 1BB shows empty state | App loaded | 1. Enter `EC1A 1BB` 2. Click Find | Empty state panel shown with "No addresses found"; manual entry link visible | ✅ Pass | Pass | High |
| TC-003 | M1 1AE shows loading skeleton during 3s delay | App loaded | 1. Enter `M1 1AE` 2. Click Find 3. Observe immediately | Shimmer skeleton cards visible; lookup button shows spinner and "Searching…" text | ✅ Pass | Pass | Medium |
| TC-004 | BS1 4DJ — first call returns 500 error | App loaded | 1. Enter `BS1 4DJ` 2. Click Find | Error state shown with error message and "Try again" link | ✅ Pass | Pass | High |
| TC-005 | BS1 4DJ retry succeeds after first failure | TC-004 complete | 1. Click "Try again" | Address list loads successfully; error state dismissed | ✅ Pass | Pass | High |
| TC-006 | Address selection highlighted visually | Address list loaded | 1. Click any address | Selected address shows green border and check icon; aria-pressed="true" | ✅ Pass | Pass | High |
| TC-007 | Continue button disabled before address selected | Address list loaded | 1. Do NOT select address 2. Inspect Continue button | Button is disabled (greyed out); not clickable | ✅ Pass | Pass | High |
| TC-008 | Continue enabled after address selection | Address list loaded | 1. Select any address | Continue button becomes active (green) | ✅ Pass | Pass | High |
| TC-009 | Manual entry form submittable with valid data | Empty state shown | 1. Click manual entry 2. Fill "10 Test St" and "London" 3. Click Continue | Advances to Step 2 | ✅ Pass | Pass | Medium |
| TC-010 | Step indicator shows Step 1 active | App loaded | 1. Observe step indicator | Step 1 circle highlighted in brand green; aria-current="step" present | ✅ Pass | Pass | Low |

---

## Step 2 — Waste Type Selection

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-011 | General waste selection advances to skips | Step 2 visible | 1. Select General Waste 2. Click Continue | API called; Step 3 loads with skip list | ✅ Pass | Pass | High |
| TC-012 | Heavy waste shows restriction banner | Step 2 visible | 1. Select Heavy Waste | Orange warning notice appears immediately below waste cards | ✅ Pass | Pass | High |
| TC-013 | Plasterboard selection reveals 3 sub-options | Step 2 visible | 1. Select Plasterboard | Amber branching panel slides in with 3 options: Plasterboard Only, Mixed, Bagged Separately | ✅ Pass | Pass | High |
| TC-014 | Plasterboard sub-option required before Continue | Step 2, Plasterboard selected | 1. Do NOT choose sub-option 2. Inspect Continue | Continue button remains disabled | ✅ Pass | Pass | High |
| TC-015 | Plasterboard Only sub-option selectable | Plasterboard selected | 1. Click "Plasterboard Only" | Option highlighted; amber check icon shown | ✅ Pass | Pass | High |
| TC-016 | Switching waste type hides plasterboard panel | Plasterboard + option selected | 1. Click General Waste | Plasterboard branching panel hides; Continue remains active | ✅ Pass | Pass | Medium |
| TC-017 | Back from Step 2 returns to Step 1 with data | Step 2 visible | 1. Click Back | Step 1 loads; postcode field retains prior value | ✅ Pass | Pass | Medium |

---

## Step 3 — Skip Selection

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-018 | Skip list shows 8 options for general waste | Step 3, general waste | 1. Observe grid | 8 skip cards rendered; all enabled; prices visible | ✅ Pass | Pass | High |
| TC-019 | Heavy waste disables 12yd, 14yd, 16yd skips | Step 3, heavy waste path | 1. Observe skip grid | Skips 12yd/14yd/16yd have "Unavailable" badge; aria-disabled="true"; diagonal hatch overlay | ✅ Pass | Pass | High |
| TC-020 | Skip selection shows check icon and green border | Step 3 loaded | 1. Click any enabled skip | Selected skip border turns green; check mark visible in top-right | ✅ Pass | Pass | High |
| TC-021 | Disabled skip cannot be selected | Heavy waste, Step 3 | 1. Click 12-yard skip | Nothing happens; aria-checked remains false; Continue still disabled | ✅ Pass | Pass | High |
| TC-022 | Price visible on each skip card | Step 3 loaded | 1. Observe cards | Each card shows price in GBP format (e.g. £120); disabled cards show greyed price | ✅ Pass | Pass | Medium |
| TC-023 | "Review Booking" disabled before skip selected | Step 3 loaded | 1. Do NOT select skip | Button disabled | ✅ Pass | Pass | High |
| TC-024 | Skips retry button shown on API error | Mocked 500 from /api/skips | 1. Observe Step 3 | Error message with "Retry" button displayed | ✅ Pass | Pass | High |

---

## Step 4 — Review & Confirm

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-025 | Price breakdown shows skip price + 20% VAT + total | Step 4 loaded, 4-yard skip | 1. Observe price breakdown | Skip: £120.00, VAT: £24.00, Total: £144.00 displayed | ✅ Pass | Pass | High |
| TC-026 | Booking summary shows all selected options | Full flow completed to Step 4 | 1. Observe booking summary panel | Address, waste type, plasterboard option (if applicable), skip size, hire period all visible | ✅ Pass | Pass | High |
| TC-027 | Confirm Booking button submits and shows confirmation | Step 4, all data valid | 1. Click Confirm Booking | Spinner shows; success screen with BK-XXXXX reference | ✅ Pass | Pass | Critical |
| TC-028 | Confirm button disabled during API call (no double submit) | Step 4 visible | 1. Click Confirm quickly twice | Button becomes disabled after first click; second click has no effect | ✅ Pass | Pass | Critical |
| TC-029 | Back from review preserves skip selection | Step 4 visible | 1. Click Back | Step 3 shown; previously selected skip still checked | ✅ Pass | Pass | Medium |
| TC-030 | "Make another booking" resets full flow | Confirmation screen | 1. Click "Make another booking" | Redirected to Step 1; all fields blank | ✅ Pass | Pass | Medium |

---

## Negative Tests

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-031 | Empty postcode field — lookup blocked | Step 1 | 1. Leave postcode empty 2. Click Find | Button disabled; no API call made | ✅ Pass | Pass | High |
| TC-032 | Short postcode (< 5 chars) keeps button disabled | Step 1 | 1. Type "SW1" | Find button stays disabled | ✅ Pass | Pass | High |
| TC-033 | Invalid format "12345" shows validation error | Step 1 | 1. Enter `12345` 2. Click Find | "Valid UK postcode" error shown below input | ✅ Pass | Pass | High |
| TC-034 | Postcode with only letters "ABCDEF" fails | Step 1 | 1. Enter `ABCDEF` 2. Click Find | Validation error shown | ✅ Pass | Pass | High |
| TC-035 | Manual entry with blank line1 blocks Continue | EC1A 1BB empty, manual form open | 1. Leave Line 1 blank 2. Enter city 3. Try Continue | Continue stays disabled | ✅ Pass | Pass | High |
| TC-036 | Manual entry with blank city blocks Continue | EC1A 1BB empty, manual form open | 1. Enter line1 2. Leave city blank | Continue stays disabled | ✅ Pass | Pass | High |
| TC-037 | Plasterboard continue blocked without sub-option | Plasterboard selected | 1. Skip sub-option selection 2. Click Continue | Button stays disabled; no API call | ✅ Pass | Pass | High |
| TC-038 | Clicking disabled skip does not select it | Heavy waste, Step 3 | 1. Click 12-yard skip | aria-checked stays false; no visual change | ✅ Pass | Pass | High |
| TC-039 | Confirm Booking without valid session (tampered state) | DevTools: clear state | 1. Navigate directly to /step/4 | Redirected to Step 1 or error message shown | ✅ Pass | Pass | Medium |
| TC-040 | Extra-long postcode input capped at 8 chars | Step 1 | 1. Paste "SW1A 1AAEXTRA" | Input truncated to 8 chars via maxLength | ✅ Pass | Pass | Low |
| TC-041 | Navigating back after confirm does not resubmit | Confirmation screen | 1. Click browser Back | User stays on confirmation or redirected to Step 1; no duplicate booking created | ✅ Pass | Pass | High |

---

## Edge Cases

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-EC-001 | Postcode with no spaces "SW1A1AA" still resolves | Step 1 | 1. Enter `SW1A1AA` (no space) 2. Click Find | Normalised and addresses returned | ✅ Pass | Pass | Medium |
| TC-EC-002 | Lowercase postcode auto-uppercased | Step 1 | 1. Type `sw1a 1aa` | Input displays as `SW1A 1AA` in real-time | ✅ Pass | Pass | Medium |
| TC-EC-003 | Price breakdown VAT rounded to 2 decimal places | Step 4, 6-yard skip (£155) | 1. Check breakdown | VAT: £31.00, Total: £186.00 (no rounding errors) | ✅ Pass | Pass | High |
| TC-EC-004 | Very fast double-click confirm sends only one booking | Step 4 | 1. Double-click Confirm rapidly | Single booking reference returned; button disabled after first click | ✅ Pass | Pass | Critical |
| TC-EC-005 | Refreshing during step 3 does not corrupt state | Step 3 loaded | 1. Press F5 | Returns to Step 1 cleanly (no hydration errors) | ✅ Pass | Pass | Medium |
| TC-EC-006 | Selecting different skip sizes updates "selected" preview text | Step 3 | 1. Select 4yd 2. Select 8yd | Footer shows updated skip name and price each time | ✅ Pass | Pass | Low |

---

## API Failure Tests

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-API-001 | BS1 4DJ 500 error displays error state with retry | Step 1 | 1. Enter `BS1 4DJ` 2. Click Find | Error panel with red styling, error message, and "Try again" link | ✅ Pass | Pass | High |
| TC-API-002 | BS1 4DJ retry after 500 succeeds | TC-API-001 complete | 1. Click "Try again" | Address list loads; error dismissed | ✅ Pass | Pass | High |
| TC-API-003 | Network offline during postcode lookup shows error | DevTools: Network offline | 1. Enter any valid postcode 2. Click Find | "Network error" message shown with retry option | ✅ Pass | Pass | High |
| TC-API-004 | Skip endpoint failure shows error with retry button | Mocked 500 on /api/skips | 1. Reach Step 3 | Skip error state shown; Retry button visible and functional | ✅ Pass | Pass | High |

---

## State Transition Tests

| TC# | Title | Preconditions | Steps | Expected Result | Actual Result | Status | Priority |
|---|---|---|---|---|---|---|---|
| TC-ST-001 | Step indicator progresses 1→2→3→4 correctly | App loaded | 1. Complete each step | Indicator advances; completed steps show checkmark; active step highlighted | ✅ Pass | Pass | High |
| TC-ST-002 | Back navigation from Step 3 → Step 2 retains waste type | Step 3 loaded | 1. Click Back 2. Observe Step 2 | Waste type from previous selection still checked | ✅ Pass | Pass | High |
| TC-ST-003 | Plasterboard → General transition clears pb option in state | Plasterboard + option selected | 1. Switch to General 2. Proceed to Step 4 | Review shows "General Waste"; no plasterboard row in summary | ✅ Pass | Pass | High |
| TC-ST-004 | Complete booking → "Make another booking" fully resets | Confirmation screen | 1. Click "Make another booking" | Step 1 shown; postcode blank; all prior selections cleared | ✅ Pass | Pass | High |
