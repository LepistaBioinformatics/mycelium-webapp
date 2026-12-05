# UX Review Improvements Specification

## Problem Statement

A hands-on review of the webapp (2026-12-05) surfaced seven rough edges: two data bugs
(invitations, namespace notification settings), two behavior bugs (side curtain flicker,
language preference) and three usability problems (page scrolling, a hidden invite action,
heavy role pills and oversized row buttons).

## Goals

- [ ] Saving the namespace notification form persists every filled field.
- [ ] The account side curtain opens once and shows a skeleton until data arrives.
- [ ] The language the user prefers is the language shown on every screen and after reload.
- [ ] Lists scroll inside the page; the page itself does not scroll to reach the end of a list.
- [ ] Inviting owners/managers is a visible share action on the right of the card header.
- [ ] Role pills are a single light surface, show verified and pending, and look the same everywhere.
- [ ] Row actions are compact icon buttons that expand on hover without moving their neighbours.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Fixing "accept one invitation accepts all" in the webapp | Root cause is in the gateway data model (see UXR-01); the webapp already sends one call per invitation |
| Public error codes page scrolling | Document-style page outside the dashboard shell; page scroll is the expected behavior |
| A three-step notification form | Saving sequentially fixes the bug with the existing single form |

---

## User Stories

### P1: Namespace notification settings save every field ⭐ MVP

**User Story**: As a namespace owner, I want all the notification fields I fill in to be saved
together so that I do not have to submit the form once per field.

**Acceptance Criteria**:

1. WHEN the user fills website URL, support email and locale and saves THEN the webapp SHALL
   issue one `tenantOwner.meta.create` call per filled field, one at a time, never in parallel.
2. WHEN a field is empty THEN the webapp SHALL NOT send it.
3. WHEN one call fails THEN the webapp SHALL keep saving the remaining fields and report how
   many failed.
4. The legal settings form (same call pattern) SHALL behave the same way.

**Independent Test**: `yarn test src/services/rpc/tenantOwner.test.ts`.

### P1: Side curtain opens once ⭐ MVP

**Acceptance Criteria**:

1. WHEN an account link is opened THEN the curtain SHALL slide in once, showing a skeleton.
2. WHEN the account arrives THEN the content SHALL replace the skeleton in place, without the
   curtain closing and reopening.

**Independent Test**: open any account from the accounts list on a throttled network.

### P1: Preferred language applies everywhere ⭐ MVP

**Acceptance Criteria**:

1. WHEN the account has `meta.locale` THEN every dashboard route SHALL render in that language,
   not only the getting-started page.
2. WHEN the page is reloaded or the landing page is opened THEN the webapp SHALL start in the
   language used last in that browser.
3. WHEN the user picks another language in the language selector THEN that choice SHALL be kept
   until the account preference itself changes.

### P2: Lists scroll, pages do not

**Acceptance Criteria**:

1. WHEN a list screen (namespaces, accounts, guest roles, error codes, webhooks, discovery,
   webhook executions) has more rows than fit THEN only the region under the search bar SHALL
   scroll; breadcrumb and search stay in place.
2. WHEN a tabbed screen (profile, namespace details, federation) is scrolled THEN the whole
   page SHALL scroll and the tab navigation SHALL stick to the top instead of leaving the
   screen: as a rail beside the content at `sm` or wider, as a bar above it below `sm`.
3. A tab rail taller than the screen SHALL scroll on its own.
4. Cards SHALL NOT cap their own height (no scroll inside a scroll).

**Independent Test**: `cypress/e2e/list-scroll.cy.ts`.

### P2: Share action for owners and managers

**Acceptance Criteria**:

1. The invite action SHALL be a share icon button at the right of the card header.
2. At `sm` or wider it SHALL appear on card hover or keyboard focus; below `sm` it SHALL always
   be visible.
3. Its label SHALL be translated in the three locales.

### P2: Lighter role pills and compact row actions

**Acceptance Criteria**:

1. Role pills SHALL be one borderless surface holding role, permission and verification state;
   the permission mark SHALL have no border or fill of its own.
2. Verification SHALL be shown for both states (verified and pending) wherever it is known:
   shared-with-me roles and account invitations.
3. Every place that rendered the old pill markup SHALL use the shared `RolePill` style.
4. "Create connection string" (shared with me, connection strings tab) and "Manage accounts"
   (your namespaces) SHALL show only their icon at `sm` or wider and expand their label on
   hover or focus, overlaying neighbouring content instead of reflowing it. Below `sm` the
   label SHALL always be visible.

---

## Requirement Traceability

