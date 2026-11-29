// Unit tests for pure backend functions (no server, no database).
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareSkills, buildRoadmapWeeks } from "../src/services/skillGap.js";
import { rankProjects } from "../src/services/recommendations.js";
import { validateRegister, validateLogin, validateProfile, cleanList } from "../src/utils/validators.js";
import { resumePath } from "../src/services/resumeStorage.js";

const role = {
  requiredSkills: [
    { name: "HTML", level: "basic" },
    { name: "JavaScript", level: "intermediate" },
    { name: "React", level: "advanced" },
    { name: "Git", level: "basic" },
  ],
};
// A roadmap where one React task is done
const roadmap = { weeks: [{ skill: "React", tasks: [{ done: true }, { done: false }] }, { skill: "Git", tasks: [{ done: false }] }] };

test("compareSkills: done / in progress / missing and match percentage", () => {
  const { skills, summary } = compareSkills([" html ", "JAVASCRIPT"], role, roadmap);
  assert.deepEqual(skills.map((s) => s.status), ["done", "done", "in_progress", "missing"]);
  assert.deepEqual(summary, { total: 4, done: 2, inProgress: 1, missing: 1, matchPercentage: 50 });
});

test("compareSkills: a role without requirements gives 0% instead of dividing by zero", () => {
  assert.equal(compareSkills(["HTML"], { requiredSkills: [] }).summary.matchPercentage, 0);
});

test("buildRoadmapWeeks: one week per non-done skill, more tasks for higher levels", () => {
  const { skills } = compareSkills(["HTML"], role);
  const weeks = buildRoadmapWeeks(skills);
  assert.deepEqual(weeks.map((w) => [w.week, w.skill, w.tasks.length]), [[1, "JavaScript", 3], [2, "React", 4], [3, "Git", 2]]);
  assert.equal(weeks[0].tasks[0].title, "Learn the core concepts of JavaScript");
  assert.deepEqual(buildRoadmapWeeks([]), []);
});

const project = (title, level, skills) => ({ level, skills, toJSON: () => ({ title, level, skills }) });

test("rankProjects: missing skills count most; projects without a missing skill are left out", () => {
  const gap = [{ name: "React", status: "missing" }, { name: "Testing", status: "missing" }, { name: "HTML", status: "done" }];
  const ranked = rankProjects([
    project("Static site", "beginner", ["HTML", "CSS"]),
    project("React app", "intermediate", ["React", "HTML"]),
    project("Tested React app", "advanced", ["React", "Testing", "Docker"]),
  ], ["HTML"], gap);
  assert.deepEqual(ranked.map((r) => r.project.title), ["Tested React app", "React app"]);
  assert.equal(ranked[0].match.score, 3 * 2 + 0 - 1);
  assert.equal(ranked[1].match.readyPercentage, 50);
});

test("rankProjects: equal scores are ordered by level, then title", () => {
  const gap = [{ name: "SQL", status: "missing" }];
  const ranked = rankProjects([project("B", "advanced", ["SQL"]), project("C", "beginner", ["SQL"]), project("A", "beginner", ["SQL"])], [], gap);
  assert.deepEqual(ranked.map((r) => r.project.title), ["A", "C", "B"]);
});

test("validators: register, login and profile rules", () => {
  assert.deepEqual(validateRegister({ name: "Ali", email: "ali@example.com", password: "secret123" }), {});
  assert.deepEqual(Object.keys(validateRegister({})).sort(), ["email", "name", "password"]);
  assert.ok(validateRegister({ name: "Ali", email: "ali@example.com", password: "a1".repeat(37) }).password); // 74 bytes
  assert.ok(validateLogin({ email: { $ne: null }, password: "x" }).email); // objects are rejected (NoSQL injection)
  assert.deepEqual(validateProfile({ graduationYear: "" }), {});
  assert.ok(validateProfile({ graduationYear: 1979 }).graduationYear);
  assert.ok(validateProfile({ skills: "React" }).skills);
});

test("cleanList: trims, collapses spaces and removes case-insensitive duplicates", () => {
  assert.deepEqual(cleanList(["  react ", "React", "", "   ", "web   dev", "REACT"]), ["react", "web dev"]);
});

test("resumePath: a file name cannot escape the upload folder (path traversal)", () => {
  const p = resumePath("../../etc/passwd");
  assert.ok(p.endsWith("passwd"));
  assert.ok(!p.includes(".."));
});
