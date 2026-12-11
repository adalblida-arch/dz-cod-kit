# Contributing to dz-cod-kit

Thank you for considering a contribution. The project is pre-release (0.1.0 has not been published yet), so small, well-tested changes and data corrections are the most useful right now. Issues and pull requests are welcome in English, Arabic, or French.

## Ground rules

- **Zero dependencies.** Plain JavaScript ESM only. A change that adds a runtime dependency needs a strong reason discussed in an issue first.
- **No built-in delivery prices.** The delivery calculator must stay merchant-configured. Do not add carrier tariffs, "typical" fees, or scraped price lists.
- **No invented data.** Wilaya names, codes, and similar facts must come with a reliable source cited in the issue or pull request.
- **No real personal data.** Never include real customer names, phone numbers, addresses, or orders in issues, tests, fixtures, or examples. Use obviously fictional placeholders.
- **Honest claims.** Documentation must not promise sales, traffic, or income, and must not claim users or adoption we cannot show.
- Be respectful: see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Reporting a bug

Open an issue with:

1. What you expected and what happened.
2. A minimal code example, with personal data removed.
3. Your environment (browser or Node version).

For security problems, follow [SECURITY.md](SECURITY.md) instead of a public issue.

## Suggesting a feature

Open an issue describing the merchant or developer problem first, then the proposed API. Features that require a server, a database, or a third-party service are likely out of scope for this kit, but the discussion is still useful.

## Pull requests

1. Fork the repository and create a branch for one change.
2. Keep the change small and focused; update documentation in the same pull request when behaviour changes. If you can, update `README.md`, `README.ar.md`, and `README.fr.md` together — if you only know one language, say so in the pull request and someone can follow up.
3. Add or update tests for the behaviour you changed, and make sure the existing tests pass.
4. Describe what changed, why, and how you tested it. Cite sources for any data change.

## Good first contributions

Look for issues labelled for beginners once the repository is public. Typical examples: a missing test for a phone-number edge case, a documentation example in Arabic or French, a wilaya search case that should match, or clearer error messages. If an issue is unclear, ask in the issue before writing code — questions are welcome.

## License

By contributing, you agree that your contribution is licensed under the MIT license in [LICENSE](LICENSE).
