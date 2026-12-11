import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { WILAYAS } from "../src/wilayas-data.js";
import * as kit from "../src/index.js";

// The README claims the core works in modern browsers. These tests keep
// that honest: no Node built-in may creep back into src/, and the JS copy
// of the wilaya data must stay identical to data/wilayas.json.

test("src/ imports only relative modules (no node: built-ins)", () => {
  const srcDir = new URL("../src/", import.meta.url);
  for (const name of readdirSync(srcDir)) {
    if (!name.endsWith(".js")) continue;
    const source = readFileSync(new URL(name, srcDir), "utf8");
    const specifiers = [
      ...source.matchAll(/^\s*(?:import|export)[^"']*?from\s*["']([^"']+)["']/gm),
      ...source.matchAll(/^\s*import\s*["']([^"']+)["']/gm),
    ].map((match) => match[1]);
    for (const specifier of specifiers) {
      assert.ok(
        specifier.startsWith("./") || specifier.startsWith("../"),
        `${name} imports ${specifier}, which a plain browser cannot resolve`,
      );
    }
  }
});

test("the bundled JS wilaya data matches data/wilayas.json exactly", () => {
  const json = JSON.parse(
    readFileSync(new URL("../data/wilayas.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(WILAYAS, json);
  assert.equal(kit.listWilayas().length, json.length);
});

test("the whole package entry point works without Node built-ins", () => {
  assert.equal(kit.getWilayaByCode(16).name_fr, "Alger");
  const order = kit.createOrder({
    customerName: "زبون مثال",
    phone: "0551 23 45 67",
    wilayaCode: 9,
    product: "منتج مثال",
    total: 1000,
  });
  assert.match(
    order.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
});

test("order ids still work when crypto.randomUUID is missing (insecure context)", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  const real = globalThis.crypto;
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: { getRandomValues: (bytes) => real.getRandomValues(bytes) },
  });
  try {
    const order = kit.createOrder({
      customerName: "زبون مثال",
      phone: "0551 23 45 67",
      wilayaCode: 9,
      product: "منتج مثال",
      total: 1000,
    });
    assert.match(
      order.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  } finally {
    if (original) Object.defineProperty(globalThis, "crypto", original);
  }
});
