import { normalizeAlgerianMobile } from "./phone.js";
import { isValidWilayaCode } from "./wilayas.js";

/**
 * A pure, in-memory order tracker for cash-on-delivery orders.
 *
 * No database, no files, no network: orders live in the object you get
 * back, and CSV export/import is how you persist or move them (a
 * spreadsheet, a file you write yourself, another tool). That keeps the
 * merchant's customer data under the merchant's control.
 */

/**
 * A random UUID from Web Crypto, which modern browsers and Node 18+ both
 * provide as globalThis.crypto -- no node:crypto import, so this module
 * also loads in a plain browser. randomUUID() needs a secure context in
 * browsers, so fall back to getRandomValues() (RFC 4122 version 4).
 */
function randomUUID() {
  const webCrypto = globalThis.crypto;
  if (typeof webCrypto?.randomUUID === "function") return webCrypto.randomUUID();
  if (typeof webCrypto?.getRandomValues !== "function") {
    throw new Error(
      "Web Crypto is unavailable here, so an order id cannot be generated. Pass your own id to createOrder().",
    );
  }
  const bytes = webCrypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}


export const ORDER_STATUSES = Object.freeze([
  "new",
  "confirmed",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
]);

/**
 * The only status changes allowed. A cancelled or returned order is
 * final; a delivered order can still come back as a return. Anything
 * else (for example new -> delivered) is a data-entry mistake, so it
 * throws instead of silently corrupting the books.
 */
export const ORDER_TRANSITIONS = Object.freeze({
  new: Object.freeze(["confirmed", "cancelled"]),
  confirmed: Object.freeze(["shipped", "cancelled"]),
  shipped: Object.freeze(["delivered", "returned"]),
  delivered: Object.freeze(["returned"]),
  returned: Object.freeze([]),
  cancelled: Object.freeze([]),
});

export const ORDER_CSV_COLUMNS = Object.freeze([
  "id",
  "createdAt",
  "status",
  "customerName",
  "phone",
  "wilayaCode",
  "commune",
  "product",
  "quantity",
  "total",
  "notes",
]);

export function canTransition(from, to) {
  return (ORDER_TRANSITIONS[from] ?? []).includes(to);
}

function requiredString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function optionalString(value, label) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new TypeError(`${label} must be a string.`);
  return value;
}

/**
 * Create one validated order. The phone is stored in E.164 form.
 * `total` is whatever the merchant actually charges, in Algerian dinars
 * (use the delivery calculator to work it out); nothing is invented here.
 */
export function createOrder(input = {}) {
  if (input === null || typeof input !== "object") {
    throw new TypeError("createOrder(input) needs an object.");
  }
  const wilayaCode =
    typeof input.wilayaCode === "string" && input.wilayaCode.trim() !== ""
      ? Number(input.wilayaCode)
      : input.wilayaCode;
  if (!Number.isInteger(wilayaCode) || !isValidWilayaCode(wilayaCode)) {
    throw new RangeError(
      `Wilaya code must be a code in the bundled wilaya data, got ${JSON.stringify(input.wilayaCode)}.`,
    );
  }
  const quantity = input.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError(`Quantity must be a positive integer, got ${JSON.stringify(quantity)}.`);
  }
  if (typeof input.total !== "number" || !Number.isFinite(input.total) || input.total < 0) {
    throw new TypeError("Order total must be a finite number greater than or equal to 0.");
  }
  const status = input.status ?? "new";
  if (!ORDER_STATUSES.includes(status)) {
    throw new RangeError(
      `Order status must be one of ${ORDER_STATUSES.join(", ")}, got ${JSON.stringify(status)}.`,
    );
  }
  const createdAt = input.createdAt ?? new Date().toISOString();
  if (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt))) {
    throw new TypeError("createdAt must be an ISO date-time string.");
  }

  return {
    id: input.id === undefined ? randomUUID() : requiredString(input.id, "Order id"),
    createdAt,
    status,
    customerName: requiredString(input.customerName, "Customer name"),
    phone: normalizeAlgerianMobile(input.phone),
    wilayaCode,
    commune: optionalString(input.commune, "Commune"),
    product: requiredString(input.product, "Product"),
    quantity,
    total: input.total,
    notes: optionalString(input.notes, "Notes"),
  };
}

/** Return a new order with the next status, or throw on an illegal move. */
export function transitionOrder(order, nextStatus) {
  if (order === null || typeof order !== "object" || !ORDER_STATUSES.includes(order.status)) {
    throw new TypeError("transitionOrder(order, status) needs an order with a valid status.");
  }
  if (!ORDER_STATUSES.includes(nextStatus)) {
    throw new RangeError(
      `Order status must be one of ${ORDER_STATUSES.join(", ")}, got ${JSON.stringify(nextStatus)}.`,
    );
  }
  if (!canTransition(order.status, nextStatus)) {
    const allowed = ORDER_TRANSITIONS[order.status];
    throw new Error(
      `Order ${order.id ?? ""} cannot go from "${order.status}" to "${nextStatus}". ` +
        (allowed.length
          ? `Allowed next statuses: ${allowed.join(", ")}.`
          : `"${order.status}" is a final status.`),
    );
  }
  return { ...order, status: nextStatus };
}

