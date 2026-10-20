# Evently — End-to-End User Testing Report

**Date:** 20 October 2026
**App version:** `d080a4f` (working tree)
**Tester:** Automated exploratory user testing (Playwright/Chromium + API-level checks)
**Environment:** Local PostgreSQL 16 (`evently_usertest`), backend on `:5000`, production frontend build served on `:3001`

> The app was **not** run against the Neon database configured in `backend/.env`; a separate local database was created, migrated, and seeded so production data was untouched. M-Pesa calls used the sandbox credentials already in `.env` (one STK push was initiated against the sandbox with a test number; no real money is involved).

---

## 1. Executive summary

The core happy path works: browse → search/filter → event detail → checkout → wallet booking → profile → notification. Admin approval, user management, and manual check-in also work.

However, the app is **not ready for production**. Three issues are release blockers:

1. **Authentication can be bypassed** — JWTs are signed with a hard-coded fallback secret (`access-secret-key` when `JWT_ACCESS_SECRET` is unset, and `.env` does not set it). A forged admin token was accepted by `/api/admin/stats` (HTTP 200). The public registration endpoint also accepts `role: "admin"`, and the created account could access the admin API.
2. **Prices are client-controlled** — the server charges `totalPrice` sent by the browser. A booking for a $120 ticket was completed for **$0.01**. The same field can be set to `$0` (Zod allows `nonnegative`).
3. **A date-filter interaction blanks the entire app** — the backend casts free-text dates (`"Tonight"`, `"This Weekend"`) to SQL `date`, returns 500, and the frontend then calls `.includes()` on the error object, throwing a render exception. The result is a completely white screen with no recovery UI.

**Automated checks:** 85 passed, 41 failed (8 failures were test-harness false positives, e.g. locators aimed at the wrong event or tab; the remainder map to the ~29 unique findings below). Mobile layout (390 px) had no horizontal overflow.

---

## 1a. Remediation status (post-test fixes)

The release blockers listed in section 1 have been fixed and re-verified:

| Item | Fix | Verification |
|---|---|---|
| C1 — forgeable admin JWT | Secrets now come from `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`; the API refuses to start if either is missing, < 32 chars, or identical (`backend/src/config/auth.ts`). | Forged token signed with `access-secret-key` → **403**. Startup without secrets → **exit 1**. |
| C2 — admin self-registration | `role` removed from `registerSchema`; `AuthService.register` always inserts `user` (`backend/src/controllers/authController.ts`, `services/authService.ts`). | Register with `role: "admin"` → **201 with role `user`**; admin API → **403**. |
| C3 — client-controlled price | `totalPrice` removed from the booking payload; the server recomputes ticket + extras from `events`/`event_extras` and stores/deducts the result (`backend/src/models/bookingModel.ts`). | Tampered `totalPrice: 0.01` on a $120 ticket → **charged $120**. Extras recomputed from catalogue (test: $45 + 2×$10 + $25 = **$90**). |
| H2/H3 — date filter & calendar crash | Safe ISO-only date guards in SQL; API error shape normalized to a string; non-string-safe error rendering; **ErrorBoundary** added; calendar controls disabled when the date cannot be parsed (`eventModel.ts`, `calendar.ts`, `AddToCalendar.tsx`, `ErrorBoundary.tsx`). | Date filter → **200, normal no-results UI** (no white screen). Relative-date calendar → **disabled**, no crash. Valid-date `.ics` export still works. |
| H4 — recommendations 500 | ISO-guarded date comparisons in both recommendation queries. | `/api/events/3/recommended` → **200**. |
| H9/H10 — admin stats & extras | Added missing `isLoadingStats` state; fixed the immutable extras update; added form reset, an error banner, pending-list refresh, and delete confirmation (`AdminPage.tsx`). | Revenue chart renders and shows real revenue; extras can be typed/saved and persisted with the event; Cancel resets; delete asks for confirmation. |
| H1 — free wallet funds | Top-up is gated behind `ALLOW_MOCK_TOPUP=true` (plus `MAX_MOCK_TOPUP`), off by default (`userController.ts`, `.env.example`). | With the flag off → **503**; with it on (local demo) → 200. |

