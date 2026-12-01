# ENR-05 Completion Report — Final Business Acceptance

**Date:** 2026-12-01  
**Status:** Development acceptance complete (local). Not pushed. Not deployed.  
**Prerequisite:** ENR-04 accepted. ENR-04 checkpoint commits created locally across backend, admin, frontend, and website.

## Development acceptance verdict

**Accepted for staging preparation.** Invitation-first enrollment, fee generation, adult/guardian access, legacy compatibility, and invitation security controls are verified on the official Docker test database. Remaining gaps are environment/provider configuration for live OTP and Razorpay — not missing product workflows.

## Staging readiness verdict

**Ready once provider env is configured.** Required: Firebase Admin + Web OTP credentials, `PUBLIC_WEBSITE_URL` / site URL for invite links, Razorpay keys + webhook for payment links, and website `NEXT_PUBLIC_FIREBASE_*` + `NEXT_PUBLIC_API_URL`.

## Production readiness verdict

**Not production-ready until staging soak.** Run live parent/adult enroll + payment reconciliation on staging, confirm migrations on a disposable copy of production schema, then deploy. Do not treat mocked OTP/payment tests as live provider proof.

---

## Acceptance scenarios and results

| Academy | Scenario | Result | Evidence mode |
| --- | --- | --- | --- |
| Skating | Invite parent → OTP session → child enroll → quarterly plan → registration+tuition → roster | **Pass** | Docker integration (`ENR-05 skating`) |
| Skating | Expired invite rejected | **Pass** | Docker integration |
| Calisthenics | Adult invite → self-access (no guardian) → quarterly → Core modules only | **Pass** | Docker integration |
| Calisthenics | Same adult identity joins second academy | **Pass** | Docker integration |
| Music | Parent enroll into private batch + monthly plan; offering attributes preserved | **Pass** | Docker integration |
| Legacy | Manual create without plans; no invented registration charge; readiness gaps clear | **Pass** | Docker integration |
| Isolation | Foreign academy cannot see another academy’s invites | **Pass** | Docker integration |
| ENR-04 suite | Create/preview/mismatch/guardian idempotent/adult/revoke | **Pass** | Docker integration (14 focused + suite in full run) |

Attendance class conduct, parent performance UI, and owner collections dashboards reuse pre-existing product paths; they were not re-automated end-to-end in ENR-05 beyond enrollment/finance/roster assertions. Pre-existing suite failures in performance sharing / music makeups / race reliability remain listed under regression and are **not** ENR blockers unless they prevent the agreed onboard→fee→class loop for a specific tenant (none newly attributed here).

## Actual runtime verification evidence

| Surface | Result | Mode |
| --- | --- | --- |
| Backend ENR-05 acceptance | 8/8 pass | Automated Docker Postgres; phone treated as verified via `openEnrollmentSession` (**mocked OTP ownership**, not live Firebase) |
| Backend ENR-04 focused | 14/14 pass | Automated; Firebase verify mocked |
| Admin enrollment API + page | 6/6 Vitest pass | Component/API unit with mocked HTTP |
| Admin invitation-first UX | Setup guide + Students list CTAs updated; guide tests pass | Automated + code review |
| Website `/enroll` modules | Present; `tsc` previously clean; Firebase gated | Static module check; **live browser OTP not run** |
| Native coach invite modal | Shipped in ENR-04 commit | Code present; **native app runtime not launched this pass** |
| Live Firebase OTP | **Not verified** | Needs website Firebase web config + Auth phone provider |
| Live/sandbox Razorpay | **Not verified** | Needs Razorpay keys + webhook; payment link remains best-effort post-enroll |

### Defects found and fixed in ENR-05

1. **Admin enrollment API import path** pointed at non-existent `core/api/http` — would break invite create/list at runtime. Fixed to `api/http`. Covered by new Vitest.
2. **Invitation-first workflow friction** — setup guide and students empty states still pushed manual create first. Reordered/reworded to invite-first; manual create kept.
3. **Test DB cleanup** now deletes `enrollment_invites` in `purgeAcademyById`.

## Regression results (official Docker test DB `:55432`)

| Metric | ENR-04 baseline | ENR-05 run |
| --- | --- | --- |
| Total | 1123 | **1131** |
| Passed | 1085 | **1093** |
| Failed | 33 | **33** |
| Skipped | 5 | 5 |

- ENR-05 suites **ok** in full run (skating, calisthenics, music, legacy, isolation).
- ENR-04 enrollment suites **ok**.
- Failure set unchanged in composition (billing rate-limit, dashboard, performance sharing, PAY-03, MUS-02B/C, Slice 1F, race reliability, schema patch assert). **No new attributable regressions.**

## Migration / deploy sequence (do not execute production)

1. Backup / snapshot DB.
2. Deploy backend with `knex migrate:latest` (includes `20261201200000_enr04_enrollment_invites`).
3. Deploy admin + website + mobile with matching API.
4. Set env: `PUBLIC_WEBSITE_URL`, Firebase Admin, website Firebase web keys, Razorpay.
5. Smoke: create invite → browser OTP → confirm → roster → payment link/manual pay.
6. **Rollback:** redeploy prior app artifacts; drop/ignore unused `enrollment_invites` only if empty and explicitly approved (table is additive). Full knex batch rollback is not relied on as a production rollback tool.

Disposable DB check: fresh database migrated successfully; `enrollment_invites` present with expected constraints. Forward migrate verified.

## Required production / staging configuration (no secrets)

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | backend | App DB |
| `JWT_SECRET` | backend | Enrollment session + auth JWTs |
| `FIREBASE_PROJECT_ID` / `FIREBASE_SERVICE_ACCOUNT` | backend | Verify phone OTP tokens |
| `PUBLIC_WEBSITE_URL` | backend | Invite link host → `/enroll?code=` |
| `NEXT_PUBLIC_API_URL` | website | Public enroll API |
| `NEXT_PUBLIC_FIREBASE_*` | website | Browser OTP |
| `RAZORPAY_KEY_ID` / `SECRET` / `WEBHOOK_SECRET` | backend | Payment links + reconciliation |
| `NEXT_PUBLIC_SITE_URL` | website | Canonical site / OG |

## Remaining technical debt

- Live staging soak for Firebase web OTP + Razorpay payment links.
- Optional email share templates for enrollment invites.
- Pre-existing 33 backend failures remain out of ENR scope unless they block a tenant’s commercial loop.
- Admin visual walkthrough on authenticated staging (not run locally this pass).

## Material business blockers

**None for development acceptance.** Staging/production blocked only on provider/env configuration and live soak — not on missing enrollment implementation.

## Programme stop

ENR-00–ENR-05 complete. No ENR-06. Not pushed. Not deployed.
