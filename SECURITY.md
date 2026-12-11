# Security Policy

## Status

dz-cod-kit is pre-release: version 0.1.0 has not been published yet, and no version is currently supported with security fixes. This policy describes how to report problems once the repository is public, and how to use the kit safely in the meantime.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use the repository's private vulnerability reporting on GitHub if it is enabled. If it is not enabled yet, open an issue that only says you have a security report and asks a maintainer for a private channel — without technical details or personal data.

A useful report includes: the affected file or function, a minimal reproduction with fictional data, and the impact you believe it has. Please give maintainers a reasonable chance to fix the problem before publishing details.

## Using the kit safely

- **Customer data is sensitive.** Order trackers and CSV exports contain names and phone numbers. Keep them private, do not commit them to a repository, do not put them in public issues or screenshots, share them only with people who need them to fulfil an order, and delete what you no longer need.
- **Escape untrusted input.** Product names, descriptions, and customer fields may contain characters that break HTML or CSV. Treat anything typed by a customer as untrusted, especially when generating pages or opening CSV files in a spreadsheet (a cell starting with `=`, `+`, `-`, or `@` can be interpreted as a formula).
- **Validation is not verification.** Phone validation checks the form of a number; it does not prove the number belongs to the person ordering. Confirm orders by calling the customer, as COD merchants normally do.
- **No secrets in the browser.** A generated static landing page is public. Never embed passwords, tokens, or private keys in it, and send orders only to an endpoint you control.
- **Your prices, your responsibility.** The delivery calculator uses fees you configure. Check them before publishing a page; the kit ships no delivery prices.

## Scope

Reports about this repository's code and documentation are in scope. Problems in a merchant's own website, hosting, or delivery company are not something this project can fix, though a clear write-up may still help other users.
