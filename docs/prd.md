# Product Requirements Document: Tide & Timber Sea Kayak Tours

- Repository: `w0032-tide-and-timber`
- Sector: Outdoor tourism and guided sea kayaking
- Concept: Small-group sea kayak tours, coastal expeditions, and route notes
- Owner: gtkrshnaaa
- Status: Implemented (v1)
- Design direction: Coastal editorial with deep pine, salt paper, muted terracotta, Lora serif display, and Inter body text

## 1. Product Summary
Tide & Timber is a design stock sea kayak touring site for a small coastal guiding outfit. It presents six expeditions with route notes, live trip booking holds, a packing checklist, and field notes.

## 2. Goals
- Present guided trips with clear difficulty, duration, distance, and route stops.
- Let visitors hold places with a departure, party size, and kit extras, then persist the reservation locally.
- Give first-time paddlers a practical packing checklist and coastal safety notes.
- Deliver a field-guide visual identity that feels completely different from product catalog templates.

## 3. Non-Goals
- No user accounts, payment processing, or backend service in v1.
- No third-party booking, CRM, or analytics integrations.

## 4. Target Audience
Travellers, weekend visitors, and outdoor beginners looking for guided small-group kayak trips with clear practical details.

## 5. Brand and Visual Direction
A refined, photography-first coastal tours system with hairline borders, soft ambient shadows, generous whitespace, and understated 8px controls. Clean cards and calm typography replace the field-guide poster treatment, and illustration slots are framed neutrally so real photography can drop straight in. This repository ships a bespoke `src/styles/site.css` with no shared template stylesheet.

## 6. Routes and Information Architecture
| Route | Purpose |
| --- | --- |
| `index.html` | Home with condition strip, hero, featured expeditions, coast map, guides, field notes, and booking CTA |
| `pages/trips.html` | Expedition catalogue with search, difficulty filters, and result count |
| `pages/trips/<slug>.html` | Six trip detail pages with itinerary, kit list, and booking form |
| `pages/routes.html` | Coastal route map, route notes, and tide windows |
| `pages/prepare.html` | Packing checklist, what to expect, and safety notes |
| `pages/field-notes.html` | Field notes index |
| `pages/field-notes/<slug>.html` | Three long-form field notes linked to trips |

## 7. Key Interactions
- Expedition list with live text search and difficulty filters plus empty-state reset.
- Six trip detail pages with route timeline, included kit, and a booking form that calculates party totals and extras.
- Booking confirmation with reference saved in localStorage for the trip.
- Interactive packing checklist persisted locally with progress bar and reset.
- Bespoke coastal SVG route map, tide windows table, and long-form field notes.
- Six Three.js coastal scene renders used across hero, trip cards, and journal.

## 8. Technical Constraints
- Static HTML, bespoke CSS, and classic deferred JavaScript.
- Works from `file://` and from an unprivileged nginx container with dynamic 50% host resource caps.
- Pinned dependencies: `@axe-core/playwright` 4.14.1, `@playwright/test` 1.65.2, `three` 0.187.0.
- Local state is stored in localStorage with a site-specific key prefix.

## 9. Accessibility and Performance
- Semantic landmarks, skip link, visible focus rings, keyboard-operable controls, live status regions, and zero automated axe violations.
- Bespoke Three.js scene renders are screenshotted through headless Chromium and optimized to 720px PNG assets.

## 10. Implementation Status
All routes, interaction models, Three.js visuals, automated tests, and sealed verification evidence are implemented in v1. Verification package: `tests/verifications/tasks/task-002-tide-and-timber/VERIFICATION.md`.
