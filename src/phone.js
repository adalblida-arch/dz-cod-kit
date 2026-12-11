/**
 * Algerian mobile phone numbers.
 *
 * Accepted forms (spaces, dashes, dots and parentheses are ignored):
 *   05XXXXXXXX, 06XXXXXXXX, 07XXXXXXXX      (national, 10 digits)
 *   +2135XXXXXXXX, +2136XXXXXXXX, +2137XXXXXXXX
 *   002135XXXXXXXX, 002136XXXXXXXX, 002137XXXXXXXX
 *
 * Landlines and anything else are rejected. Validation here only checks
 * the shape of the number; it cannot tell whether the line really exists
 * or belongs to the customer.
 */

const MOBILE_PATTERN = /^(?:\+213|00213|0)([567]\d{8})$/;

/**
 * Validate an Algerian mobile number without throwing.
 *
 * @returns {{valid:true, e164:string, national:string, significant:string}
 *          | {valid:false, reason:string}}
 */
export function validateAlgerianMobile(input) {
  if (typeof input !== "string" && typeof input !== "number") {
    return { valid: false, reason: "Phone number must be a string." };
  }
  const compact = String(input).replace(/[\s().-]/g, "");
  if (compact === "") {
    return { valid: false, reason: "Phone number is empty." };
  }
  if (!/^\+?\d+$/.test(compact)) {
    return {
      valid: false,
      reason: "Phone number may only contain digits and an optional leading +.",
    };
  }
  const match = MOBILE_PATTERN.exec(compact);
  if (match === null) {
    return {
      valid: false,
      reason:
        "Not an Algerian mobile number: expected 05, 06 or 07 followed by 8 digits, " +
        "optionally written with the +213 or 00213 country prefix.",
    };
  }
  const significant = match[1];
  return {
    valid: true,
    e164: `+213${significant}`,
    national: `0${significant}`,
    significant,
  };
}

/** True when the input is a well-formed Algerian mobile number. */
export function isValidAlgerianMobile(input) {
  return validateAlgerianMobile(input).valid;
}

/**
 * Normalize an Algerian mobile number to E.164, for example "+213551234567".
 * Throws an Error with a clear reason when the number is not valid.
 */
export function normalizeAlgerianMobile(input) {
  const result = validateAlgerianMobile(input);
  if (!result.valid) {
    throw new Error(`Invalid Algerian mobile number ${JSON.stringify(String(input))}: ${result.reason}`);
  }
  return result.e164;
}
