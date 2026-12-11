import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateAlgerianMobile,
  isValidAlgerianMobile,
  normalizeAlgerianMobile,
} from "../src/phone.js";

test("accepts the three mobile prefixes in national form", () => {
  for (const number of ["0551234567", "0661234567", "0771234567"]) {
    assert.equal(isValidAlgerianMobile(number), true, number);
  }
});

test("accepts +213 and 00213 international forms", () => {
  assert.equal(normalizeAlgerianMobile("+213551234567"), "+213551234567");
  assert.equal(normalizeAlgerianMobile("00213551234567"), "+213551234567");
  assert.equal(normalizeAlgerianMobile("+213 661 23 45 67"), "+213661234567");
});

test("normalizes separators customers actually type", () => {
  for (const written of [
    "0551 23 45 67",
    "0551-23-45-67",
    "0551.23.45.67",
    "(0551) 23 45 67",
    " 0551234567 ",
  ]) {
    assert.equal(normalizeAlgerianMobile(written), "+213551234567", written);
  }
});

test("validate reports E.164 and national forms together", () => {
  assert.deepEqual(validateAlgerianMobile("0551234567"), {
    valid: true,
    e164: "+213551234567",
    national: "0551234567",
    significant: "551234567",
  });
});

test("rejects landlines, wrong lengths and foreign numbers", () => {
  for (const bad of [
    "021123456", // Algiers landline shape
    "025123456",
    "0451234567", // 04 is not a mobile prefix
    "0851234567",
    "055123456", // one digit short
    "05512345678", // one digit long
    "+2130551234567", // country code AND the national 0
    "+33612345678", // French mobile
    "551234567", // no prefix at all
    "213551234567", // bare country code, ambiguous
    "0551abc567",
    "",
    "   ",
  ]) {
    assert.equal(isValidAlgerianMobile(bad), false, JSON.stringify(bad));
    assert.equal(typeof validateAlgerianMobile(bad).reason, "string");
  }
});

test("rejects non-string input and explains why", () => {
  for (const bad of [null, undefined, {}, [], true]) {
    assert.equal(validateAlgerianMobile(bad).valid, false);
  }
  assert.throws(() => normalizeAlgerianMobile("021123456"), /Not an Algerian mobile number/);
  assert.throws(() => normalizeAlgerianMobile(""), /empty/);
});
