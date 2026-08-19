# Manual Test Log

## 2026-08-18 — Phase 0 Foundation

- Status: **PASS**
- Build/commit: No commit yet
- Automated prerequisites: PostgreSQL healthy, migration and code gates PASS
- Result: Product-owner manual acceptance PASS

### Verified results

- Login redirect without a session: PASS
- Wrong credentials rejected: PASS
- Valid credentials accepted: PASS
- Session persistence after refresh: PASS
- Health endpoint response: PASS
- Foundation UI content: PASS
- Runtime errors: None
- Hydration warning previously observed: browser-extension noise; it disappeared in a clean/incognito browser and is not an application defect. No hydration-warning suppression was added.

### Checklist

#### MANUAL TEST — Phase 0 Foundation

Mục tiêu: Xác nhận app foundation chạy thật với auth local + PostgreSQL migration.

Điều kiện trước:

- PostgreSQL container healthy.
- Migration PASS.
- `npm run dev` đang chạy.
- Local env đã cấu hình.

1. Mở <http://localhost:3000>.
2. Xác nhận bị chuyển tới trang login nếu chưa có session.
3. Nhập local admin username/password từ `.env.local`. Không paste password vào chat.
4. Thử sai credentials một lần và xác nhận không login được, sau đó login bằng credentials đúng.
5. Xác nhận trang hiển thị:
   - `Channel Profit Analyst`
   - `Phase 0 · Foundation`
6. Mở <http://localhost:3000/api/health>.
7. Xác nhận JSON tối thiểu:
   - `status = "ok"`
   - `service = "channel-profit-analyst"`
   - `phase = 0`
8. Refresh trang.
9. Xác nhận session vẫn hoạt động.

Kết quả mong đợi:

- Login hoạt động.
- Wrong credentials không login được.
- Session cookie hoạt động.
- Foundation page load.
- Health endpoint OK.
- Không có runtime error rõ ràng.

Product-owner response: PASS with no failed step or application runtime error.

---

## 2026-08-19 — Phase 1 Mock Overview

- Functional Status: **PASS**
- Visual Readability: **PASS**
- Final Manual Acceptance: **PASS**
- Build/commit: Slice 7
- Automated prerequisites: migrations 0001–0006 applied, unit tests 58/58 PASS, integration tests 64/64 PASS, E2E tests 10/10 PASS, build PASS

### Verified results

- Authentication behavior works (anonymous redirect and login gate verified): PASS
- Mock overview loads at `/overview`: PASS
- Platform cards for YouTube, Facebook, and TikTok visible: PASS
- Available zero displayed as `0`: PASS
- `Not available` displayed distinctly: PASS
- `Permission denied` displayed distinctly: PASS
- `MOCK / UNVERIFIED` badge and warning notice obvious: PASS
- No live API connection claimed: PASS
- Session persists after refresh: PASS
- Typography and contrast acceptable at normal 100% zoom: PASS
- No visible runtime errors: PASS

### Checklist

#### MANUAL TEST — Phase 1 Mock Overview

Goal:
Validate authenticated mock dashboard layout, typography sizing, and contrast at normal 100% browser zoom.

Steps:

1. Open app logged out.
2. Visit `/overview`.
3. Confirm redirect to login.
4. Login with local credentials from `.env.local` (do NOT paste credentials into chat).
5. Open `/overview`.
6. Confirm comfortable readability of:
   - `Channel Profit Analyst` (large bold title)
   - `Phase 1 · Mock Data` and `MOCK / UNVERIFIED` (clear high-contrast badge)
   - Data health warning notice (amber background with dark text)
   - `Platform Summary` cards with large numbers and clear status
   - Table rows with readable base text (14–16px), clear column headers, and comfortable contrast
7. Confirm an available zero metric displays as:
   `0` (emerald badge)
8. Confirm unavailable displays:
   `Not available` (gray badge)
9. Confirm denied displays:
   `Permission denied` (red badge)
10. Confirm no screen claims live API connection.
11. Confirm no visible runtime error.
12. Refresh and confirm session remains active.

Product-owner response: **PASS** with no failed step or application runtime error. Final manual acceptance confirmed.
