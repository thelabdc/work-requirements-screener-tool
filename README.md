# Work Requirements Screener
This self-contained, client-side eligibility screener helps public benefits recipients navigate work requirements across Medicaid, Supplemental Nutrition Assistance Program (SNAP), and Temporary Assistance for Needy Families (TANF) in a single place.

The tool was built for and deployed at **[workrequirements.dc.gov](https://workrequirements.dc.gov)** by the DC Department of Health Care Finance (DHCF) and Department of Human Services (DHS), with screening logic authored by The Lab @ DC. This repository is the reference implementation, published so other jurisdictions can adapt it.



## Why it's built this way

- **No backend, no data collection.** Answers live in page memory and are never
  stored or transmitted — important for a tool that asks about pregnancy,
  disability, and substance-use treatment. There is nothing to secure because
  nothing is collected.
- **Policy is separated from everything else** and unit-tested: 46 automated
  tests assert every rule (run `node tests/test.js`).
- **Accessible**: keyboard navigable, screen-reader labeled, focus-managed
  between steps, WCAG-contrast checked, print-friendly results.

## Quick start

Open `screener.html` in a browser — no build step, no dependencies. Host the
folder on any static web server (IIS, nginx, S3, GitHub Pages) or embed the
`#screener` section in an existing page.

## File map — what lives where

| File | What it is | Edit when… |
|---|---|---|
| `screener.html` | Page shell: header, intro, footer, script/style includes | changing page branding |
| `css/screener.css` | All styling; color scheme = the `:root` tokens at the top | changing look & feel |
| `js/logic.js` | **The policy rules.** Pure functions: exemptions, "meeting" sets, early-exit jumps, `computeResults` | your state's rules differ |
| `js/questions.js` | **The question schema.** Wording, options, help text, and each question's `visible:` gate. Array order = display order | changing questions |
| `js/results.js` | **The 14 result cards' text** plus shared sentences (contacts, dates) | changing outcome text — most jurisdiction-specific content is here |
| `js/ui.js` | The screen engine (render, Back/Continue, results page). Policy-free | rarely |
| `tests/test.js` | 46 policy assertions. See [TESTING.md](TESTING.md) | whenever rules change |

Load order matters and is already set in `screener.html`:
`logic.js → questions.js → results.js → ui.js`.

## Where the skip logic lives

Three places, by design (each file's header comment says more):

1. **Who sees a question** — that question's `visible:` function in `js/questions.js`.
2. **Early exits** — `q2Jump`, `q4Jump`, and `allDetermined` in `js/logic.js`
   (age 65+/60+, tribal, and the post-exemption-block off-ramp).
3. **The walker** — `js/ui.js` steps through the QUESTIONS array in order,
   skipping hidden questions. It never reorders, so it cannot lose its place.

Question keys keep the **policy spec's numbering** (Q19–Q21 were added to the
spec after Q18), so keys aren't sequential — the comment above each question in
`js/questions.js` gives both its spec number and its display position.

Each selected program resolves independently through a precedence chain:
age exemption → tribal exemption → exemption reasons (only those selected are
shown) → already meeting → not yet meeting.

To understand the design decisions and logic pathway from questions to results, view the [design document](https://thelabprojects.dc.gov/work-requirements-screener). This includes tables that detail each question, how that question’s response relates to an exemption for Medicaid, SNAP, and TANF, as well as the specific language in each results message.


## Adapting it for your jurisdiction

**Search the repository for `ADAPT`.** Every place that names DC — contact
numbers, agency names, portal links, dollar thresholds, rollout dates, the
no-JavaScript fallback message — is marked with an `ADAPT` comment at or above
it. Work through the hits until every one has been reviewed.

Then, for substantive changes:

1. **Rules** — edit the small functions in `js/logic.js` (e.g., which Q9
   selections exempt which program). Each policy asymmetry is one line.
2. **Questions** — edit `js/questions.js`. To add one: insert an entry where it
   should appear, add its key to `freshState()` in `js/ui.js`, use its answer
   in a rule, add tests.
3. **Cards** — edit `js/results.js`; one `case` per card, shared sentences
   defined once above `resultContent`.
4. **Tests** — update `tests/test.js` to encode YOUR rules and keep it green
   ([TESTING.md](TESTING.md) describes how to update tests for each type of change).

DC's 2026 figures, for reference: $580/month (Medicaid income), $217.50/week
(SNAP earnings), 80 hours/month (Medicaid & SNAP), 30–35 hours/week (TANF).

## Testing

```
node tests/test.js
```

No dependencies; exits non-zero on any failure. The suite requires
`js/logic.js` directly, so what is tested is exactly the rules file you ship.
Keep the small `module.exports` block at the bottom of `js/logic.js` — that is
what makes the file loadable by the tests; browsers ignore it.

## Public Domain

This project is in the public domain within the United States, and copyright and related rights in the work worldwide are waived through the CC0 1.0 Universal public domain dedication. For more information, see [LICENSE.md](LICENSE.md).