| Requirement ID | Story | Status |
| --- | --- | --- |
| UXR-01 | Accepting one invitation accepts only that one | Blocked: gateway (`guest_user.was_verified` is shared by every account a guest was invited to with the same role) |
| UXR-02 | Lists scroll, pages do not | Verified by measuring scroll regions in headless Chromium at 1280x720 and 390x800; the Cypress spec is written but was not run locally (no display for Cypress) |
| UXR-03 | Notification settings save every field | Verified (unit tests) |
| UXR-04 | Share action for owners and managers | Implemented |
| UXR-05 | Lighter role pills and compact row actions | Implemented |
| UXR-06 | Side curtain opens once | Implemented |
| UXR-07 | Preferred language applies everywhere | Implemented |
| UXR-08 | Landing page: generated backdrop, purpose section, generic tagline | Verified in headless Chromium (light, dark, mobile) |
| UXR-09 | Phone fields are masked | Verified (unit tests; field exercised in headless Chromium) |

| UXR-10 | Contact information has country and address | Verified in headless Chromium against a stubbed gateway (fields, mask per country, saved calls) |
| UXR-11 | Tab content sits on the page, same frame for every tab | Verified in headless Chromium (profile, namespace details, federation; light, dark, mobile) |
| UXR-12 | Namespace setup journey | Verified (unit tests; rendered and clicked in headless Chromium, light, dark, mobile) |
| UXR-13 | Namespace brand in lists and on the namespace screen | Verified (unit tests; lists and header captured in headless Chromium with stubbed brands) |
| UXR-14 | Color picker in brand identity | Verified in headless Chromium (pick fills the hex field; short hex accepted) |

### UXR-14: Brand color picker

1. Each brand color (primary, secondary, accent) SHALL have a swatch that opens the system
   color picker and writes the chosen color to the hex field, which still accepts typed hex.

### UXR-13: Namespace brand

1. The namespaces list, the profile's "your namespaces" list, the namespace details header and
   the "results for namespace" line of its accounts SHALL show `TenantMark`: the namespace
   logo, or its initials on its primary color, or neutral initials when it has no brand.
2. The namespace details header SHALL also show a band with the brand colors that are set.
3. Brand values come from the `brand` tag through `tenantBrand`, which keeps only hex colors
   and `data:image/` logos. The profile list knows only ids, so it reads the brand from
   `beginners.tenants.getPublicInfo` (cache shared with `useTenantName`).

### UXR-12: Namespace setup journey

1. Namespace details SHALL show, at the foot of the namespace's main card, a checklist of four steps:
   configure notifications, set the brand, add legal information, create the management
   account. Each step SHALL open the tab where it is done.
2. A step counts as done when: notifications has `support_email` and `locale`; the brand tag
   exists; legal information has `legal_name`, `federal_revenue_register` and `country`; the
   namespace has a management account (`tenant.manager` record).
3. The first step still to do SHALL be highlighted, with a "done of total" progress.
4. WHEN the four steps are done THEN the checklist SHALL not be shown.
5. Progress is derived from the tenant by `tenantSetupProgress`; nothing is stored.

### UXR-11: Tab pane

1. Screens with `VerticalTabNav` (profile, namespace details, federation) SHALL render their
   tab content through `TabPane`.
2. The top-level card of a tab SHALL be drawn without border, background or shadow, as wide
   as the pane and as tall as its content, whatever size props it was given. Cards nested
   inside it keep their box.
3. The pane SHALL have no frame of its own and no scroll of its own: it grows with the
   content and the page scrolls (see UXR-02).

### UXR-10: Country and address

1. Contact information SHALL offer a country (list named in the interface language) and a
   free-text address, saved as account meta `custom:country` (ISO code) and `custom:address`;
   the gateway has no dedicated keys for them.
2. Meta fields SHALL be saved one at a time and only when changed.
3. WHEN the country changes THEN a national number already typed SHALL be re-masked for it.

### UXR-09: Phone mask

1. Every phone field (profile contact information, onboarding contact step) SHALL use
   `PhoneInput`, which formats the number while it is typed.
2. A number without "+" SHALL follow the account's country; without one, the region of the
   current language (pt-BR: BR, en: US, es: ES). A number starting with "+" SHALL follow its
   own country.
3. WHEN the field loses focus with a complete number THEN it SHALL be rewritten in
   international form, which is the value saved. Incomplete input is left as typed.
4. Formatting uses `libphonenumber-js` (new dependency: per-country phone formats).

### UXR-08: Landing page

1. The full-page logo image SHALL be replaced by `NetworkBackdrop`, an SVG drawn in code (gateway
   core, circuit traces, light travelling along them) that carries no product wordmark.
2. The backdrop SHALL take its colors from the theme tokens in light and dark mode and SHALL
   stop animating under `prefers-reduced-motion: reduce`.
3. "Why Mycelium?" SHALL show a one-line lead and `FlowDiagram`: the path of one request
   (request, identity, policy, service) pinned on screen and advanced by the user's scroll,
   with the caption of the current step below it. Every step caption stays in the document.
4. The hero tagline SHALL be brand-neutral, since operators can rename the deployment.
5. The public header (landing, login, public error codes) SHALL offer a language menu
   (English, Português, Español) whose choice survives a reload.
