// Regression tests for the bugs found during Day 12 testing (see docs/testing/TEST_REPORT.md).
// Each test reproduces one bug; it failed before the fix and must keep passing afterwards.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { setupTestApp } from "./helpers.js";
import * as limiter from "../src/middleware/rateLimit.middleware.js";

let ctx;
let token;
let role;

before(async () => {
  ctx = await setupTestApp("regression");
});
after(async () => ctx.teardown());
beforeEach(async () => {
  await Promise.all([ctx.User.deleteMany({}), ctx.CareerRole.deleteMany({}), ctx.Roadmap.deleteMany({})]);
  limiter.resetLoginLimiter();
  role = await ctx.CareerRole.create({
    title: "Backend Developer",
    requiredSkills: [{ name: "Node.js", level: "intermediate" }, { name: "SQL", level: "basic" }],
  });
  const res = await ctx.call("POST", "/auth/register", {
    body: { name: "Regression Student", email: "reg@example.com", password: "secret123" },
  });
  token = res.body.token;
});

// BUG-01: a roadmap whose career role was deleted crashed the roadmap and dashboard endpoints (500).
test("BUG-01: roadmap and dashboard still work after the roadmap's career role is deleted", async () => {
  await ctx.call("PUT", "/career/target-role", { token, body: { roleId: role.id } });
  const created = await ctx.call("POST", "/career/roadmap", { token });
  assert.equal(created.status, 201);
  await ctx.CareerRole.deleteOne({ _id: role._id });

  const roadmap = await ctx.call("GET", "/career/roadmap", { token });
  assert.equal(roadmap.status, 200);
  assert.equal(roadmap.body.outdated, true);
  assert.equal(roadmap.body.roadmap.role, null);

  const taskId = created.body.roadmap.weeks[0].tasks[0]._id;
  const patched = await ctx.call("PATCH", `/career/roadmap/tasks/${taskId}`, { token, body: { done: true } });
  assert.equal(patched.status, 200);

  const dashboard = await ctx.call("GET", "/dashboard", { token });
  assert.equal(dashboard.status, 200);
  assert.equal(dashboard.body.roadmap.outdated, true);
  assert.equal(dashboard.body.roadmap.role, null);
  assert.equal(dashboard.body.careerReadiness.targetRole, null); // the goal no longer exists

  const gap = await ctx.call("GET", "/career/skill-gap", { token });
  assert.equal(gap.status, 400); // asked to choose a role again, not a crash
});

// BUG-02: names kept repeated inner spaces ("Ali    Khan").
test("BUG-02: repeated spaces inside a name are collapsed on register and profile update", async () => {
  const res = await ctx.call("POST", "/auth/register", {
    body: { name: "  Ali    Khan  ", email: "ali@example.com", password: "secret123" },
  });
  assert.equal(res.body.user.name, "Ali Khan");
  const upd = await ctx.call("PUT", "/profile", { token: res.body.token, body: { name: "Sara   Ahmed", university: "  FAST   NUCES " } });
  assert.equal(upd.body.user.name, "Sara Ahmed");
  assert.equal(upd.body.user.university, "FAST NUCES");
});

// BUG-03: a request body over 100 KB returned Express's raw text "request entity too large".
test("BUG-03: a too-large request body gets a clear 413 message", async () => {
  const res = await ctx.call("PUT", "/profile", { token, body: { degree: "x".repeat(200_000) } });
  assert.equal(res.status, 413);
  assert.equal(res.body.message, "The request is too large. The maximum size is 100 KB.");
});

// BUG-04: sending null for a text field returned the wrong message ("must be at most 100 characters").
test("BUG-04: null clears an optional text field instead of a misleading error", async () => {
  await ctx.call("PUT", "/profile", { token, body: { university: "UET", degree: "BSCS" } });
  const res = await ctx.call("PUT", "/profile", { token, body: { university: null } });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.university, "");
  assert.equal(res.body.user.degree, "BSCS");

  const bad = await ctx.call("PUT", "/profile", { token, body: { degree: 123 } });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.errors.degree, "Degree must be text");
});

// BUG-05: failed-login records were only removed when the same e-mail tried again,
// so the in-memory map grew with every new e-mail/IP (memory leak).
test("BUG-05: expired failed-login records are removed from memory", () => {
  assert.equal(typeof limiter.sweepExpiredFailures, "function", "no way to remove expired records");
  for (let i = 0; i < 50; i++) limiter.recordFailedLogin({ ip: "1.2.3.4", body: { email: `user${i}@example.com` } });
  assert.equal(limiter.failedLoginCount(), 50);
  limiter.sweepExpiredFailures(Date.now() + limiter.LOGIN_WINDOW_MS + 1);
  assert.equal(limiter.failedLoginCount(), 0);
});
