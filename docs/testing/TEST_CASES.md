# SkillSync – Test Cases

Executed on **28 Nov 2026** (Phase 1, Day 12) against the local application (Next.js 16, Express 5, MongoDB 7, FastAPI).
**Evidence** says which test or tool produced the actual result; automated tests can be re-run at any time
(see [TEST_REPORT.md](TEST_REPORT.md)). "Fixed, BUG-xx" marks cases that failed before today's fixes.

| ID | Module | Scenario | Input | Expected result | Actual result | Status | Type | Evidence |
|---|---|---|---|---|---|---|---|---|
| TC-01 | Auth | Register with valid data | name, new e-mail, 'secret123' x2 | 201, JWT returned, dashboard opens | 201; dashboard shows 'Welcome' and '1 of 5 done' | Pass | System | e2e step 2, api:check |
| TC-02 | Auth | Register with an empty form | all fields empty | Errors under each field, no request sent | 4 field errors, 0 requests | Pass | Functional | e2e step 1, FE unit |
| TC-03 | Auth | Register: name longer than 60 characters | 61 x 'x' | 'Name must be at most 60 characters' (no request) | Message shown in the browser (fixed, BUG-07) | Pass | Unit | FE unit |
| TC-04 | Auth | Register: invalid e-mail formats | 'ali', 'ali@', 'a li@x.com' | 'Please enter a valid email address' | Rejected in browser and API | Pass | Unit | FE unit, auth.test |
| TC-05 | Auth | Register: weak or too-long password | 'abc123', 'abcdefgh', 73-byte password | Specific password message | Correct message for each case | Pass | Unit | FE unit, unit.test |
| TC-06 | Auth | Register with an existing e-mail (other case) | same e-mail in capitals | 409 'An account with this email already exists' | 409, message shown on the form | Pass | Functional | e2e step 15, auth.test |
| TC-07 | Auth | Double-click 'Create account' | two clicks | Exactly one POST /auth/register | 1 request | Pass | Functional | e2e step 2 |
| TC-08 | Auth | Login with correct credentials | e-mail with spaces/capitals + password | 200, dashboard | 200; e-mail trimmed and lower-cased | Pass | Functional | e2e step 16, probe |
| TC-09 | Auth | Login with wrong password | 'wrong-pass-1' | 401 'Incorrect email or password' | 401, message shown | Pass | Functional | e2e step 15 |
| TC-10 | Auth | 5 failed logins in 15 minutes | wrong password x6 | 6th attempt: 429 | 429 | Pass | Functional | auth.test |
| TC-11 | Auth | NoSQL injection in login | email: { $ne: null } | 400, no login | 400 | Pass | Functional | probe, unit.test |
| TC-12 | Auth | Protected API without / with a bad token | no header, 'Bearer x' | 401 | 401 'Login required' / 'Invalid or expired token' | Pass | Functional | api:check |
| TC-13 | Auth | Expired-login memory clean-up | 50 failed e-mails, then window passes | Records removed | 0 records left (fixed, BUG-05) | Pass | Unit | regression.test |
| TC-14 | Profile | Save education details | Demo University, BSCS, 2027 | 'Profile saved.', stored in MongoDB | Stored; profileComplete = true | Pass | Integration | e2e step 3 |
| TC-15 | Profile | Invalid graduation year | 1900 / 2027.5 | 400 with field error | 400 | Pass | Functional | api:check, probe |
| TC-16 | Profile | Empty graduation year clears it | '' | Year saved as empty (null) | null | Pass | Functional | probe |
| TC-17 | Profile | Skills: duplicates, blanks, spelling | ' react ', 'React', '', 'nodejs' | ['React', 'Node.js'] | ['React', 'Node.js']; e2e: ['HTML','CSS','Node.js'] | Pass | Integration | e2e step 4, probe |
| TC-18 | Profile | More than 50 skills / skills not a list | 51 items / 'React' | 400 | 400 | Pass | Functional | probe, profile.test |
| TC-19 | Profile | Fields that must not be changed | email, role, password in PUT | Ignored | E-mail unchanged, no role field | Pass | Functional | probe |
| TC-20 | Profile | Repeated spaces in name / university | 'Sara   Ahmed' | 'Sara Ahmed' | 'Sara Ahmed' (fixed, BUG-02) | Pass | Functional | regression.test |
| TC-21 | Profile | null for university | university: null | Field cleared | 200, '' (fixed, BUG-04) | Pass | Functional | regression.test |
| TC-22 | Profile | Request body over 100 KB | 200 000-char degree | 413 with a clear message | 413 'The request is too large...' (fixed, BUG-03) | Pass | Functional | regression.test |
| TC-23 | Resume | Upload a non-PDF file | notes.txt | Rejected in the browser, no request | 'Only PDF files are allowed', 0 requests | Pass | Functional | e2e step 5 |
| TC-24 | Resume | Upload a PDF; AI detects skills | 1-page PDF with skills | 201, skills suggested and added | 6 skills detected; React, MongoDB added | Pass | Integration | e2e step 6 |
| TC-25 | Resume | Fake PDF / file over 2 MB | .pdf with text / 3 MB | 400 / 413 | 400 / 413 | Pass | Functional | profile.test |
| TC-26 | Resume | Download, then delete the resume | - | PDF downloaded, then removed | 200 application/pdf, 200 | Pass | Functional | api:check |
| TC-27 | Skill gap | Choose a career goal and see the report | Full-Stack Developer | Report; page % = API % | Same percentage on page and API | Pass | Integration | e2e step 7 |
| TC-28 | Skill gap | Invalid / unknown role id | '123' / unknown ObjectId | 400 / 404 | 400 / 404 | Pass | Functional | api:check |
| TC-29 | Skill gap | Skill gap before choosing a role | - | 400 'Choose a career role...' | 400 | Pass | Functional | api:check |
| TC-30 | Skill gap | Skills typed in lower case | all role skills in lower case | 100% match | 100% | Pass | Functional | probe |
| TC-31 | Roadmap | Create a roadmap | goal with missing skills | 201, one week per missing skill | 201, 2 weeks / 5 tasks | Pass | Integration | e2e step 8 |
| TC-32 | Roadmap | Tick a task | first task | Progress saved and shown | doneTasks = 1, 20% | Pass | Integration | e2e step 8 |
| TC-33 | Roadmap | Invalid task update | done: 'yes' / unknown task id | 400 / 404 | 400 / 404 | Pass | Functional | api:check |
| TC-34 | Roadmap | Roadmap when no skill is missing | all skills present | 400 'No roadmap is needed' | 400 | Pass | Functional | probe |
| TC-35 | Roadmap | Career role deleted after roadmap creation | delete the role | Roadmap still loads, marked outdated | 200, outdated (fixed, BUG-01: was 500) | Pass | Integration | regression.test |
| TC-36 | Roadmap | Another student's task | other student's task id | 404 | 404 | Pass | Functional | roadmap.test |
| TC-37 | Dashboard | Dashboard matches the API | after the journey | Same readiness and current week | Same values, '5 of 5 done' | Pass | System | e2e step 9 |
| TC-38 | Projects | Recommendations and level filter | click 'Beginner' | API called again, list updated | 2+ requests, filter active | Pass | Integration | e2e step 10 |
| TC-39 | Projects | Invalid query parameters | limit=0, 50, abc; level=expert | 400 with allowed values | 400 | Pass | Functional | api:check, probe |
| TC-40 | Projects | Unknown / invalid project id | valid unknown id / 'not-an-id' | 404 | 404 | Pass | Functional | api:check |
| TC-41 | Errors | Server unreachable while using the app | dashboard request fails | Clear message + Try again recovers | Message shown, Try again worked | Pass | System | e2e step 11 |
| TC-42 | Errors | Server returns 500 | projects request -> 500 | 'The server had a problem...' + Try again | Shown, recovered | Pass | System | e2e step 12 |
| TC-43 | Errors | Backend down when the app opens | /auth/me fails | Login kept, 'Can't connect' screen, no 'Log in' button | Token kept; no Log in button (fixed, BUG-08) | Pass | System | e2e step 13 |
| TC-44 | Errors | Invalid JSON / JSON null body | '{not json' / 'null' | 400 'Request body must be valid JSON' | 400 | Pass | Functional | api:check, probe |
| TC-45 | Navigation | Protected pages while logged out | /dashboard, /profile, /skill-gap, /projects | Redirect to /login | Redirected (120-360 ms) | Pass | Manual | browser probe |
| TC-46 | Navigation | Unknown URL | /this-page-does-not-exist | SkillSync 404 page with links back | 'Page not found' + Go to dashboard (fixed, BUG-06) | Pass | System | e2e step 14 |
| TC-47 | Navigation | Login page on a phone | 390 px wide | No horizontal scrolling | No overflow | Pass | Manual | browser probe |
| TC-48 | Account | Delete account with the wrong / right password | wrong, then correct password | 400, then 200 and all data removed | 400, 200; old login returns 401 | Pass | System | e2e step 17, api:check |
| TC-49 | Regression | All existing backend tests after the fixes | npm test | All pass | 84 of 84 pass | Pass | Regression | npm test |
| TC-50 | Regression | Complete workflow after the fixes | npm run test:e2e | All steps pass | 17 of 17 pass | Pass | Regression | e2e |

**Total: 50 test cases, 50 passed, 0 failed.**
