# Planzo development guide

This guide describes the shared app as of the 18 December 2026 release (source mirrored 19 December). The [published site](https://person-siren-40913121.figma.site/) runs from the [working prototype in Figma Make](https://www.figma.com/make/4tPr5AkQO1g0L1esRvGRjz/Planzo-%E2%80%94-Working-Prototype). See the [README](../README.md#run-locally) for setup. The [handoff archive](HANDOFF.md) and [original prototype test report](TEST_REPORT.md) capture earlier checkpoints.

## App structure

[`src/main.tsx`](../src/main.tsx) mounts `LiveApp`. [`LiveApp.tsx`](../src/LiveApp.tsx) owns hash routes, account and trip loading, the shared header, and the footer. The public `LandingPage.tsx` includes the redesigned animated globe and interactive fictional Goa sample with Itinerary, Bookings and Expenses panels. Help and Privacy Policy live at `#/help` and `#/privacy`. `SignupExperience.tsx` supports password and email-code sign-in, and `SignedInHome.tsx` lists active, archived and deleted trips. `TripSetup.tsx` handles trip setup. The public sample illustrates the workflow; it is not the complete signed-in workspace.

Trip routes are relative to `#/trip/<tripId>`. [`TripWorkspaceNav.tsx`](../src/TripWorkspaceNav.tsx) defines the navigation. Workflow 2 uses [`LivePrivatePlanning.tsx`](../src/LivePrivatePlanning.tsx) for the planning and post-lock views. Earlier saved trips retain their legacy workflow and [booking handoff](BOOKING_SLICE_HANDOFF.md).

| View | Route suffix | Source and behaviour |
| --- | --- | --- |
| Overview | Trip root | [`LiveApp.tsx`](../src/LiveApp.tsx) shows the trip stage, dates, members and organiser controls, plus the current route map below Your group when mapped stops exist. |
| My private input | `/preferences` | [`PrivateConversation.tsx`](../src/PrivateConversation.tsx) collects and confirms each traveller's availability, budget and planning preferences. |
| Itinerary and review | `/plan`, `/voting`, `/review` | [`LivePrivatePlanning.tsx`](../src/LivePrivatePlanning.tsx) shows the current version, mapped route, step decisions and personal review. The organiser can lock the itinerary after the outstanding decisions and checks are resolved and every included traveller confirms that version. |
| Final journey | `/journey` | [`FinalJourney.tsx`](../src/FinalJourney.tsx) shows the exact locked plan by destination-local day. |
| Bookings | `/bookings` | [`BookingOptionsPanel.tsx`](../src/BookingOptionsPanel.tsx) shows one day's checklist and the trip-wide progress summary for the current locked itinerary. |
| Payments | `/payments` | [`PaymentsPanel.tsx`](../src/PaymentsPanel.tsx) shows the shared, trip-wide ledger after the itinerary is locked. |
| History | `/history` | [`LivePrivatePlanning.tsx`](../src/LivePrivatePlanning.tsx) shows earlier itinerary versions and planning events. |

[`flowBackend.ts`](../src/flowBackend.ts) connects planning to `planzo_flow`, `planzo_refine` and the `planzo-planning` Edge Function. Assisted planning uses travellers' reviewed shared requests. Raw private input and individual budget ceilings stay out of the shared itinerary and Gemini generation payload. Hard constraints and personal checks still apply. A material revision needs fresh responses. See the [private planning](PRIVATE_PLANNING_HANDOFF.md) and [budget planning](BUDGET_PLANNING_HANDOFF.md) handoffs.

## Route map

[`TripRouteMap.tsx`](../src/TripRouteMap.tsx) prepares the stops from the current itinerary and [`StreetRouteMap.tsx`](../src/StreetRouteMap.tsx) renders Leaflet with OpenStreetMap tiles. It is placed below the group in Overview and above the itinerary in planning, and is only rendered when mapped stops exist. Markers cluster when nearby and separate on zoom; the map follows itinerary changes. Google Maps is an external link, not the rendered base map. The public Goa illustration is separate from the signed-in street map.

## Bookings and Payments

### Bookings

- [`bookingOptions.ts`](../src/bookingOptions.ts) derives external provider links for eligible itinerary steps. Travellers verify availability and price with the provider and make reservations outside Planzo.
- Included travellers can report status, provider, total paid in INR, booked-by traveller, reference and notes. The trip group can see those details. History retains the actual editor and timestamp separately from the booked-by traveller.
- The organiser's [stay repricing form](../src/RepriceStayForm.tsx) updates the planning estimate through a new itinerary version that goes through review again. Report actual spending in the booking record.
- [`bookingTrackingBackend.ts`](../src/bookingTrackingBackend.ts) calls `planzo_booking_tracker`. The [SQL source](../supabase/changes/planzo_booking_tracker.sql) keys records by itinerary version and step, restricts writes to the current locked plan on an active trip, and checks per-step revisions. Request IDs make retries idempotent. Earlier records remain available in history. See the [booking tracking handoff](BOOKING_TRACKING_HANDOFF.md) for deployment and verification.

### Payments

- Payments is an independent trip-wide ledger. Booking saves, edits and cancellations no longer create or change expenses. Travellers record manual expenses and refunds and choose equal or exact splits; amounts and shares use integer paise.
- A settlement records a transfer made outside Planzo. It takes effect immediately, with no receipt approval step. Either sender or recipient can remove an erroneous record, reversing its balance effect; other members cannot remove it.
- [`paymentsBackend.ts`](../src/paymentsBackend.ts) calls `planzo_payments`. The [independent-expenses SQL](../supabase/changes/independent_expenses.sql) preserves verified included membership, concurrency checks, idempotency, row-level controls and historical events. Archived, deleted and postponed trips are read-only. The [independent payments handoff](INDEPENDENT_PAYMENTS_HANDOFF.md) records the migration and its hosted checks. Earlier [payments handoff](PAYMENTS_HANDOFF.md) is historical; its booking-auto-sync and receipt-approval behavior has been superseded.

Treat files in `supabase/changes/` as implementation references, not instructions to rerun applied migrations.

## Layout and day switching

- [`ItineraryDays.ts`](../src/ItineraryDays.ts) groups steps by destination-local date. Bookings deduplicates incoming steps by ID, then renders one day panel with [`ItineraryDayTabs.tsx`](../src/ItineraryDayTabs.tsx). Selecting the active tab is a no-op. Keep the checklist and summary mounted once when switching days.
- [`bookingOptions.css`](../src/bookingOptions.css) places the booking summary on the sticky right at widths of 1120 px and above. The summary sits above the checklist at narrower widths. The day controls use the shared header height as their sticky offset.
- [`DeadlineAlerts.tsx`](../src/DeadlineAlerts.tsx) renders the signed-in reminder as a single row inside [`AppHeader.tsx`](../src/AppHeader.tsx). [`presentation.ts`](../src/presentation.ts) measures the complete header so sticky elements stay below it when the reminder appears or is dismissed.

## Verification and publishing

- Run `pnpm run typecheck`, `pnpm test` and `pnpm run build`. The December 18 Figma Make release reported typecheck, 277 automated tests and production build passing, with a bundle-size advisory. Relevant suites include [provider links](../tests/booking-options.test.mjs), [booking records](../tests/booking-tracking.test.mjs) and [ledger reconciliation](../tests/payments.test.mjs).
- On a labelled test trip, verify the pre-lock and post-lock navigation. In Bookings, scroll down, click Day 2 repeatedly, switch back to Day 1, and alternate between days. Check that there is one selected-day panel and one progress summary. Check keyboard tab selection, desktop sticky placement, mobile stacking and header clearance with a reminder visible.
- For backend coverage, the rollback-only [booking](../tests/booking-tracking.hosted.sql) and [payments](../tests/payments.hosted.sql) suites cover access, revisions, retries and settlement state. The independent payments handoff records 32 rollback-only hosted assertions against the deployed functions. Use labelled fixtures for hosted writes. Confirm that booking edits do not alter the expense ledger, settlements take effect immediately, and authorised removal reverses the balance effect.
- For frontend releases, verify the working Make preview at desktop and mobile widths, check route map placement, zoom clustering, itinerary updates and absence of empty maps before generation; update the existing site, then confirm the published build and its GitHub mirror. See the [cloud publishing workflow](../.github/PLANZO_CLOUD_SYNC.md) for the Make-to-GitHub process.
