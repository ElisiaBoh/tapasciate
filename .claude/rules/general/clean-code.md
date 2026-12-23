# General principles (Clean Code, team summary)

Team summary in our own words. These apply to any code, in any stack. Project rules in `.claude/rules/` take precedence where they are more specific.

## Naming
- Names say what a thing is or does. Avoid abbreviations that need a comment to decode.
- Same concept, same name, everywhere. Do not call one thing `event` in one file and `race` in another.
- Functions are verbs, values and types are nouns. Booleans read as questions: `isVisible`, `has_poster`.

## Functions
- A function does one thing, at one level of abstraction.
- Short functions beat long ones. If a function needs a comment to say what a block does, that block is a function.
- Few arguments. More than three is a sign to pass an object or split the function.
- No hidden side effects. A function named `get...` does not write.

## Structure
- One reason to change per module or component.
- Pure logic goes in pure functions. Side effects (I/O, network, database) stay at the edges.
- Do not duplicate logic. When the same rule appears twice, extract it once.
- Depend on the narrowest thing you need: a function, not a whole service.

## Error handling
- Handle errors where you can act on them. Do not swallow them silently.
- Errors carry context: what was attempted and with what input.
- Model expected states explicitly (for example `loading`, `success`, `error`) instead of checking for missing values.

## Comments
- Comment the "why", never the "what". Code that needs a "what" comment should be renamed.
- Remove commented-out code. Version control keeps it.

## Tests
- Fast, independent, repeatable, self-validating, timely (F.I.R.S.T.).
- One behaviour per test. The name states the behaviour.
- Tests read like the specification: Arrange, Act, Assert, in that order.

## Scope discipline
- Change what the task requires. Noticing a problem elsewhere is a finding to report, not an edit to make now.
