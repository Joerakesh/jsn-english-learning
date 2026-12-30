import assert from "node:assert/strict";
import { test } from "node:test";
import { canAccessTest, courseForTest, testAccessFilter } from "../lib/server/test-access.ts";

const legacyPaid = { role: "user", access: { tests: true }, courseAccess: [] };
const newStudent = { role: "user", access: { tests: false }, courseAccess: [] };
const ug = { examType: "UG TRB", courseCode: "UG_TRB", isActive: true, isPremium: true };
const pg = { examType: "PG TRB", courseCode: null, isActive: true, isPremium: true };
const net = { examType: "NET", isActive: true, isPremium: true };
const free = { ...ug, isPremium: false };

test("legacy global test grant is honoured without explicit course grants", () => {
  for (const exam of [ug, pg, net]) {
    assert.equal(canAccessTest(legacyPaid, exam, "legacy"), true);
    assert.equal(canAccessTest(legacyPaid, exam, "web"), false);
  }
  assert.deepEqual(testAccessFilter(legacyPaid, "legacy"), { isActive: true });
});
test("unentitled legacy account receives free tests only", () => {
  assert.equal(canAccessTest(newStudent, ug, "legacy"), false);
  assert.equal(canAccessTest(newStudent, free, "legacy"), true);
  assert.equal(canAccessTest(newStudent, free, "web"), false);
  assert.deepEqual(testAccessFilter(newStudent, "legacy"), { isActive: true, isPremium: false });
});
test("active course grants work in both namespaces without the old global flag", () => {
  const student = { ...newStudent, courseAccess: [{ course: "PG_TRB", status: "active" }] };
  for (const version of ["legacy", "web"]) {
    assert.equal(canAccessTest(student, pg, version), true);
    assert.equal(canAccessTest(student, ug, version), false);
    assert.deepEqual(testAccessFilter(student, version), {
      isActive: true, $or: [{ courseCode: { $in: ["PG_TRB"] } }, { courseCode: null, examType: { $in: ["PG TRB"] } }],
    });
  }
});
test("an explicit revoked course cannot be bypassed via legacy feature grant", () => {
  const student = { ...legacyPaid, courseAccess: [{ course: "UG_TRB", status: "revoked" }] };
  for (const version of ["legacy", "web"]) {
    assert.equal(canAccessTest(student, ug, version), false);
    assert.equal(canAccessTest(student, pg, version), false);
    assert.deepEqual(testAccessFilter(student, version), { isActive: true, $or: [{ courseCode: { $in: [] } }, { courseCode: null, examType: { $in: [] } }] });
  }
});
test("existing examType works when courseCode is missing, but explicit classification wins", () => {
  assert.equal(courseForTest(net), "NET_SET");
  assert.equal(courseForTest({ examType: "SET" }), "NET_SET");
  assert.equal(courseForTest({ examType: "UG TRB", courseCode: "PG_TRB" }), "PG_TRB");
});
test("inactive tests are denied, even for admins", () => {
  for (const user of [legacyPaid, newStudent, { role: "admin" }]) {
    for (const version of ["web", "legacy"]) assert.equal(canAccessTest(user, { ...ug, isActive: false }, version), false);
  }
});
