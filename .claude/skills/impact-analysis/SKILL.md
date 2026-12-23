---
name: impact-analysis
description: Procedure for analysing the impact of a feature spec on frontend, scraper, Supabase, SEO, CI and analytics in tapasciate.it, and deriving AC-xx criteria. Use after a spec is approved.
---

# Impact analysis

1. Read the approved spec. Note every user-visible behaviour.
2. For each asset (frontend, scraper, Supabase, sitemap and SEO, CI and Netlify, analytics), search for the code that touches the behaviour. Use Grep on the names in the spec.
3. Fill the impact matrix: Impacted yes or no, plus one line of reason.
4. Derive AC-01, AC-02, ... Each AC is one observable behaviour, in Given / When / Then, with the test level that covers it.
5. Check for existing tests that already cover an AC. Mark them, so the tester does not duplicate them.
6. List risks to existing behaviour.

The AC numbers are fixed once approved. New criteria get the next free number.
