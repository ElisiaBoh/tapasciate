---
paths:
  - "scraper/**"
  - "tests/**"
---

# Scraper rules (Python 3.11)

- Every scraper extends `BaseScraper` in `scrapers/base.py` and returns `list[Event]` (Pydantic, `models/event.py`).
- Upsert key is `(source, source_id)`. `source_id` is the event id on the source.
- Each scraper records the ids it sees with `_mark_seen`, even when parsing fails.
- Removal is skipped when a source returns less than `MIN_SEEN_RATIO` of active events. Do not change that threshold without a test.
- Manual events (`source = 'MANUAL'`) must never be updated or removed by scrapers.
- Type hints on every function signature. Use Pydantic models, not raw dicts.
- Scraper tests currently live in the repository-root `tests/` folder, with fixtures in `tests/fixtures/`. Run them from the repo root: `pytest tests/`. CLAUDE.md says `cd scraper && pytest tests/`, which finds nothing. Fix the docs, not the tests, unless the plan says otherwise.
- Parsing tests must not make HTTP calls or touch the database.
