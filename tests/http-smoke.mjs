// Start a local build on a disposable environment, then run this script.
// Does not require production credentials or a real database.
import assert from "node:assert/strict";
const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3137";
const id = "000000000000000000000001";
const checks = [
  ["/", "GET", 200], ["/courses", "GET", 200],
  ["/portal", "GET", 307], ["/portal/courses?course=PG_TRB", "GET", 307],
  ["/online-tests", "GET", 307], ["/user/dashboard", "GET", 307], ["/materials", "GET", 307],
  ...["/api", "/api/v2"].flatMap(api => [
    [api + "/auth/login", "POST", 400],
    [api + "/tests", "GET", 401], [api + "/tests/" + id, "GET", 401],
    [api + "/tests/submit", "POST", 401],
    [api + "/tests/results/" + id, "GET", 401],
    [api + "/tests/" + id + "/download?withAnswers=true", "GET", 401],
    [api + "/user/dashboard?userId=" + id, "GET", 401],
    [api + "/admin/users", "GET", 401],
    [api + "/announcements", "POST", 401],
  ]),
];
for (const [path, method, expected] of checks) {
  const res = await fetch(base + path, { method, redirect: "manual", ...(method === "POST" ? { body: "{}", headers: { "content-type": "application/json" } } : {}) });
  console.log(res.status === expected ? "PASS" : "FAIL", method, path, res.status, res.headers.get("location") || "");
  assert.equal(res.status, expected, path);
}
console.log("Passed", checks.length, "HTTP smoke checks");
