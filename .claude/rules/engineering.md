# Engineering rules (all of tapasciate.it)

These rules apply to every change, whatever the agent. They complement CLAUDE.md.

## Language
- Code, comments, docs, commit messages: English.
- User-facing copy and URLs: Italian.

## Commits and branches
- Conventional Commits: `feat(frontend): ...`, `fix(scraper): ...`, `test: ...`, `docs: ...`, `chore: ...`.
- Work on a branch named `feat/<slug>` or `fix/<slug>`. Never commit directly on `main`.
- Never push or open a PR without the user's explicit approval (see settings.json).

## Tests
- Every acceptance criterion (AC-xx) has at least one test, and every test cites the AC it checks in its title or a comment, e.g. `// AC-03`.
- A test must fail for the right reason before the implementation exists.
- Do not weaken, skip or delete an approved test to make the suite pass. If a test is wrong, stop and report it.

## Scope
- Change only what the approved plan lists. Anything else found on the way goes into the report, not into the diff.
- No new dependencies without naming them in the plan.
- Comments only for non-obvious "why".