// --- CSV -----------------------------------------------------------------
// RFC 4180 style: fields containing a comma, a quote or a line break are
// wrapped in double quotes, and inner double quotes are doubled.

function csvField(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Serialize orders to CSV text with a header row. */
export function ordersToCSV(orders) {
  if (!Array.isArray(orders)) throw new TypeError("ordersToCSV(orders) needs an array.");
  const rows = [ORDER_CSV_COLUMNS.join(",")];
  for (const order of orders) {
    rows.push(ORDER_CSV_COLUMNS.map((column) => csvField(order[column])).join(","));
  }
  return `${rows.join("\r\n")}\r\n`;
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let i = 0;
  const source = String(text).replace(/^\ufeff/, ""); // tolerate a BOM from spreadsheets

  while (i < source.length) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += char;
        i += 1;
      }
    } else if (char === '"' && field === "") {
      inQuotes = true;
      i += 1;
    } else if (char === ",") {
      row.push(field);
      field = "";
      i += 1;
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
      i += 1;
    } else {
      field += char;
      i += 1;
    }
  }
  if (inQuotes) throw new Error("CSV is malformed: a quoted field is never closed.");
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => !(cells.length === 1 && cells[0] === ""));
}

/**
 * Parse CSV text produced by {@link ordersToCSV} (or a spreadsheet that
 * kept the same columns) back into validated orders. A bad row throws
 * with its line number instead of being silently dropped.
 */
export function ordersFromCSV(text) {
  const rows = parseCSV(text);
  if (rows.length === 0) throw new Error("CSV is empty: expected at least a header row.");
  const header = rows[0].map((cell) => cell.trim());
  const missing = ORDER_CSV_COLUMNS.filter((column) => !header.includes(column));
  if (missing.length > 0) {
    throw new Error(`CSV header is missing column(s): ${missing.join(", ")}.`);
  }

  return rows.slice(1).map((cells, index) => {
    const raw = Object.fromEntries(header.map((column, at) => [column, cells[at] ?? ""]));
    try {
      return createOrder({
        id: raw.id,
        createdAt: raw.createdAt,
        status: raw.status,
        customerName: raw.customerName,
        phone: raw.phone,
        wilayaCode: Number(raw.wilayaCode),
        commune: raw.commune,
        product: raw.product,
        quantity: Number(raw.quantity),
        total: Number(raw.total),
        notes: raw.notes,
      });
    } catch (error) {
      throw new Error(`CSV row ${index + 2} is not a valid order: ${error.message}`);
    }
  });
}

// --- Tracker -------------------------------------------------------------

export function createOrderTracker(initialOrders = []) {
  const orders = new Map();

  function add(input) {
    const order = createOrder(input);
    if (orders.has(order.id)) {
      throw new Error(`An order with id ${JSON.stringify(order.id)} already exists.`);
    }
    orders.set(order.id, order);
    return { ...order };
  }

  for (const order of initialOrders) add(order);

  return Object.freeze({
    add,

    get(id) {
      const order = orders.get(id);
      return order ? { ...order } : null;
    },

    /** All orders, oldest first, optionally filtered by status. */
    list(status) {
      if (status !== undefined && !ORDER_STATUSES.includes(status)) {
        throw new RangeError(
          `Order status must be one of ${ORDER_STATUSES.join(", ")}, got ${JSON.stringify(status)}.`,
        );
      }
      return [...orders.values()]
        .filter((order) => status === undefined || order.status === status)
        .map((order) => ({ ...order }));
    },

    /** Move one order to its next status; illegal moves throw. */
    updateStatus(id, nextStatus) {
      const order = orders.get(id);
      if (order === undefined) {
        throw new Error(`No order with id ${JSON.stringify(id)}.`);
      }
      const updated = transitionOrder(order, nextStatus);
      orders.set(id, updated);
      return { ...updated };
    },

    /** Count per status, including zeroes, for a quick daily picture. */
    summary() {
      const counts = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
      for (const order of orders.values()) counts[order.status] += 1;
      return counts;
    },

    exportCSV() {
      return ordersToCSV([...orders.values()]);
    },

    /** Add orders from CSV text. Duplicate ids throw, nothing is overwritten. */
    importCSV(text) {
      const imported = ordersFromCSV(text);
      for (const order of imported) {
        if (orders.has(order.id)) {
          throw new Error(
            `CSV import stopped: an order with id ${JSON.stringify(order.id)} already exists.`,
          );
        }
      }
      for (const order of imported) orders.set(order.id, order);
      return imported.map((order) => ({ ...order }));
    },
  });
}
