# UI/UX and Performance Improvements (Phase 1, Day 13)

The goal was to improve the existing interface, not to redesign it. The skeuomorphic style, the pages
and all approved requirements stay the same.

## 1. How the interface was reviewed

- Every page (landing, login, register, dashboard, profile, skill gap, roadmap, projects, 404) was opened
  with a demo student at four widths: **desktop 1440 px, laptop 1280 px, tablet 768 px and mobile 390 px**.
  That makes 36 screenshots before and 36 after.
- A script checked each page and size for horizontal scrolling, links and buttons smaller than
  32 px on touch screens, and navigation items that were cut off.
- The screenshots were then reviewed by eye for layout, labels, navigation and leftover text.

## 2. Problems found and what was changed

| # | Problem found | Where | Change |
|---|---|---|---|
| 1 | **Navigation broke on tablets:** at 768 px "Skill Gap" wrapped onto two lines and the Logout button was cut off | Navbar | The full navigation is now shown from 1024 px. Below that, a menu button opens all links in two columns with "Signed in as …". Links no longer wrap, and the current page is marked with `aria-current` |
| 2 | **Menu icon squashed** to 10 × 20 px | Navbar menu button | It came from clashing classes (`px-3.5` from the button size and `px-0` override). Added a square `size="icon"` to the shared `Button`, so the icon is 20 × 20 |
| 3 | **Unclear labels:** page badges showed internal module codes ("M4 · Career & Skill Gap", "M7 · Project Ideas"), and the skill-gap page said "...learning roadmap in M5" | Skill Gap, Roadmap, Projects | Plain labels ("Career & Skill Gap"); the M5 sentence became an **"Open my learning roadmap"** button |
| 4 | **Skill-gap report hard to reach on a phone:** a student with a goal had to scroll past all five role cards to see their report | Skill Gap | The report is shown first with "Career goal: … [Change goal]". The role list opens only when changing the goal; there the Save button stays visible at the bottom of the screen on phones, and a Cancel button returns to the report |
| 5 | **Dashboard showed stale guidance:** the banner always said "You are logged in. Complete the steps below…", and a finished checklist (5 of 5, all crossed out) took the main space | Dashboard | The banner text follows progress ("You are on week 1 of 5: Node.js. Keep going!"). When setup is finished, the checklist is replaced by an **Up next** card: the next roadmap task, progress bar, "Open roadmap" and "Find a practice project" |
| 6 | **Stat cards were not clickable** | Dashboard | Each card links to the page that explains it (readiness → Skill Gap, skills → Profile, progress → Roadmap) |
| 7 | **Project filters looked like plain text** and were only 28 px high | Projects | 40 px buttons that look clickable, with the number of ideas per level ("Intermediate 5") |
| 8 | **Small tap targets** on touch screens: tag "×" buttons 20 px; "Log in" / "Create a free account" text links 18 px; checklist "Start" and "Edit" buttons 32 px | Profile, login, register, dashboard | Tag × buttons 32 px (same look), text links 36 px tall, Start/Edit buttons 36 px |
| 9 | Spacing on small screens | Dashboard | Smaller banner padding and heading size on phones |

No page had horizontal scrolling at any of the four sizes, before or after.

## 3. Performance and code improvements

| Change | Why | Measured result |
|---|---|---|
| **Project filters work in the browser**: the list is loaded once (up to 20 ideas) and filtered on the page | Before, every filter click sent a new API request and showed "Updating…" | 5 filter clicks: **5 → 0** API requests; the filter changes instantly |
| **Skill Gap loads the role list only when needed** (when choosing a goal), and does not request the report twice after saving | Most visits only show the report | One request fewer on most visits; the browser test now makes **48** instead of 51 requests |
| **Removed the unused monospace font** (Geist Mono) | It was downloaded on every page but never used | Font files per page: **2 → 1** |
| **Parallel database queries**: dashboard (user + roadmap) and recommendations (user + projects) | The queries do not depend on each other | See the benchmark below |
| **`lean()` queries and only the needed fields** for career roles and project ideas | Plain objects are cheaper than Mongoose documents for read-only lists | Project response **4 748 → 4 124 bytes (−13 %)** |
| **Removed 2 unused backend packages** (`supertest`, `mongodb-memory-server`) | No test used them; `mongodb-memory-server` also downloads a whole MongoDB binary | Backend `node_modules`: **181 → 131** packages |
| **Removed unused code**: `components/layout/ComingSoon.js` | No page imported it since the roadmap was built | – |
| **Optimized screenshots**: README screenshots saved as JPEG | The textured background makes PNG files large | **3.5 MB → 0.48 MB** |

### API benchmark (fair comparison)

The old backend (code from the previous commit) and the new backend ran side by side as fresh processes.
Requests alternated between them: 6 rounds of 150 requests per endpoint, median of the rounds. The
MongoDB database is local, so each query only takes a few milliseconds.

| Endpoint | Run 1 | Run 2 |
|---|---|---|
| `GET /dashboard` (parallel queries) | −5 % | −19 % |
| `GET /recommendations/projects` (parallel + lean + fewer fields) | −14 % | −30 % |
| `GET /career/roles` (lean) | −14 % | −20 % |
| `GET /career/skill-gap` (**unchanged code**: shows the noise) | −3 % | +12 % |

The unchanged endpoint varies by up to ±12 % between runs, so only the direction of these numbers is
reliable: the changed endpoints were faster in both runs. A first measurement against a backend
that had been running for hours, with request logging switched off in only one of the two servers,
was not fair, so it was not used.

## 4. Code quality

- One shared `Button` now has an `icon` size instead of one-off class overrides.
- New comments explain *why* things are done (for example why filtering happens in the browser, and
  why the role list loads lazily).
- Error handling is unchanged and still covered by tests: Skill Gap now also handles a saved goal that
  no longer exists by opening the role list.
- All tests pass after the changes: 84 backend, 11 frontend unit, 41 live API checks, 17 browser
  workflow steps and 15 AI service tests. The browser test was updated where the page text changed, and
  it now also checks that the project filter sends **no** API request.

## 5. Screenshots

- Before/after comparisons and responsive views: [`screenshots/day13/`](screenshots/day13/)
- Current app screenshots used in the README: [`screenshots/app/`](screenshots/app/)
