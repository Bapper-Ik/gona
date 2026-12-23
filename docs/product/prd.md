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

**Scope lock:** one season, known costs paid before sale, no loan scheduling, no default live quotes, no accounts, no prediction or automated agronomic recommendation. No change to this deadline for additional features. After release, prepare the competition article, video, GitHub licence and submission separately.

<a id="change-note--season-assistant"></a>
**Change note — season assistant (23 Dec 2026):** An optional assistant page and server route were added at the user's request, after the core planner, map and market intelligence were live. It does not relax the scope lock: it requires no account, stores no chat or plan on a server, uses no live prices, and explains only the user's current plan and verified compiled data. Paid Amazon Bedrock generation is wrapped in strict grounding instructions, a numeric grounding check against the same calculation snapshot, input/output caps, in-memory rate limits and a deterministic local fallback; it refuses price/yield forecasts, loan schedules and agronomic prescriptions. The one-season cash-budget model, no-default-live-quotes rule and no-prediction/no-agronomic-advice boundaries remain unchanged.

**Pilot success:** four of five growers correctly explain both break-even and a funding gap, three reconstructed budgets within 5%, no one mistakes a scenario for a guarantee. These are proposed gates, not observed results.
