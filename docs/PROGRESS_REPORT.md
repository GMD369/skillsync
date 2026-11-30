# SkillSync – Progress Report (end of November 2026)

**Intern:** Ghulam Mohiyu Ud Din · **Program:** UNAI TECH Virtual Internship 2026, Phase 1 (Days 1–14)  
**Repository:** https://github.com/GMD369/skillsync  
**Current status:** **Working MVP**. The core student journey works end to end; about 60 % of the planned scope is done.

## 1. Review against the original requirements

| Check | Result | Evidence |
|---|---|---|
| Development environment works | ✅ | Fresh clone: `npm ci` for backend and frontend, 84 + 11 tests pass, `next build` compiles all 9 pages |
| Project structure organized | ✅ | `frontend/`, `backend/`, `ai-service/`, `docs/`; routes → controllers → services → models |
| GitHub repository updated | ✅ | 13 meaningful commits, one per working day, all pushed |
| Required modules identified | ✅ | M1–M8 in [REQUIREMENTS.md](REQUIREMENTS.md) (functional requirements FR-01 to FR-15) |
| Implemented features work | ✅ | 17-step browser test of the full workflow passes |
| Database connected | ✅ | MongoDB 7, 4 collections, indexes, validation ([DATABASE.md](DATABASE.md)) |
| APIs function | ✅ | 21 endpoints, 41 of 41 live API checks pass ([API.md](API.md)) |
| Basic testing completed | ✅ | 50 test cases, 84 backend + 11 frontend + 15 AI tests ([testing/TEST_REPORT.md](testing/TEST_REPORT.md)) |
| Responsive and usable | ✅ | Checked at 1440, 1280, 768 and 390 px ([UI_UX_PERFORMANCE.md](UI_UX_PERFORMANCE.md)) |
| No confidential data in GitHub | ✅ | Only `.env.example` files with placeholders; `git log` contains no `.env` file and no personal e-mail |

## 2. Features completed

| Module | Feature |
|---|---|
| M1 Authentication | Register, login, logout; bcrypt password hashing; JWT (7 days); 5-failed-login limit; validation in the browser and on the server; protected pages; automatic logout on an expired token; login kept when the server is briefly down |
| M2 Profile & Resume | Education details, interests and skills; PDF resume upload (2 MB), download and delete; account deletion with all related data |
| M3 Resume Analyzer (rule-based AI) | Text extraction from PDFs; detection of about 90 skills with aliases; skill-name normalization ("nodejs" → "Node.js") |
| M4 Career & Skill Gap | 5 career roles; goal selection; done / in progress / missing status per skill; match percentage |
| M5 Learning Roadmap (data layer) | One week per missing skill; tick tasks; progress; regenerate and delete; outdated warning after a goal change |
| M6 Progress Dashboard | One summary API: readiness, roadmap progress, current week, **next task**, checklist |
| M7 Project recommendations | 21 portfolio ideas ranked by missing skills; level filters |
| Quality | Error and empty states with Try again; duplicate-submission lock; responsive skeuomorphic UI; custom 404 page; request logging; health check including the AI service |
| Documentation | README, requirements, architecture and database diagrams, API reference with a Postman collection, integration guide, module docs, testing report, UI/UX report |

## 3. Features partially completed

| Feature | Done | Missing |
|---|---|---|
| M5 Learning Roadmap | Database, API, page, progress tracking | **AI-generated** personalized tasks with free resources (`/roadmap/generate` returns 501); tasks currently come from templates |
| M6 Progress Dashboard | Summary API and cards | Progress chart over time (Chart.js) |
| M7 Recommendations | Project ideas | Internship recommendations (`/recommendations/internships` returns 501) |
| M3 Resume Analyzer | Rule-based detection | LLM-based detection; OCR for scanned resumes |

## 4. Features pending

- **M8 AI Interview Preparation:** role-based questions, AI evaluation of answers with a score and tips, attempt history.
- **Deployment:** Vercel, Render and MongoDB Atlas; Cloudinary for resumes.
- **Security hardening:** HTTP-only cookie session, security headers, a shared rate limiter.
- **CI pipeline:** GitHub Actions running all tests on every push.

## 5. Bugs identified and resolved

| ID | Bug | Fix |
|---|---|---|
| Day 7 | Typed skills ("Nextjs") did not match role skills ("Next.js") | AI service normalizes skill names; existing data migrated |
| Day 9 | Unused fields from the first schema were left in user documents | One-time migration script |
| Day 11 | A short network problem on page load logged the student out | Only a 401 removes the login; "Can't connect" screen with Try again |
| Day 11 | Two quick roadmap task clicks could show stale progress | One update at a time (submit lock) |
| BUG-01 | **500 crash** on roadmap and dashboard after a career role was deleted | Missing role handled; roadmap marked outdated |
| BUG-02 | Names kept repeated spaces | Whitespace collapsed |
| BUG-03 | Raw "request entity too large" message | Clear 413 message |
| BUG-04 | Misleading message for `null` values | null clears the field |
| BUG-05 | **Memory leak** in the login rate limiter | Expired records removed |
| BUG-06 | Default black 404 page with no way back | SkillSync 404 page |
| BUG-07 | Name length not checked in the register form | Same 60-character limit as the backend |
| BUG-08 | "Log in" button shown while the student was still logged in | Hidden during connection errors |
| Day 13 | Tablet navbar wrapped and cut off Logout; squashed menu icon | Menu below 1024 px; square icon button size |

## 6. Technical challenges

1. **Matching skills reliably:** the same skill is written in many ways. A normalization step in the AI service and case-insensitive comparison solved it.
2. **Keeping the AI service optional:** the app keeps working when the AI service is down (skills saved as typed, resume stored, health shows "not reachable").
3. **Testing without real data:** every test file uses its own temporary database; all test accounts are deleted automatically.
4. **Browser testing without extra packages:** installing Playwright was not possible, so a small Chrome DevTools Protocol driver controls the installed Edge.
5. **Honest performance numbers:** an unfair first benchmark was repeated as an alternating A/B test, with an unchanged endpoint as the control.
6. **Next.js 16 differences:** pages keep their state when you return to them, and a lint rule forbids calling setState directly inside an effect; the code and the tests were adapted.

## 7. Next development priorities

See **[ROADMAP_DECEMBER.md](ROADMAP_DECEMBER.md)**. In order:
1. AI roadmap generation.
2. Internships and the progress chart.
3. AI interview preparation.
4. Security, CI and deployment.
