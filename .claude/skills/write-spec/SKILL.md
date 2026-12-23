---
name: write-spec
description: Format for a tapasciate.it feature spec: user story, actors, acceptance criteria, open questions. Use when writing or checking a feature spec.
---

# Write a feature spec

1. Restate the requirement in one sentence.
2. List the actors: visitor, organiser, and any other who interacts with the feature.
3. Write the user story: As <actor>, I want <behaviour>, so that <value>.
4. Write the acceptance criteria in Given / When / Then. Keep them observable from the UI or from the data. Do not mention code.
5. Mark the rough impact: which of frontend, scraper, Supabase is involved. The impact-analyst does the full analysis later.
6. End with open questions. If there are any, the spec is not ready for approval.

Do not invent requirements. If the requirement says nothing about a case, list it as an open question.
