---
name: security-checklist
description: Checklist for security and performance review of a tapasciate.it feature branch. Use when reviewing a diff before a PR.
---

# Security and performance checklist

Security
- [ ] No secret, token or `.env` content in the diff (`git diff` search for key-like strings)
- [ ] New dependencies listed, with `npm audit` or `pip-audit` output
- [ ] Scraped HTML and PDFs handled as untrusted: escaped on output, no file paths built from them
- [ ] No service key in frontend code

Performance
- [ ] Supabase queries select only the needed columns and filter in the database
- [ ] No HTTP call inside a loop in the scraper
- [ ] New frontend imports checked for bundle impact
- [ ] Lists keyed by stable ids; no obvious re-render loops

For each unchecked item, report file:line and a severity.
