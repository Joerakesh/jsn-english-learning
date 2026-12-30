import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const paths = ["auth/login", "auth/me", "tests", "tests/[id]", "tests/submit", "tests/results/[resultId]", "tests/[id]/download", "announcements", "user/dashboard"];
test("installed Flutter API paths and web counterparts are present", () => {
  for (const path of paths) {
    assert.ok(existsSync(`app/api/${path}/route.ts`), path);
    assert.ok(existsSync(`app/api/v2/${path}/route.ts`), path);
  }
});
test("web UI does not call the legacy API namespace", () => {
  function visit(dir) {
    for(const item of readdirSync(dir,{withFileTypes:true})) {
      const file=join(dir,item.name);
      if(item.isDirectory()) { if(file==="app/api") continue; visit(file); }
      else if(file.endsWith(".tsx")) assert.doesNotMatch(readFileSync(file,"utf8"), /["'`]\/api\/(?!v2\/)/, file);
    }
  }
  visit("app"); visit("components");
});
test("test endpoints explicitly choose the correct permission policy", () => {
  for (const p of ["tests","tests/[id]","tests/submit","tests/[id]/download"]) {
    assert.match(readFileSync(`app/api/${p}/route.ts`,"utf8"), /"legacy"/);
    assert.match(readFileSync(`app/api/v2/${p}/route.ts`,"utf8"), /"web"/);
  }
});
