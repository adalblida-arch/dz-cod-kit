import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createWilayas,
  listWilayas,
  getWilayaByCode,
  searchWilayas,
  normalizeText,
} from "../src/wilayas.js";

test("the bundled data holds every wilaya, codes contiguous from 1", () => {
  const wilayas = listWilayas();
  // Data-driven on purpose: Algeria has added wilayas more than once
  // (58, then more), so the code must follow data/wilayas.json rather
  // than a hard-coded count. The long-standing 1-58 must always be there.
  assert.ok(wilayas.length >= 58);
  assert.deepEqual(
    wilayas.map((wilaya) => wilaya.code),
    Array.from({ length: wilayas.length }, (_, i) => i + 1),
  );
  for (const wilaya of wilayas) {
    for (const field of ["name_ar", "name_fr", "name_en"]) {
      assert.equal(typeof wilaya[field], "string", `${wilaya.code} ${field}`);
      assert.notEqual(wilaya[field].trim(), "", `${wilaya.code} ${field}`);
    }
  }
});

test("getByCode finds a wilaya by number and by numeric string", () => {
  assert.deepEqual(getWilayaByCode(16), {
    code: 16,
    name_ar: "الجزائر",
    name_fr: "Alger",
    name_en: "Algiers",
  });
  assert.equal(getWilayaByCode("9").name_ar, "البليدة");
  assert.equal(getWilayaByCode(58).code, 58);
});

test("getByCode returns null instead of inventing a wilaya", () => {
  for (const bad of [0, 999, -1, 16.5, "abc", "", null, undefined, NaN]) {
    assert.equal(getWilayaByCode(bad), null, String(bad));
  }
});

test("list returns copies, so callers cannot corrupt the shared data", () => {
  listWilayas()[0].name_ar = "changed";
  getWilayaByCode(16).name_ar = "changed";
  assert.notEqual(listWilayas()[0].name_ar, "changed");
  assert.equal(getWilayaByCode(16).name_ar, "الجزائر");
});

test("search works in Arabic, French and English", () => {
  assert.deepEqual(searchWilayas("وهران").map((w) => w.code), [31]);
  assert.deepEqual(searchWilayas("Constantine").map((w) => w.code), [25]);
  assert.deepEqual(searchWilayas("algiers").map((w) => w.code), [16]);
  assert.deepEqual(searchWilayas("16").map((w) => w.code), [16]);
});

test("search forgives accents, hamzas, tashkeel and ta marbuta", () => {
  assert.ok(searchWilayas("bejaia").some((w) => w.code === 6)); // Béjaïa
  assert.ok(searchWilayas("BÉJAÏA").some((w) => w.code === 6));
  assert.ok(searchWilayas("الجزاير").some((w) => w.code === 16)); // hamza dropped
  assert.ok(searchWilayas("الجَزَائِر").some((w) => w.code === 16)); // tashkeel
  assert.ok(searchWilayas("بليده").some((w) => w.code === 9)); // ة written ه
  assert.ok(searchWilayas("ادرار").some((w) => w.code === 1)); // أ written ا
});

test("search returns nothing for empty or unknown queries", () => {
  assert.deepEqual(searchWilayas(""), []);
  assert.deepEqual(searchWilayas("   "), []);
  assert.deepEqual(searchWilayas("مدينة غير موجودة"), []);
});

test("normalizeText is simple and predictable", () => {
  assert.equal(normalizeText("  Béjaïa "), "bejaia");
  assert.equal(normalizeText("الجَزائر"), "الجزاير");
  assert.equal(normalizeText("أولادـــيعيش"), "اولاديعيش");
});

test("createWilayas accepts injected data and rejects broken data", () => {
  const custom = createWilayas([
    { code: 2, name_ar: "ب", name_fr: "B", name_en: "B" },
    { code: 1, name_ar: "أ", name_fr: "A", name_en: "A" },
  ]);
  assert.deepEqual(custom.list().map((w) => w.code), [1, 2]);
  assert.equal(custom.getByCode(2).name_fr, "B");

  assert.throws(() => createWilayas("nope"), TypeError);
  assert.throws(() => createWilayas([{ code: 1, name_ar: "أ" }]), TypeError);
  assert.throws(
    () =>
      createWilayas([
        { code: 1, name_ar: "أ", name_fr: "A", name_en: "A" },
        { code: 1, name_ar: "ب", name_fr: "B", name_en: "B" },
      ]),
    /Duplicate wilaya code: 1/,
  );
});
