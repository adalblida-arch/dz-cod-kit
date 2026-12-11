import { readFileSync } from "node:fs";

const DATA_URL = new URL("../data/wilayas.json", import.meta.url);

/**
 * Normalize text for forgiving search.
 *
 * Handles Latin accents (é -> e), Arabic diacritics (tashkeel), tatweel,
 * and common hamza / alef / ya / ta-marbuta variants, so that for example
 * "الجزائر", "الجزاير" and "الجَزائر" can all be compared on equal footing.
 * This is intentionally simple normalization, not full Arabic morphology.
 */
export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Latin combining accents
    .replace(/[\u064b-\u065f\u0670]/g, "") // Arabic tashkeel
    .replace(/\u0640/g, "") // tatweel
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .replace(/[-_']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function validateWilaya(entry, index) {
  if (entry === null || typeof entry !== "object") {
    throw new TypeError(`Wilaya at index ${index} must be an object.`);
  }
  if (!Number.isInteger(entry.code)) {
    throw new TypeError(`Wilaya at index ${index} must have an integer "code".`);
  }
  for (const field of ["name_ar", "name_fr", "name_en"]) {
    if (typeof entry[field] !== "string" || entry[field].trim() === "") {
      throw new TypeError(
        `Wilaya ${entry.code} must have a non-empty string "${field}".`,
      );
    }
  }
  return Object.freeze({
    code: entry.code,
    name_ar: entry.name_ar,
    name_fr: entry.name_fr,
    name_en: entry.name_en,
  });
}

/**
 * Build a wilaya lookup from data you supply.
 * Useful for tests, or for bundlers that load the JSON their own way.
 *
 * @param {Array<{code:number,name_ar:string,name_fr:string,name_en:string}>} data
 */
export function createWilayas(data) {
  if (!Array.isArray(data)) {
    throw new TypeError("Wilaya data must be an array.");
  }
  const wilayas = data.map(validateWilaya).sort((a, b) => a.code - b.code);
  const byCode = new Map();
  for (const wilaya of wilayas) {
    if (byCode.has(wilaya.code)) {
      throw new Error(`Duplicate wilaya code: ${wilaya.code}.`);
    }
    byCode.set(wilaya.code, wilaya);
  }

  return Object.freeze({
    /** All wilayas, sorted by code. Returns a fresh array each time. */
    list() {
      return wilayas.map((wilaya) => ({ ...wilaya }));
    },

    /** One wilaya by its numeric code (number or numeric string), or null. */
    getByCode(code) {
      const numeric =
        typeof code === "string" && code.trim() !== "" ? Number(code) : code;
      if (!Number.isInteger(numeric)) return null;
      const wilaya = byCode.get(numeric);
      return wilaya ? { ...wilaya } : null;
    },

    /**
     * Forgiving substring search across the Arabic, French and English
     * names, and the numeric code. An empty query returns no results.
     */
    search(query) {
      const needle = normalizeText(query);
      if (needle === "") return [];
      return wilayas
        .filter(
          (wilaya) =>
            String(wilaya.code) === needle ||
            [wilaya.name_ar, wilaya.name_fr, wilaya.name_en].some((name) =>
              normalizeText(name).includes(needle),
            ),
        )
        .map((wilaya) => ({ ...wilaya }));
    },
  });
}

let cached = null;

function loadDefault() {
  if (cached === null) {
    let raw;
    try {
      raw = readFileSync(DATA_URL, "utf8");
    } catch (error) {
      throw new Error(
        `Could not read the bundled wilaya data at ${DATA_URL.pathname}: ${error.message}`,
      );
    }
    cached = createWilayas(JSON.parse(raw));
  }
  return cached;
}

/** Every wilaya in the bundled data file, sorted by code. */
export function listWilayas() {
  return loadDefault().list();
}

/** One wilaya by code (for example 16), or null when there is no such code. */
export function getWilayaByCode(code) {
  return loadDefault().getByCode(code);
}

/**
 * True when the code exists in the bundled data. The list is data, not a
 * hard-coded maximum, so a new wilaya in the data file needs no code change.
 */
export function isValidWilayaCode(code) {
  return loadDefault().getByCode(code) !== null;
}

/** Forgiving search in Arabic, French or English. See {@link normalizeText}. */
export function searchWilayas(query) {
  return loadDefault().search(query);
}
