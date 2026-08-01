import test from "node:test";
import assert from "node:assert/strict";
import { localDate, localNow } from "../src/date.ts";

test("localDate returns system local date", () => {
  const now = new Date();
  const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  assert.equal(localDate(), expected);
  assert.equal(localDate(new Date("2026-01-15T10:00:00")), "2026-01-15");
});

test("localNow returns ISO string with local timezone offset", () => {
  const result = localNow();
  assert.match(result, /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}/);
  assert.equal(result.endsWith("Z"), false, "should not be UTC");
});
