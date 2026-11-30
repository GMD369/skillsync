# SkillSync – December 2026 Development Roadmap

**Goal for December:** complete the remaining modules, add the AI features (LLM), harden security, and
deploy a public version that is tested on every push.

## 1. Milestones

| Week | Dates | Milestone | Main work | Done when |
|---|---|---|---|---|
| 1 | 1–7 Dec | **M5 AI roadmap** | Choose an LLM provider (key only in `.env`). Prompt that returns the roadmap as JSON, validated with Pydantic. Free learning resources per task. Fall back to the current templates on error or after 15 s (NFR-01). Limit regenerations per day | A new roadmap has personalized tasks with resource links; if the LLM is down, the template roadmap still works; tests use a mocked LLM |
| 2 | 8–14 Dec | **M7 internships + M6 chart** | `internships` collection with 30+ seeded entries; matching reuses the project-ranking logic; Internships page. Progress chart (tasks completed per week, using `doneAt`) | Internship list ranked by skill overlap; chart on the dashboard; new API and unit tests |
| 3 | 15–21 Dec | **M8 AI interview preparation** | Role-based question generation; AI evaluation of typed answers (score, strengths, tips); `interviewattempts` collection; history page | A student can practise, get feedback and see earlier attempts; the 501 endpoints are replaced |
| 4 | 22–31 Dec | **Security, CI and deployment** | Security changes (section 4); Cloudinary for resumes; MongoDB Atlas; backend and AI service on Render, frontend on Vercel; GitHub Actions CI | The public URL works end to end; every push runs all tests; the README has deployment steps |

## 2. Remaining modules and advanced functionality

- **M5:** LLM-generated tasks and resources, with prompts and output stored for traceability.
- **M7:** internship recommendations with "why this matches you".
- **M8:** interview practice with scoring and progress over attempts.
- **M6:** progress chart, and readiness history over time.
- **M3:** optional LLM skill extraction for unusual resumes; OCR for scanned PDFs.
- Admin seed scripts for adding roles, projects and internships without code changes.

## 3. Required integrations

| Integration | Used for | Notes |
|---|---|---|
| LLM API (e.g. Claude or OpenAI) | Roadmap tasks, interview questions and feedback | Called only by the AI service; key in `ai-service/.env`; timeouts and fallbacks |
| MongoDB Atlas | Production database | Same Mongoose code; only `MONGO_URI` changes |
| Cloudinary | Resume file storage | Replaces local disk; `resumeStorage.js` is the only file to change |
| Render / Vercel | Hosting | Environment variables set in each dashboard, never in Git |
| GitHub Actions | Continuous integration | MongoDB service container for the backend tests |

## 4. Security enhancements

- Move the JWT from `localStorage` to an **HTTP-only, Secure, SameSite cookie**, with CSRF protection where needed.
- Add **security headers** (e.g. Helmet: CSP, HSTS, no-sniff) and restrict CORS to the deployed frontend URL.
- Use a **shared rate limiter** (e.g. Redis) for login and for the costly AI endpoints.
- Run `npm audit` / `pip-audit` and update dependencies; pin versions in production.
- Limit LLM prompt input size and validate every LLM response before saving it.
- Keep all secrets in environment variables; rotate the JWT secret for production.

## 5. Testing improvements

- **CI:** run the backend, frontend unit and AI tests on every push and pull request.
- **Coverage:** measure it with `node --test --experimental-test-coverage` and `pytest --cov`; aim for 80 % on services.
- **Mocked LLM tests:** success, malformed JSON and timeout cases for every AI endpoint.
- **End-to-end:** extend `npm run test:e2e` to internships, interview practice and the deployed URL.
- **Accessibility:** automated checks on every page, plus keyboard-only navigation.
- **Load:** a basic test of the main read endpoints before going live.

## 6. Deployment preparation checklist

- [ ] Production `.env` values for each service (set in the hosting dashboards)
- [ ] MongoDB Atlas cluster, database user with least privilege, IP access rules
- [ ] Seed roles, projects and internships in production
- [ ] Cloudinary account and upload folder
- [ ] `next build` passes (already verified on 30 Nov 2026)
- [ ] Health checks configured on Render (`/api/health`, `/health`)
- [ ] Custom error pages and logging checked in production
- [ ] Final smoke test with the browser workflow test against the live URL

## 7. Risks

| Risk | Plan |
|---|---|
| LLM cost or rate limits | Cache results per role and skill; daily regeneration limit; template fallback |
| LLM output in the wrong format | Strict JSON schema validation; retry once; then fall back |
| Free hosting cold starts | Health-check pings; loading messages already handle slow responses |
| Time | Weeks 1–3 deliver features; week 4 is reserved for hardening and deployment, with no new features |
