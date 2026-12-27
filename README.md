# Gona — season planner for Nigerian growers

**Know what your season must earn, and whether your cash survives the shocks, before you commit land and money.**

Gona (from the Hausa word for farm) is a local-first season planner for Nigerian growers, extension workers and farm advisers comparing **white maize, white cowpea, paddy rice and soya beans**. It turns farm-size, cash and per-hectare costs into break-even bag offers, land-allocation comparisons and a two-budget cash stress test. An optional **season assistant** explains those figures in plain language using Amazon Bedrock, grounded in the same calculation engine and verified historical data; it does not forecast prices or give agronomic advice. No account or live price API is required.

**Live app:** [atn-season-planner.amplify.app](https://atn-season-planner.amplify.app)  
**Code:** [github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona)  
**Category:** `#commercial-potential` (AWS Amplify your Ideas Competition)  
**License:** [MIT](LICENSE)

> Gona is a decision aid, not a forecast or agronomic prescription. The starter budgets are fictional; replace them with dated local quotes and weighed bag sizes. Field validation with growers is planned, not yet completed. See [problem validation](docs/research/02-problem-validation.md) and [expanded rice and soya research](docs/research/11-rice-and-soya-nigeria.md).

![Gona season overview](docs/screenshots/overview.png)

### Try it in one minute

1. Open the [planner](https://atn-season-planner.amplify.app/planner/) in a fresh browser profile. The fictional two-hectare split earns **₦291,250** in the base case but needs **₦120,000** more cash under stress.
2. Set **Protected reserve** to `100000`. The gap becomes **₦220,000**. Margin stays the same: setting cash aside changes what you can fund, not what the crop earns.
3. Open **Recommendations**. Compare a split that fits both budgets with one that earns more in the base case. Even an affordable plan can lose money.
4. In **Season assistant**, ask “What cash gap should I cover before sale?” Check the answer against the planner. The calculator works without a model.

## What it does

| Route | Purpose |
|---|---|
| **Overview** (`/`) | Live dashboard of the active plan: estimated cash margin, farm budget, planned land, production costs, stress bars, land-allocation ring and the best affordable split. |
| **Season planner** (`/planner/`) | Enter cash, protected reserve, land and up to four crops. Edit a per-hectare budget manually or from ten itemised expense categories. Run price, harvest and cost shocks, historical replays, compare all land splits and print. |
| **Compare scenarios** (`/planner/#comparison`) | Compare the same split at base, under the current stress test and under an alternative. Moderate changes net price, harvest and costs by −10%, −10%, +10%; Severe uses −30%, −25%, +20%. Adjust these examples or select a historical replay. Swap tests to use the alternative for recommendations and assistant answers. Save the plan to retain both tests. |
| **Expenses** (`/expenses/`) | Log whole-plot production payments by date, crop and category. Compare paid amounts against the last saved crop allocation. Payments are saved separately by season and included in backups. Copying a budget starts a fresh payment history. |
| **Reports** (`/reports/`) | Download a bilingual-ready A4 report in the selected interface language. Save or discard edits first. The PDF uses the selected season’s saved plan, three scenarios, ranked split and payment ledger. Payment notes are optional. Generation runs on-device, including offline after setup. |
| **Crop recommendations** (`/recommendations/`) | Deterministic ranking of every quarter-plot allocation: profitable and affordable first, then affordable losses, then smallest cash gap. Opens any row in the planner. |
| **My farms** (`/farms/`) | Create and switch profiles. Each farm and the personal workspace can hold separate wet and dry plans by planting year. Drafts stay in memory per farm and season until saved. |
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
- The browser sends the active crop inputs, budget, split and scenario to the server. Inactive budgets, farm names and itemised breakdowns are excluded unless typed in chat. Amazon Bedrock Nova Micro (`eu.amazon.nova-micro-v1:0`, `eu-north-1`) receives instructions, the calculated snapshot and recent conversation. Output is capped at 300 tokens with a 20-second timeout and temperature 0.1.
- Instructions forbid price or yield forecasts, loan schedules and agronomic prescriptions. The server compares recognised currency and percentage tokens against the snapshot and data notes. A mismatch triggers the local guide. Matching values cannot establish that the model attributed each figure correctly; check explanations against the planner.
- The server checks browser origins and limits JSON requests to 16,000 bytes. In-memory limits of 8 requests per client address and 100 per instance per 10 minutes are best-effort, not an account-level quota.
- `src/assistant-core.ts` also provides a deterministic local guide for break-even, stress, budget, allocation, margin and data questions, used in the browser when the network fails or the server falls back.
- Chat history lives only in React state in the open tab. When the model is called, the question, up to six recent turns and the plan snapshot go to Amazon Bedrock through the Amplify integration; Gona stores no chat or plan on a server.

### Why not a harvest-price forecast?

A local backtest in Giwa found a four-month seasonal model had mean absolute percentage errors of 21.0% for maize and 27.5% for cowpea, barely better than carrying today's price forward. Public white-maize prices also fell in 2025 while national production costs rose. The useful question is therefore not “what will the harvest price be?” but **“what price must I get, and could I still finish the season if costs rise?”** See [price backtest](docs/research/08-predictive-modelling.md) and [allocation experiment](docs/research/09-optimization-strategy.md).

## Data and scope

- **Crops:** white maize, white cowpea, paddy rice (unmilled) and soya beans. Milled rice, imported rice and cowpea are not treated as equivalents.
- **Seasons:** Choose **Set season** to label an existing plan, then **Add season** for a separate example or copy. Use the year planting begins. Recheck irrigation, water and cash assumptions; no balance or earnings transfer automatically. Save edits in the planner before reloading.
- **Language:** Select **Hausa** or **English** in the header. The browser remembers the choice. The Hausa guide answers four preset budgeting questions on-device; free-form Bedrock chat is available in English. Hausa wording awaits field review.
- **Offline use:** Open the production build online and wait for **Ready offline**. Install from the browser menu or use Share → Add to Home Screen on iPhone. Open the installed app online once before disconnecting. Reopen the planner offline, switch seasons, save a change and reload. Only the local guide is available offline. The service worker is disabled in development.
- **Storage:** IndexedDB (`gona` → `workspaces` → `gona:farms:v2`) imports previous browser records on first use. Chat is not saved and resets when switching seasons. No analytics, trackers, accounts or server database.
- **Backups:** Save outstanding edits, then choose **My farms → Download backup**. Keep the unencrypted JSON private. **Restore backup** validates the file (up to 10 MB) and replaces all records after confirmation. Export before clearing site data, changing devices or switching browser profiles. There is no automatic sync.
- **Prices and costs:** compiled by `research/regional.py` into `src/regional.json`; audited cost pairs are transcribed in `src/model.ts`. [`docs/research/11-rice-and-soya-nigeria.md`](docs/research/11-rice-and-soya-nigeria.md) records sources, gaps and rejected series.
- **Boundaries:** GRID3 Nigeria 2022 via geoBoundaries gbOpen, CC BY 4.0. The custom SVG map is for visual comparison, not surveying.
- **Not included:** loans, default live quotes, price or yield prediction, automated agronomic advice, spraying or fertiliser recommendations. The assistant enforces the same boundaries and only explains entered inputs and compiled data. See [scope change note](docs/product/prd.md#change-note--season-assistant).

## Built with AWS Agent Toolkit and Amplify

The **AWS Amplify skill** was installed in the AWS Agent Toolkit and used through the build, following its Gen 3 getting-started, core-app, troubleshooting and deployment references. Proof: [`docs/submission/agent-toolkit-proof.md`](docs/submission/agent-toolkit-proof.md) and the [build record](docs/architecture/system-design.md#build-record--23-december-2026).

- **Frontend:** Next.js 16 App Router (static pages plus a server route via the Amplify Next.js adapter), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (New York), Radix UI, Lucide React and Manrope.
- **Hosting:** AWS Amplify Gen 3, region `eu-north-1`, cloud app `atn-season-planner` (legacy resource name), production branch `main` connected to GitHub for deploy-on-push at [atn-season-planner.amplify.app](https://atn-season-planner.amplify.app). Both `amplify.jsonc` and the cloud app settings run `npm ci` and `npm run build:amplify`, publishing `.amplify/` (deployment manifest, static assets and Node.js 24 compute bundle).
- **Season assistant:** Amazon Bedrock integration `gona_ai` connected to preview and production, pinned to system-defined inference profile `arn:aws:bedrock:eu-north-1:847169883901:inference-profile/eu.amazon.nova-micro-v1:0` (`eu.amazon.nova-micro-v1:0`). Amplify injects server-only `BEDROCK_REGION` and `BEDROCK_MODEL_ID` and scopes the environment role to that model. The route uses Vercel AI SDK 7, `@ai-sdk/amazon-bedrock` and `@aws-sdk/credential-providers`; no model or AWS credentials reach the browser.
- **Architecture:** see [system design](docs/architecture/system-design.md).

## Run locally

Requires **Node.js 24** and npm.

```sh
npm ci
npm run dev        # local development server
npm test           # calculation, persistence, market and assistant tests
npm run typecheck  # generate route types and check TypeScript
npm run build      # produce the Next.js build in .next/
npm run preview    # serve the built app at http://localhost:3000
```

Run `npm run build:amplify` to build `.amplify/` and bundle the nine public pages’ navigation payloads into the deployed worker. Amplify serves HTML for static page URLs even when Next.js requests navigation data. Local `BEDROCK_REGION=eu-north-1 BEDROCK_MODEL_ID=eu.amazon.nova-micro-v1:0 npm run preview` uses Next.js directly, so also verify **Ready offline** and a draft-preserving navigation on the deployed domain. Without AWS credentials the assistant uses its deterministic local guide.

## Cost to run

As of **23 December 2026**, the fixed platform cost is **$0/month** on the **AWS Amplify Basic plan**, plus pay-per-token Amazon Bedrock usage for the optional assistant:

- AWS lists Basic at **$0/mo** with up to 25 apps, 2 environments per app, 5 vCPU-hours of compute (shared with builds), 400 GB-hours of memory, 100 GB of data transfer and 1 million CDN requests per month. On Basic, resources pause at the allowance until the next month and AWS does not bill overages.
- Gona has **no cloud database, user accounts, analytics, custom domain or live price API**. Most pages are static; the Next.js adapter serves `POST /api/assistant/` as a Node.js compute route. Browser plans stay in IndexedDB; the server stores no chat or plan.
- **Amazon Bedrock** is metered separately. At the Stockholm Nova Micro on-demand rates checked on 23 December 2026 ($0.000038/1K input and $0.000152/1K output), 1,000 requests of 2,000 input and 300 output tokens each would cost about **$0.12** before taxes or credits. This is an example, not a spending cap or measured bill.
- Offline and unconfigured requests skip inference. Calls can still incur charges when the result is rejected or the client times out. Budget alerts notify; they do not stop traffic.
- If usage outgrows Basic, the **Pro plan is $20/month** with 100 vCPU-hours, 1 TB data transfer and 5 environments per app.

Sources: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) and [Amazon Bedrock pricing](https://aws.amazon.com/bedrock/pricing/) checked 23 December 2026. AWS may change prices.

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