Also fixed while in these paths: unknown event now returns **404** instead of 500, registration responses include the real starting balance, and `npx tsc` is clean for both frontend and backend.

**Deployment note:** rotating the JWT secrets invalidates all existing access/refresh tokens, so users will be logged out once and must sign in again.

**Not in this remediation (still open):** H5 infinite scroll, H6 favorites persistence, H7 card/mobile payments charging the wallet, H8 checkout params lost after login, H11 seat/ticket parity, and the medium UX gaps (dead routes/controls, 404 page, email/QR claims).

---

## 2. Coverage

| Area | Tested | Result |
|---|---|---|
| Landing page / carousel / categories | Yes | Mostly works; dead "Watch Trailer" |
| Events list — search, category, price, sort | Yes | Works |
| Events list — date filter | Yes | **Crashes app (500 + white screen)** |
| Events list — map / list toggle | Yes | Works (map tiles need external network) |
| Events list — infinite scroll | Yes | **Broken** (never loads page 2) |
| Event detail — seat map, quantity, extras | Yes | Works; dead Back/Play controls |
| Event detail — recommendations | Yes | **500 error for all seeded events** |
| Add to Calendar (event + ticket) | Yes | Works for ISO dates; **crashes for relative dates** |
| Register / login / logout / refresh | Yes | Works; checkout params lost after login |
| Favorites | Yes | In-session only; **lost after reload** |
| Checkout — reservation hold + timer | Yes | Works (10-minute countdown ticks) |
| Checkout — card/mobile/wallet | Yes | **All methods charge the wallet; card fails at $0 balance** |
| Booking confirmation / idempotency | Yes | Works; **price can be tampered** |
| Profile — tickets, settings, notifications | Yes | Works; dead download/share/payment buttons |
| Wallet top-up (card / M-Pesa sandbox) | Yes | Works, but **top-up requires no payment** |
| Notifications (bell, toast, read-all) | Yes | Works |
| Admin — overview stats | Yes | **Stats loader throws `ReferenceError`; chart never renders** |
| Admin — approvals / events / users | Yes | Approval works; pending list + edit/delete UX broken |
| Admin — add event / extras | Yes | **Extras crash (`updatedExtras is not defined`)** |
| Admin — door check-in | Yes | Works; invalid and duplicate codes rejected |
| Access control | Yes | Role checks pass; **JWT/registration flaws bypass them** |
| Responsive / mobile | Yes | Sidebar/menu work; no overflow at 390 px |
| Unknown routes / 404 | Yes | **Blank content; no 404 page** |

---

## 3. Findings

### Critical

#### C1. Hard-coded JWT secret allows forged admin tokens
- **Evidence:** `backend/src/middleware/authMiddleware.ts:4`, `backend/src/services/authService.ts:6-7`. Neither `JWT_ACCESS_SECRET` nor `JWT_REFRESH_SECRET` is present in `backend/.env`.
- **Repro:** sign `{ userId: 1, email: "attacker@example.com", role: "admin" }` with `access-secret-key` and call `GET /api/admin/stats` → **HTTP 200**.
- **Impact:** full admin takeover; any user identity can be impersonated.
- **Fix:** fail fast if secrets are missing; use strong, unique secrets; rotate immediately.

#### C2. Public registration can create admins
- **Evidence:** `backend/src/middleware/validateMiddleware.ts:44` allows `role: 'admin'`; `backend/src/services/authService.ts:19-26` inserts it verbatim.
- **Repro:** `POST /api/auth/register { name, email, password, role: "admin" }` → **201**, response role `admin`, then `/api/admin/stats` → **200**.
- **Impact:** trivial privilege escalation.
- **Fix:** ignore `role` from registration; assign `user` server-side (or require an invite/admin action).

