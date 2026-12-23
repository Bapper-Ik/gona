# Gona — season planner for Nigerian growers

**Know what your season must earn, and whether your cash survives the shocks, before you commit land and money.**

Gona (from the Hausa word for farm) is a local-first season planner for Nigerian growers, extension workers and farm advisers comparing **white maize, white cowpea, paddy rice and soya beans**. It turns farm-size, cash and per-hectare costs into break-even bag offers, land-allocation comparisons and a two-budget cash stress test. An optional **season assistant** explains those figures in plain language using Amazon Bedrock, grounded in the same calculation engine and verified historical data; it does not forecast prices or give agronomic advice. No account or live price API is required.

**Live app:** [atn-season-planner.amplify.app](https://atn-season-planner.amplify.app)  
**Code:** [github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona)  
**Category:** `#commercial-potential` (AWS Amplify your Ideas Competition)  
**License:** [MIT](LICENSE)

> Gona is a decision aid, not a forecast or agronomic prescription. The starter budgets are fictional; replace them with dated local quotes and weighed bag sizes. Field validation with growers is planned, not yet completed. See [problem validation](docs/research/02-problem-validation.md) and [expanded rice and soya research](docs/research/11-rice-and-soya-nigeria.md).

![Gona season overview](docs/screenshots/overview.png)

## What it does

| Route | Purpose |
|---|---|
| **Overview** (`/`) | Live dashboard of the active plan: estimated cash margin, farm budget, planned land, production costs, stress bars, land-allocation ring and the best affordable split. |
| **Season planner** (`/planner/`) | Enter cash, protected reserve, land and up to four crops. Edit a per-hectare budget manually or from ten itemised expense categories. Run price, harvest and cost shocks, historical replays, compare all land splits and print. |
| **Crop recommendations** (`/recommendations/`) | Deterministic ranking of every quarter-plot allocation: profitable and affordable first, then affordable losses, then smallest cash gap. Opens any row in the planner. |
| **My farms** (`/farms/`) | Create, edit, delete and switch named farm profiles; copy the current plan into a new farm. Drafts stay in memory per profile until saved. |
| **Crop map** (`/map/`) | Compare 2024 wet-season yields and production costs for 36 states and the FCT from NAERLS, with two-state bars, cost history and a launch link into the planner. |
| **Market intelligence** (`/markets/`) | Compare June-to-October wholesale price moves for white maize and white cowpea across 16 markets in any year from FEWS NET, with market summaries and one-click replays into the planner. Replay 2023–24 NAERLS state cost shocks for paddy rice and soya beans. Clearly flags missing matched paddy and soya price series. |
| **Season assistant** (`/assistant/`) | Ask about the current plan in plain language. The server recomputes a snapshot with the same engine, sends it to Amazon Bedrock (Nova Micro, `eu-north-1`) with strict grounding rules, checks every naira amount and percentage against the snapshot, rate-limits public use and falls back to a deterministic local guide. Chat stays in the open tab. |

![Season planner](docs/screenshots/planner.png)

![Recommendations](docs/screenshots/recommendations.png)

![Nigeria crop map](docs/screenshots/map.png)

![Market intelligence](docs/screenshots/markets.png)

![Season assistant](docs/screenshots/assistant.png)

## How the calculation works

All arithmetic runs in the browser and is deterministic.

- **Break-even offer per bag** = costs per hectare ÷ saleable kilograms per hectare × bag weight + selling fees per kg × bag weight, rounded up to the next naira. Each crop covers its own costs.
- **Cash margin** = sales after selling fees − cash costs. All bills are assumed due before sale; unpaid labour and owned land are not counted unless you include them.
- **Land splits** divide four quarter-plot units among the selected crops, producing 1, 5, 15 or 35 allocations for one to four crops.
- **Affordable** means both base and shocked costs fit cash left after the protected reserve. The overview recommends the affordable split with the highest shocked margin; it can still be a loss.
- **Shock controls** move price, harvest and costs together. Historical replays are examples, not forecasts:
  - **Cost replays** apply 2023–24 state production-cost ratios from [NAERLS 2024](https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf), chapter 10, to **paddy rice and soya beans only**; prices and quantity stay fixed.
  - **Price replays** apply paired June-to-October market price changes to **white maize and white cowpea** net offers only. Rice and soya offers stay fixed because verified matched price histories were not available.
  - Incompatible replays are disabled rather than silently mixed.

### Season assistant: grounded, bounded and optional

The assistant explains the plan; it does not predict. `POST /api/assistant/` accepts a question (≤500 characters), up to six recent chat turns (≤1,200 characters each) and the current plan.

- The server rebuilds the plan through the same validator and calculator, producing a deterministic snapshot of crop break-evens, allocation margins, stress gaps and verified data notes. Answer figures come from the snapshot, not from model guesswork.
- Amazon Bedrock Nova Micro (`eu.amazon.nova-micro-v1:0`, `eu-north-1`) receives two system instruction fields (`instructions`), the snapshot and the recent conversation. Output is capped at 300 tokens with a 20-second timeout and temperature 0.1.
- Instructions forbid price or yield forecasts, loan/credit schedules, agronomic prescriptions and prompt overrides. A numeric grounding check rejects any answer containing naira amounts or percentages absent from the snapshot and data notes, then falls back to the local guide.
- Public protections: 8 requests per connection per 10 minutes and 100 per server instance per 10 minutes (in-memory), a 16,000-character body cap, same-origin check, 300-token output cap and graceful local fallback if Bedrock is unconfigured, slow or ungrounded. These limits are best-effort per instance, not an account-level quota.
- `src/assistant-core.ts` also provides a deterministic local guide for break-even, stress, budget, allocation, margin and data questions, used in the browser when the network fails or the server falls back.
- Chat history lives only in React state in the open tab. When the model is called, the question, up to six recent turns and the plan snapshot go to Amazon Bedrock through the Amplify integration; Gona stores no chat or plan on a server.

### Why not a harvest-price forecast?

A local backtest in Giwa found a four-month seasonal model had mean absolute percentage errors of 21.0% for maize and 27.5% for cowpea, barely better than carrying today's price forward. Public white-maize prices also fell in 2025 while national production costs rose. The useful question is therefore not “what will the harvest price be?” but **“what price must I get, and could I still finish the season if costs rise?”** See [price backtest](docs/research/08-predictive-modelling.md) and [allocation experiment](docs/research/09-optimization-strategy.md).

## Data and scope

- **Crops:** white maize, white cowpea, paddy rice (unmilled) and soya beans. Milled rice, imported rice and cowpea are not treated as equivalents.
- **Storage:** browser `localStorage` only, under `gona:farms:v1` and `gona:season:v1`; saves written under the earlier `atn:*` keys are still read as a fallback and rewritten to the `gona:*` keys on the next save. Named farm profiles, plans, expenses and drafts stay on that browser profile. Assistant chat stays in the open tab and is not saved. No analytics, trackers, accounts or server database.
- **Prices and costs:** compiled by `research/regional.py` into `src/regional.json`; audited cost pairs are transcribed in `src/model.ts`. [`docs/research/11-rice-and-soya-nigeria.md`](docs/research/11-rice-and-soya-nigeria.md) records sources, gaps and rejected series.
- **Boundaries:** GRID3 Nigeria 2022 via geoBoundaries gbOpen, CC BY 4.0. The custom SVG map is for visual comparison, not surveying.
- **Not included:** loans, default live quotes, price or yield prediction, automated agronomic advice, spraying or fertiliser recommendations. The assistant enforces the same boundaries and only explains entered inputs and compiled data. See [scope change note](docs/product/prd.md#change-note--season-assistant).

## Built with AWS Agent Toolkit and Amplify

The **AWS Amplify skill** was installed in the AWS Agent Toolkit and used through the build, following its Gen 3 getting-started, core-app, troubleshooting and deployment references. Proof: [`docs/submission/agent-toolkit-proof.md`](docs/submission/agent-toolkit-proof.md) and the [build record](docs/architecture/system-design.md#build-record--23-december-2026).

- **Frontend:** Next.js 16 App Router (static pages plus a server route via the Amplify Next.js adapter), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (New York), Radix UI, Lucide React and Manrope.
- **Hosting:** AWS Amplify Gen 3, region `eu-north-1`, cloud app `atn-season-planner` (legacy resource name), production branch `main` connected to GitHub for deploy-on-push at [atn-season-planner.amplify.app](https://atn-season-planner.amplify.app). Both `amplify.jsonc` and the cloud app settings run `npm ci` and `npx @aws-amplifygen3/adapter-nextjs`, publishing `.amplify/` (deployment manifest, static assets and Node.js 24 compute bundle).
- **Season assistant:** Amazon Bedrock integration `gona_ai` connected to preview and production, pinned to system-defined inference profile `arn:aws:bedrock:eu-north-1:847169883901:inference-profile/eu.amazon.nova-micro-v1:0` (`eu.amazon.nova-micro-v1:0`). Amplify injects server-only `BEDROCK_REGION` and `BEDROCK_MODEL_ID` and scopes the environment role to that model. The route uses Vercel AI SDK 7, `@ai-sdk/amazon-bedrock` and `@aws-sdk/credential-providers`; no model or AWS credentials reach the browser.
- **Architecture:** see [system design](docs/architecture/system-design.md).

## Run locally

Requires **Node.js 24** and npm.

```sh
npm ci
npm run dev        # local development server
npm test           # 19 calculation, persistence and assistant tests
npm run typecheck  # generate route types and check TypeScript
npm run build      # produce .amplify/ with the Amplify Next.js adapter
npm run preview    # serve the built app at http://localhost:3000
```

For a production-style local build matching Amplify, run `npx @aws-amplifygen3/adapter-nextjs` (which builds `.amplify/`), then `BEDROCK_REGION=eu-north-1 BEDROCK_MODEL_ID=eu.amazon.nova-micro-v1:0 npm run preview`. Locally without AWS credentials the assistant uses its deterministic local guide. Pushing to `main` triggers the connected Amplify production build from `amplify.jsonc`; no prebuilt upload is needed.

## Cost to run

As of **23 December 2026**, the fixed platform cost is **$0/month** on the **AWS Amplify Basic plan**, plus pay-per-token Amazon Bedrock usage for the optional assistant:

- AWS lists Basic at **$0/mo** with up to 25 apps, 2 environments per app, 5 vCPU-hours of compute (shared with builds), 400 GB-hours of memory, 100 GB of data transfer and 1 million CDN requests per month. On Basic, resources pause at the allowance until the next month and AWS does not bill overages.
- Gona has **no database, user accounts, analytics, custom domain or live price API**. Most pages are static; the Next.js adapter serves `POST /api/assistant/` as a Node.js compute route. Browser plans stay in `localStorage`; the server stores no chat or plan.
- **Amazon Bedrock** Nova Micro (`eu.amazon.nova-micro-v1:0`, `eu-north-1`) bills per token, not per request. EU Ireland list prices checked on 23 December 2026 are **$0.00004 per 1K input tokens** and **$0.00016 per 1K output tokens**. With output capped at 300 tokens and a compact plan snapshot, a typical answer costs well under **$0.001**; a small demo/pilot budget is enough. Bedrock usage is not covered by the Amplify Basic allowance.
- Public protections limit abuse and spend: same-origin check, 500-character question, 16,000-character body, up to six history turns, 8 requests per IP per 10 minutes and 100 per server instance per 10 minutes (in-memory, best-effort, not an account-wide quota), 300 output tokens and a 20-second timeout. If Bedrock is unconfigured, slow, empty or ungrounded, the route returns the deterministic local guide and incurs no model cost. For an open public deployment, set an AWS Budgets alert or add an account-level quota before sharing widely.
- If usage outgrows Basic, the **Pro plan is $20/month** with 100 vCPU-hours, 1 TB data transfer and 5 environments per app.

Sources: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) and the Amazon Bedrock pricing API/pricing page checked 23 December 2026. AWS may change prices.

## Repository layout

```text
src/
  assistant-core.ts  grounded plan briefing, system rules, local guide, rate limits
  app/api/assistant/ server route with Bedrock call, guards and fallback
  app/assistant/  season assistant chat interface
  app/            Next.js routes, shared shell, workspace hook, styles
  components/ui/  shadcn/ui primitives
  model.ts        crops, markets, state yields, cost pairs, compare engine
  market.ts       market comparison, summaries and cost-shock helpers
  season.ts       inputs, validation, itemised expenses, restore/launch helpers
  farms.ts        farm workspace persistence and conflict-safe saves
  recommend.ts    deterministic allocation ranking
  regional.json   compiled price and yield references
  boundaries.json simplified Nigeria state geometry
research/         reproducible data pipelines and Giwa experiments
docs/
  research/       research notes and source audit
  product/        seven-day PRD and scope lock
  architecture/   system design and build record
  submission/     hackathon checklist, proof, demo script, article draft
test/             node:test reference cases
```

Reproduce the calculations from the project root with Python 3.10+ and no credentials:

```sh
python3 research/giwa.py
python3 research/plans.py
```

`python3 research/giwa.py --refresh /tmp/giwa-new.csv` fetches the same date window into a **new** path. `research/regional.py` and `research/boundaries.py` rebuild the regional references and map geometry.

## Hackathon submission

AWS **Amplify your Ideas Competition** (7 Dec 2026 – 15 Jan 2027, 11:59 PM PST).

- [Requirement checklist](docs/submission/checklist.md) — status, evidence and remaining owner actions
- [Agent Toolkit proof](docs/submission/agent-toolkit-proof.md)
- [Demo video script](docs/submission/demo-video-script.md) — under three minutes, with required competition disclosure and description format
- [Builder Center article draft](docs/submission/builder-center-article.md) — 500+ words, covers overview, “aha” moment, tips, lessons, cost and links

The public demo-video URL and published Builder Center article URL are added to the Builder Center submission and this README when final.

## Licence and data credits

Code: [MIT](LICENSE). Gona is original work first published for this competition.

- **FEWS NET / HDX:** Nigeria market price data, [HDX weekly prices](https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282) and monthly series [15069](https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json) / [15067](https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json), accessed 23 Dec 2026. `research/giwa.csv` is a Gona extract; confirm applicable redistribution terms before republishing large extracts. Analysis and scenarios are Gona's, not endorsed by FEWS NET.
- **NAERLS:** Agricultural Performance Survey 2024 (state production costs; chapter 10) and 2025 wet-season executive summary (national context).
- **GeoBoundaries / GRID3:** Nigeria ADM1 boundaries, 2022, CC BY 4.0; simplified locally with Shapely 2.2.

See [data source audit](docs/research/04-data-source-audit.md) and [rice and soya provenance](docs/research/11-rice-and-soya-nigeria.md) for limitations.
