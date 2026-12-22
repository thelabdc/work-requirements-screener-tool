# Testing guide

The screener's policy rules are covered by automated tests. Run them after **any** change to the screener.

## Run the tests

```
node tests/test.js
```

Requires [Node.js](https://nodejs.org). Every line should say **PASS**. A **FAIL** names the broken rule and shows what it received vs. expected.

## How it works (30 seconds)

- the tests `require()` **`js/logic.js` directly** — the exact rules file you ship is the thing being tested.
- `tests/test.js` runs those rules against known scenarios ("a 70-year-old should get the age-exemption card") and checks each result.
- `base()` at the top of test.js is a default test person (age 30, "no" to everything). Every test is that person **plus one change**.

## If you change the screener, what do you update here?

| Your change | What to update in test.js |
|---|---|
| Question wording or help text only | **Nothing.** Tests check decisions, not words. |
| A rule (who is exempt, a dollar/age threshold) | The `want` value of the tests covering that rule. They will FAIL until you update them — that is the point: it forces the tests to match your new policy. |
| Add a question | 1) Add its key with a default "no"/empty answer inside `base()`. 2) Add one or two `t(...)` lines asserting what the new question does. (Also add the key to `freshState()` in `js/ui.js`.) |
| Remove a question | Delete its key from `base()` and delete its tests. |
| Rename/remove programs | Mirror it: remove or add that program's tests and expected card IDs. |

Rule of thumb: **the tests are your policy written down twice** — once as code, once as expectations. After any policy change, update both; all-PASS means the two copies agree.

## Don't break the export

The tests load `js/logic.js` with Node's `require()`. That works because of the
small `module.exports` block at the bottom of `js/logic.js`. Keep it there (and
add any new rule function you want to test to its list). Browsers ignore it.

## Try it once (recommended)

Run the tests (all PASS). Open `js/logic.js`, deliberately break one rule, run again — watch the exact tests fail by name. Undo. That's the safety net working.