#### C3. Server trusts client-supplied booking total
- **Evidence:** `frontend/src/pages/CheckoutPage.tsx` sends `totalPrice` from the URL; `backend/src/models/bookingModel.ts:177,187` stores/deducts it without recomputing from the event price + extras.
- **Repro:** reserve event 4 ($120), then `POST /api/bookings` with `totalPrice: 0.01` → **201**, balance deducted $0.01.
- **Impact:** direct revenue loss; free tickets.
- **Fix:** recompute price server-side from event/seat/extras records; never accept monetary totals from the client.

### High

#### H1. Wallet top-up creates money from nothing
`POST /api/users/topup` accepts any positive amount (`backend/src/controllers/userController.ts:29-41`) and adds it to the balance. Test added **$1,000,000** with no payment.
**Fix:** integrate a payment processor and only credit after a verified callback.

#### H2. Date filter returns 500 and blanks the app
- Free-text dates (`"Tonight"`, `"Tomorrow"`, `"This Weekend"`, etc.) are cast with `e.date::date` (`backend/src/models/eventModel.ts:126-135`) → PostgreSQL `invalid input syntax for type date`.
- The error handler returns `{ error: { message, ... } }`; `EventsPage.tsx:88` and `LandingPage.tsx:61` call `error.includes(...)` / `error.toLowerCase()` on that object → `TypeError`, React unmounts the whole tree → white page (reproduced; screenshot `detail-date-filter-crash.png`).
- **Fix:** store real timestamps; validate/normalize dates; make the API error shape consistent; guard the error rendering and add an error boundary.

#### H3. Relative dates crash "Add to Calendar"
`frontend/src/utils/calendar.ts:9,26` builds `new Date("Tonight 21:00")`, then calls `toISOString()` during render → `RangeError: Invalid time value`. This blanks the app from both the event page and the ticket card (screenshots `booking-add-to-calendar-relative-date.png`, `cal-ticket-calendar.png`).
**Fix:** parse/validate dates before render; disable the control with a clear message when a date cannot be parsed.

#### H4. Recommended events endpoint is broken
`backend/src/models/eventModel.ts:367-418` filters/orders using `e.date::date`; with the seeded relative dates every request fails with 500. The "You Might Also Like" section never appears.

