# SkillSync – Testing Report (Phase 1, Day 12)

**Date:** 28 Nov 2026 · **Tester:** Ghulam Mohiyu Ud Din  
**Build:** Next.js 16 frontend, Express 5 backend, MongoDB 7, FastAPI AI service, all running locally  
**Test cases:** [TEST_CASES.md](TEST_CASES.md) (50 cases, all passing after the fixes)

## 1. Summary

| Item | Result |
|---|---|
| Automated tests | **84** backend (API + unit + regression), **11** frontend unit, **15** AI service, **17** browser workflow steps, **41** live API checks: **all pass** |
| Documented test cases | **50** executed, **50** pass |
| Bugs found | **8** (1 crash, 1 memory leak, 6 validation / UI problems) |
| Bugs fixed and retested | **8 of 8** |
| Pending issues | 9 known limitations or planned features (section 6) |

## 2. Types of testing used

| Type | What it means | How SkillSync uses it |
|---|---|---|
| **Unit** | Test one function on its own | `backend/tests/unit.test.js` (skill gap, roadmap builder, project ranking, validators, path safety): 8 tests. `frontend/tests/validators.test.mjs` (form rules, formatting): 11 tests |
| **Functional** | Does each feature do what the requirement says? | API tests per module (`auth`, `profile`, `career`, `roadmap`, `dashboard`, `recommendations`): 71 tests; `npm run api:check`: 41 checks |
| **Integration** | Do the parts work together? | Backend ↔ MongoDB in every API test; backend ↔ AI service (resume, skill names); frontend ↔ backend in the browser test |
| **System** | The complete application as a user sees it | `npm run test:e2e`: 17 steps in Microsoft Edge, from registration to account deletion |
| **Manual / exploratory** | A person tries unusual inputs and paths | About 45 edge-case API probes (spaces, null, wrong types, NoSQL injection, 200 KB body, duplicate query parameters...) and browser probes (logged-out pages, unknown URL, phone width) |
| **Regression** | Make sure fixes did not break anything | `backend/tests/regression.test.js` (one test per bug), then every suite again |

## 3. How to run the tests

```bash
cd backend   && npm test              # 84 tests (uses separate test databases)
cd backend   && npm run api:check     # server running: 41 live checks
cd frontend  && npm run test:unit     # 11 tests, no server needed
cd frontend  && npm run test:e2e      # all three services running: 17 browser steps
cd ai-service && pytest               # 15 tests
```

## 4. Bugs found and fixed

All bugs were found today by exploratory testing or code review. Each one got a failing test first,
then the fix, then a retest.

| ID | Severity | Bug | Cause | Fix | Retest |
|---|---|---|---|---|---|
| BUG-01 | **High** | If a career role was deleted, `GET /career/roadmap`, `PATCH .../tasks/:id` and `GET /dashboard` crashed with **500** (`Cannot read properties of null (reading '_id')`) | `populate("role")` returns `null` for a deleted role, and the code read `roadmap.role._id` | Handle a missing role: the roadmap is shown as outdated with `role: null`; the page shows "A career role that no longer exists" | regression test: 200, outdated |
| BUG-05 | **Medium** | The login rate limiter's memory grew forever | A failed-login record was only removed when the same e-mail/IP tried again | Expired records are swept when 1 000 are stored; `sweepExpiredFailures()` added | regression test: 50 → 0 records |
| BUG-06 | Medium | Unknown URLs showed Next.js's default **black** 404 screen with no way back | No `not-found.js` in the app | New SkillSync 404 page with Home and Dashboard buttons | e2e step 14 |
| BUG-08 | Low | On the "Can't connect" screen the navbar offered **Log in / Get started** although the student was still logged in | The navbar only checked `user`, which is empty while the login cannot be verified | Hide those buttons while the connection error is shown | e2e step 13 |
| BUG-02 | Low | Names kept repeated inner spaces ("Ali    Khan") | Only `trim()` was used | Collapse whitespace in names and text fields | regression test |
| BUG-03 | Low | A body over 100 KB returned Express's raw text "request entity too large" | The error handler did not know `entity.too.large` | Friendly 413 message | regression test |
| BUG-04 | Low | `university: null` was rejected with "must be at most 100 characters" | null and wrong types got the length message | null clears the field; a wrong type says "must be text" | regression test |
| BUG-07 | Low | The register form did not check the 60-character name limit (only the server did) | Frontend and backend rules differed | Same limit in `lib/validators.js` | frontend unit test |

Problems in my own new tests (not app bugs) were fixed in the tests:
- A unit test used `"é1".repeat(24) + "a"`, which I wrongly believed was 49 bytes; it is 73, so the app was right to reject it.
- An early version of a probe script left one test account behind. I removed it, and a database check confirmed that no test accounts are left.

## 5. Regression testing after the fixes

| Suite | Before fixes | After fixes |
|---|---|---|
| `regression.test.js` (5 tests) | 0 pass, 5 fail | 5 pass |
| Backend `npm test` | 71 pass (old suites) | **84 pass** (71 + 5 regression + 8 unit) |
| Frontend unit tests | – (new) | **11 pass** |
| `npm run api:check` | 41 pass | **41 pass** |
| Browser workflow `npm run test:e2e` | 16 pass | **17 pass** (new 404 step) |
| AI service `pytest` | 15 pass | **15 pass** |
| ESLint (frontend) | clean | clean |

## 6. Pending issues (known, not fixed today)

| # | Issue | Impact | Plan |
|---|---|---|---|
| 1 | Roadmap tasks come from templates, not the AI service | Tasks are generic | AI roadmap generation (M5, next) |
| 2 | Internship recommendations and interview practice return 501 | Features not built yet | M7 internships, M8 |
| 3 | Login token is stored in `localStorage` | Readable by injected scripts (XSS) | HTTP-only cookie before deployment |
| 4 | Login rate limiter is in memory | Resets on restart; not shared between servers | Shared store (e.g. Redis) if more servers are used |
| 5 | Resumes are stored on the server's disk | Lost on hosts without persistent storage | Cloud storage (Cloudinary) for deployment |
| 6 | Scanned (image-only) resumes cannot be read | No skills detected | OCR in the AI service |
| 7 | The browser test needs all three services running and is not run automatically | Must be started by hand | CI pipeline (GitHub Actions) in the deployment phase |
| 8 | A password like "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1a" (mostly spaces) is accepted | Allowed by the current rule (8+ characters, a letter and a number) | Decide on a stronger password policy |
| 9 | AI service tests show 2 warnings (Starlette `httpx` deprecation, pytest cache folder) | None today | Update the test client when upgrading FastAPI |

In development mode React runs effects twice, so most data requests appear twice in the browser.
This is expected and does not happen in a production build.
