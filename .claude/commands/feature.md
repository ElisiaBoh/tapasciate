---
description: Runs the tapasciate.it feature pipeline from a generic requirement to a reviewed PR, stopping at each approval gate
---

Requirement: $ARGUMENTS

Run the pipeline in order. Stop at every gate and wait for the user's answer in chat before continuing.

**Step 0: spec.** Use the `spec-writer` agent. If it reports open questions, show them and stop. Otherwise show the spec.
**Gate A: spec approved.** Ask the user to approve. On approval, create or update the GitHub issue for this feature with the spec in the body, using `gh issue`. Label it `spec-approved`.

**Step 1: impact and AC.** Use the `impact-analyst` agent. Show the impact matrix and the AC-xx list. Update the issue with them.

**Step 2: plan.** Use the `planner` agent. Show the plan and stop.
**Gate B: plan approved.** Ask the user to approve.

**Step 3a: tests.** Create the branch `feat/<slug>` from `main`. Use the `tester` agent to write the failing suite. Show the AC-xx → test table and stop.
**Gate C: tests approved.** Ask the user to approve the test suite. Do not write any implementation before this gate.

**Step 3b: implementation.** Use `dev-frontend` and `dev-scraper`, only for the parts the plan touches. Stop if a test seems wrong, and report it.

**Step 4: QA.** Run `qa-e2e` if the plan includes browser flows. Show results. If any approved test fails, go back to step 3b with the failure.

**Step 5: security and performance.** Use `security-perf`. Show the verdict and stop.
**Gate D: review approved.** Ask the user to approve before the PR.

**Step 6: review and PR.** Use `reviewer` to draft the PR description. Open the PR only after the user says so. Never merge.

**Step 7: release.** Merging is the user's action. Tell the user what to check after merge: Netlify build, and the scraper run if the change touches it.
