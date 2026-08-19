# Mock Overview Dashboard

Phase 1 Slice 7 — Mock Overview Dashboard Foundation

## Overview

The Mock Overview Dashboard (`/overview`) provides a minimal, authenticated user interface to validate data presentation, metric semantics, and timezone formatting using deterministic mock fixtures.

This screen is explicitly **MOCK / UNVERIFIED**. No platform API calls, OAuth sync, or AI outbound calls are performed in this slice.

---

## Key principles and invariants

### 1. Pure deterministic mock data

- All data rendered on this screen is sourced from [`src/lib/dashboard/mock-overview.ts`](file:///d:/My_PersonalProject/TOOL_PHANTICH/channel-profit-analyst/src/lib/dashboard/mock-overview.ts).
- No mock business records are inserted into database migrations.
- No non-deterministic runtime functions (`Date.now()`, `Math.random()`) are used, ensuring identical server rendering and avoiding hydration mismatches.

### 2. Value semantics preserved

Preserves the core DNA invariant:

$$\text{0} \neq \text{null} \neq \text{not\_available} \neq \text{permission\_denied}$$

- **`available` with `"0"`**: Displayed strictly as `0`.
- **`not_available`**: Displayed distinctly as `Not available` (never rendered as 0).
- **`permission_denied`**: Displayed distinctly as `Permission denied` (never rendered as 0).
- Safe decimal strings are rendered directly without lossy `Number()` conversions.

### 3. Explicit timezone handling

- Timestamps display the UTC instant alongside the channel's declared timezone label (e.g. `2026-08-19 01:00:00 UTC [Asia/Ho_Chi_Minh]`).
- Rendering does not depend on the local browser's clock or timezone offset.

### 4. Explicit non-connected status

- Platform cards for YouTube, Facebook, and TikTok explicitly display the badge **"Not connected / Mock data"**.
- Top header includes the warning banner: _"This screen uses MOCK / UNVERIFIED fixtures. No platform API data has been connected."_

---

## Out of scope for this slice

- No OAuth / platform sync.
- No same-age ranking or cohort analytics.
- No Creative Winners analysis.
- No AI recommendations.
