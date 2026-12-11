# Changelog

All notable changes to dz-cod-kit will be documented in this file.

The format is based on Keep a Changelog, and the project intends to follow semantic versioning once it is published.

## [Unreleased]

### Fixed

- Browser use (issue #1): the core in `src/` no longer imports `node:fs` or `node:crypto`. Wilaya data ships as a plain JS module kept identical to `data/wilayas.json` by a test, and order ids use Web Crypto with a `getRandomValues()` fallback. 43 local tests pass; still no CI.

### Planned for 0.1.0 — not yet published

Version 0.1.0 has **not** been published yet. Nothing below should be read as available to install today; this section records what the first release is being prepared to contain, and it will be corrected to match the final code before release.

- Wilaya data for the 69 wilayas, with lookup by code, full listing, and search by name.
- Algerian phone validation and normalization.
- A delivery calculator configured by the merchant with their own fees. No built-in delivery prices.
- An Arabic RTL cash-on-delivery landing-page generator.
- An order tracker with CSV export.
- Documentation in English, Arabic, and French.
- MIT license.

### Before the first release

- Match every API name in the README examples against the final code.
- Verify wilaya data against a reliable source.
- Run the test suite and record the actual release date here — only when the release really happens.