#### H5. Infinite scroll never loads page 2
`frontend/src/hooks/useInfiniteScroll.ts:41-62`: the effect has no dependency array, so every render runs the previous cleanup and disconnects the observer; the subsequent run early-returns because the node ref is unchanged. With 15 events, scrolling left the list at 9.
**Fix:** attach the observer once (or include dependencies and don't early-return after cleanup).

#### H6. Favorites are lost after a reload/login
The API returns favorite IDs as strings (`favoriteController.ts` maps `id.toString()`), while event IDs are numbers. Comparisons such as `favorites.includes(event.id)` (`EventsPage.tsx:341`, `ProfilePage.tsx:51`) fail after the state is rehydrated. The DB had a favorite; the UI showed an empty Favorites tab and an unfilled heart.
**Fix:** normalize IDs to one type (prefer strings at the boundary) and compare consistently.

#### H7. Card and mobile payments are charged to the wallet
`CheckoutPage.tsx` never sends a payment method; `bookingModel.createBooking` always requires and deducts from `users.balance`. A card purchase with $0 wallet was rejected with "Insufficient balance" (screenshot `booking-checkout-card-insufficient.png`). Card fields are also not validated (any/empty values work after the 2 s mock delay).
**Fix:** implement real payment intents; only debit the wallet for wallet payments; validate card input.

#### H8. Login discards the checkout query string
`LoginPage.tsx:29` (and `RegisterPage.tsx:30`) keep only `state.from.pathname`. Returning from login to `/checkout/5?tickets=2&total=170` landed on `/checkout/5` with **$0.00**, one ticket, and no seats. This combines badly with C3.
**Fix:** preserve `pathname + search + hash` when redirecting.

#### H9. Admin overview is broken
`AdminPage.tsx:93/96` calls the undefined `setIsLoadingStats`, throwing before `statsData` is set. The dashboard falls back to "Tickets Sold 0 / Revenue $0" and never renders the 7-day revenue chart, despite real bookings (screenshot `admin2-overview.png`).
**Fix:** add the missing state or remove the calls; surface load errors.

#### H10. Admin cannot add event extras
`AdminPage.tsx:147/151` references the undefined `updatedExtras`. Typing in the extra form throws `ReferenceError: updatedExtras is not defined`; the value is never saved (screenshot `admin-admin-add-event-extras.png`).
**Fix:** define/update the extras array immutably before `setNewEvent`.

#### H11. Seats are not tied to ticket quantity
`POST /api/bookings/reserve` accepted `quantity: 1` with `selectedSeats: ["A7","A8","A9"]`; the subsequent booking reserved all three seats while charging for one ticket.
**Fix:** require `selectedSeats.length === quantity` when assigned seating is enabled (or make seats the source of truth).

### Medium

| ID | Finding | Evidence / repro |
|---|---|---|
| M1 | **Past events can be created and booked.** `POST /api/events` accepted `date: "2020-01-01"` (201); all seeded 2024 events are bookable. | API test; event detail has no past-event guard |
| M2 | **Unknown event returns 500** instead of 404. | `POST /api/bookings/reserve {eventId: 999999}` → 500 |
| M3 | **Pending Approvals shows approved events.** After approval, `updateEventStatus` calls `fetchEvents()` (all statuses) and the tab does not filter. | `admin-admin-pending.png` shows 5 approved rows under Pending |
| M4 | **Admin Edit is a no-op; Delete has no confirmation.** | `AdminPage.tsx:560` edit button has no handler; delete removes immediately (`confirmSeen=false`) |
| M5 | **Add Event form is not reset on Cancel**, and create failures are silent (only `console.error`). | Reopening showed the previous title; an empty extra caused a silent Zod failure |
| M6 | **Dead routes:** sidebar Favorites (`/favorites`) and Settings (`/settings`) have no route; the main area goes blank. | `Sidebar.tsx:35-36`; `App.tsx` has no routes |
| M7 | **Dead controls:** "Watch Trailer" (landing), trailer Play button (detail), "Back to Events", "Forgot password?" (`href="#"`), ticket Download/Share, payment "Edit"/"Add New", "Easy scan". | Click testing; no UI/network change |
| M8 | **Guest favorite fails silently.** POST returns 401; the heart does not change and no message is shown. | console only |
| M9 | **No 404 route.** Unknown paths render the shell with a blank main area. | `/this-route-does-not-exist` |
| M10 | **Registration shows the wrong starting balance.** The registration response omits `balance`, so the UI shows `$0.00` until reload; DB default is `$100`. | `authService.register` RETURNING list vs `users.balance` default |
| M11 | **Misleading confirmation copy / QR gap.** "Your tickets have been sent to your email" is shown, but there is no email service. The "QR code" is a static Lucide icon; there is no scanner. | grep for mail libraries; booking confirmation screenshot |
| M12 | **No error boundary.** Any render error (H2/H3) blanks the entire app. | screenshots |

### Low / code quality

| ID | Finding |
|---|---|
| L1 | `npx tsc -b` fails with 6 errors (`setIsLoadingStats`, `updatedExtras`, `Booking` not exported, unused `React`), yet `vite build` succeeds because it does not type-check. |
| L2 | Checkout billing fields are uncontrolled/validated only by the browser; "Remember me" has no effect. |
| L3 | `vite.config.ts` excludes `lucide-react` from pre-bundling. On the dev server this produced 1000+ individual module requests and the page failed to render in headless Chrome; the production build was used for testing. |
| L4 | Single 517 kB JS bundle (150 kB gzip); no route-level code splitting. |

---

## 4. What works well

- Registration/login/logout, bcrypt password hashing, token refresh **with rotation** (old refresh token is revoked), and role-based route protection.
- Search, category/price filters, sorting, map/list toggle, header search.
- Reservation hold with a live 10-minute countdown; **idempotency** returns the original booking without double-charging; expired reservations are rejected; seat holds block other users; concurrent seat purchase protection.
- Notifications: WebSocket toast on booking/approval, bell badge, mark-one/mark-all read.
- Profile: tickets render, balance updates, name changes and notification preferences persist.
- Admin approval notification to organizer; users list with roles; manual check-in works and rejects invalid/duplicate codes.
- Mobile navigation and layout at 390 px (no horizontal overflow); accessible base styling.

---

## 5. Prioritised fixes

**Before any release**
1. Remove default JWT secrets; require env vars; rotate secrets (C1).
2. Reject/ignore client `role` on registration (C2).
3. Recompute booking totals server-side (C3); add integration tests for price tampering.
4. Make wallet top-up require a verified payment (H1).
5. Add an error boundary + normalize API error shape; fix date storage/casting so filters and recommendations cannot 500 (H2/H4).
6. Fix date parsing in calendar generation (H3).

**Next sprint**
7. Preserve checkout params through login (H8); add a server-side re-quote at checkout.
8. Fix infinite scroll (H5) and favorites ID normalization (H6).
9. Make payment methods real (or clearly disable card/mobile until implemented) (H7).
10. Fix admin stats/extras/edit/cancel/delete/pending-list issues (H9/H10/M3/M4/M5).
11. Enforce seat–ticket parity and past-date rules (H11/M1); return 404 for unknown events (M2).
12. Add the missing `/favorites`, `/settings`, and 404 routes; wire or remove dead controls (M6/M7/M8/M9).

**Polish**
13. Fix registration balance response (M10); replace email/QR claims with real features or honest copy (M11).
14. Fix TypeScript errors and add `tsc --noEmit` to CI (L1).
15. Validate billing/card fields (L2); remove `lucide-react` from `optimizeDeps.exclude` (L3); add route-level code splitting (L4).

---

## 6. Evidence

Screenshots (in `/tmp/opencode/evently/shots/` during this session):

| File | Shows |
|---|---|
| `landing.png` | Landing page (baseline) |
| `detail-date-filter-crash.png` | **White screen after date filter** |
| `booking-add-to-calendar-relative-date.png` | **White screen after Add to Calendar** |
| `cal-ticket-calendar.png` | White screen from ticket calendar button |
| `booking-checkout-card-insufficient.png` | Card payment rejected for $0 wallet |
| `booking-booking-confirmed.png` | Successful booking + toast |
| `booking-profile-tickets.png` | Tickets, balance, past/upcoming split |
| `prefs-favorites-after-login.png` | Favorite not reflected after login |
| `prefs-favorites-tab-after-login.png` | Empty Favorites tab despite DB row |
| `admin2-overview.png` | Admin stats stuck at 0 / chart missing |
| `admin-admin-pending.png` | Approved events listed under Pending Approvals |
| `admin-admin-add-event-extras.png` | Add Event extras UI (crash source) |
| `public-unknown-route.png` | Blank unknown route |
| `extra-events-pagination.png` | Only 9 cards after scroll |

Test accounts (seed data): `user@evently.com` (user), `admin@evently.com` (admin); a unique test user was registered during the run. Test scripts and result JSON files are in `/tmp/opencode/evently/` (`test_public.js`, `test_detail.js`, `test_booking.js`, `test_prefs.js`, `test_admin.js`, `test_admin2.js`, `test_extra.js`, `test_api.js`).

---

## 7. Notes and limitations

- External images (Pexels) and OpenStreetMap tiles depend on internet access; at times they failed to load in the isolated test environment. This is environmental, not counted as an app defect.
- The 10-minute reservation expiry was exercised by expiring a reservation in the database rather than waiting.
- M-Pesa was only tested at the STK-push initiation boundary (sandbox returned 200); callback settlement was not exercised.
- Email delivery cannot be tested because there is no email integration.
- Stress/load, accessibility audits (WCAG), and cross-browser testing (Firefox/Safari) were out of scope.
