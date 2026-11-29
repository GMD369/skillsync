// Unit tests for the frontend's pure helper functions (no browser or server needed).
// Run: npm run test:unit
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateRegisterForm, validateLoginForm, validateProfileForm, validateResumeFile, MAX_RESUME_BYTES,
} from "../src/lib/validators.js";
import { initials, formatBytes } from "../src/lib/format.js";

const validRegister = { name: "Ali Khan", email: "ali@example.com", password: "secret123", confirmPassword: "secret123" };
const year = new Date().getFullYear();

test("register: a valid form has no errors", () => {
  assert.deepEqual(validateRegisterForm(validRegister), {});
});

test("register: empty form reports every field", () => {
  const errors = validateRegisterForm({ name: "", email: "", password: "", confirmPassword: "x" });
  assert.deepEqual(Object.keys(errors).sort(), ["confirmPassword", "email", "name", "password"]);
});

test("register: name must be 2-60 characters after trimming (BUG-07)", () => {
  assert.equal(validateRegisterForm({ ...validRegister, name: "  A  " }).name, "Name must be at least 2 characters");
  assert.equal(validateRegisterForm({ ...validRegister, name: "x".repeat(61) }).name, "Name must be at most 60 characters");
  assert.equal(validateRegisterForm({ ...validRegister, name: "x".repeat(60) }).name, undefined);
});

test("register: e-mail format", () => {
  for (const email of ["ali", "ali@", "ali@example", "a li@example.com", "@example.com"]) {
    assert.ok(validateRegisterForm({ ...validRegister, email }).email, email);
  }
  assert.equal(validateRegisterForm({ ...validRegister, email: "  ali@uni.edu.pk  " }).email, undefined);
});

test("register: password rules (length, letter + number, 72-byte bcrypt limit)", () => {
  const pw = (password) => validateRegisterForm({ ...validRegister, password, confirmPassword: password }).password;
  assert.equal(pw("abc123"), "Password must be at least 8 characters");
  assert.equal(pw("abcdefgh"), "Password must contain at least one letter and one number");
  assert.equal(pw("12345678"), "Password must contain at least one letter and one number");
  assert.equal(pw("a1".repeat(36)), undefined); // exactly 72 bytes
  assert.equal(pw("a1".repeat(36) + "x"), "Password must be at most 72 characters");
  assert.equal(pw("é1".repeat(20) + "a"), undefined); // 41 characters, 61 bytes
  assert.equal(pw("é".repeat(36) + "1"), "Password must be at most 72 characters"); // 37 characters but 73 bytes
});

test("register: passwords must match", () => {
  assert.equal(validateRegisterForm({ ...validRegister, confirmPassword: "secret124" }).confirmPassword, "Passwords do not match");
});

test("login: e-mail and password required", () => {
  assert.deepEqual(Object.keys(validateLoginForm({ email: "", password: "" })).sort(), ["email", "password"]);
  assert.deepEqual(validateLoginForm({ email: "ali@example.com", password: "x" }), {});
});

test("profile: graduation year range and empty value", () => {
  const form = { name: "Ali Khan", university: "", degree: "", graduationYear: "" };
  assert.deepEqual(validateProfileForm(form), {});
  assert.ok(validateProfileForm({ ...form, graduationYear: "1979" }).graduationYear);
  assert.ok(validateProfileForm({ ...form, graduationYear: String(year + 9) }).graduationYear);
  assert.ok(validateProfileForm({ ...form, graduationYear: "2027.5" }).graduationYear);
  assert.equal(validateProfileForm({ ...form, graduationYear: String(year + 8) }).graduationYear, undefined);
});

test("profile: text length limits", () => {
  const form = { name: "Ali Khan", university: "u".repeat(101), degree: "d".repeat(101), graduationYear: "" };
  const errors = validateProfileForm(form);
  assert.ok(errors.university && errors.degree);
});

test("resume file: PDF only, max 2 MB", () => {
  assert.equal(validateResumeFile(null), "Please choose a PDF file");
  assert.equal(validateResumeFile({ name: "cv.docx", type: "application/msword", size: 100 }), "Only PDF files are allowed");
  assert.equal(validateResumeFile({ name: "cv.PDF", type: "", size: 100 }), null);
  assert.equal(validateResumeFile({ name: "cv.pdf", type: "application/pdf", size: MAX_RESUME_BYTES + 1 }),
    "The file is too large. Maximum size is 2 MB.");
});

test("format helpers", () => {
  assert.equal(initials("Ghulam Mohiyu Ud Din"), "GM");
  assert.equal(initials("  ali   khan "), "AK");
  assert.equal(initials(""), "");
  assert.equal(formatBytes(500), "500 B");
  assert.equal(formatBytes(153600), "150 KB");
  assert.equal(formatBytes(2 * 1024 * 1024), "2.0 MB");
});
