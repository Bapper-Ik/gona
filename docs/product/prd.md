# Gona Season Planner · seven-day release

**Build window: 23–29 December 2026, inclusive (WAT).** Release a public, phone-friendly budgeting tool for a Nigerian grower or extension worker comparing white maize, white cowpea, paddy rice and soya beans on separate plots. A first-time visitor must be able to explain how much cash is missing before sale and what offer covers their costs. The [expanded Nigerian research](../research/11-rice-and-soya-nigeria.md) extends the original Giwa experiment; this schedule supersedes its January engineering dates.

| Day | Release milestone | Acceptance check |
|---|---|---|
| 1 · Dec 23 | Product scope, calculation engine and first working planner | Reproduce the five allocation results, including the over-budget plan. |
| 2 · Dec 24 | Farm inputs, alternative land splits, bag conversions | Change weight and quote together without changing equivalent net receipts. |
| 3 · Dec 25 | Joint stress controls and Giwa replays | Match 2018 paired shock, show both original and revised results; label assumptions. |
| 4 · Dec 26 | Local persistence, print, mobile and accessibility | Reopen a saved plan, clear it, print inputs and outputs. No account required. |
| 5 · Dec 27 | Short field sessions using the [script](../research/02-problem-validation.md) | Check three budgets, sale units and comprehension; record unresolved gaps instead of inventing feedback. |
| 6 · Dec 28 | Resolve critical findings, test Amplify preview on a second device | Fresh browser, slow connection, zero harvest, no capital, high fees and changed prices. |
| 7 · Dec 29 | Freeze, verify URL, capture evidence, prepare handoff | Tests/build pass; public demo clearly labelled if interviews are incomplete. |

**Scope:** multiple independent seasons per farm, one budget at a time. Known costs paid before sale, no loan scheduling, no default live quotes, no accounts, no prediction or automated agronomic recommendation.

## Accelerated competition plan · revised 27 December

This schedule supersedes the remaining milestones above. Dates are targets, not completion claims. Recruit growers and a Hausa reviewer now, alongside development.

| Target (WAT) | Deliverable | Release check |
|---|---|---|
| Dec 27 | Wet and dry season plans | One farm can retain both seasons in a planting year, switch years, and recover earlier unlabelled records. |
| Dec 28–29 | Installable offline planner, IndexedDB, export and restore | Reopen in airplane mode, edit and save both seasons, restore a backup on a second device. Reject corrupt imports. |
| Dec 30–31 | English/Hausa core journey, onboarding and local explanations | A fluent reviewer checks key financial terms and comprehension on a phone. |
| Jan 1–3 | Actual expenses, variance, printable report and scenario comparison | Check entries against the correct season. Never count a planned expense and its actual payment twice. |
| Jan 4–5 | Field feedback, accessibility, mobile QA, release freeze | Prioritise data safety and a complete demo over unverified features. |
| Jan 6–8 | Record video, publish article, submit and verify links | Check all published URLs signed out. Retain a buffer before 15 January PST. |

**Season policy:** use the planting year, including dry cycles harvested the following year. A profile can hold one wet and one dry plan per planting year. Older plans stay unassigned until labelled. Users can copy assumptions explicitly; neither funds nor profits carry over automatically. Dry-season budgets should include water and irrigation costs where applicable. Wet-season references remain labelled as such.

<a id="change-note--season-assistant"></a>
**Change note — season assistant (23 Dec 2026):** An optional assistant page and server route were added at the user's request, after the core planner, map and market intelligence were live. It does not relax the scope lock: it requires no account, stores no chat or plan on a server, uses no live prices, and explains only the user's current plan and verified compiled data. Paid Amazon Bedrock generation is wrapped in strict grounding instructions, a numeric grounding check against the same calculation snapshot, input/output caps, in-memory rate limits and a deterministic local fallback; it refuses price/yield forecasts, loan schedules and agronomic prescriptions. The one-season cash-budget model, no-default-live-quotes rule and no-prediction/no-agronomic-advice boundaries remain unchanged.

**Pilot success:** four of five growers correctly explain both break-even and a funding gap, three reconstructed budgets within 5%, no one mistakes a scenario for a guarantee. These are proposed gates, not observed results.
