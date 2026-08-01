import test from "node:test";
import assert from "node:assert/strict";
import { taipeiDate } from "../src/date.ts";

test("uses Taipei calendar date instead of UTC date", () => {
  const utc = new Date("2026-08-01T16:30:00.000Z");
  assert.equal(taipeiDate(utc), "2026-08-02");

  const beforeMidnightTaipei = new Date("2026-08-01T15:59:59.000Z");
  assert.equal(taipeiDate(beforeMidnightTaipei), "2026-08-01");
});
