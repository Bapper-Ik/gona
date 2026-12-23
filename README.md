# Gona — season planner for Nigerian growers

**Know what your season must earn, and whether your cash survives the shocks, before you commit land and money.**

Gona (from the Hausa word for farm) is a local-first season planner for Nigerian growers, extension workers and farm advisers comparing **white maize, white cowpea, paddy rice and soya beans**. It turns farm-size, cash and per-hectare costs into break-even bag offers, land-allocation comparisons and a two-budget cash stress test. No account, backend or live price API is required.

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

![Season planner](docs/screenshots/planner.png)

![Recommendations](docs/screenshots/recommendations.png)

![Nigeria crop map](docs/screenshots/map.png)

![Market intelligence](docs/screenshots/markets.png)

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

### Why not a harvest-price forecast?

A local backtest in Giwa found a four-month seasonal model had mean absolute percentage errors of 21.0% for maize and 27.5% for cowpea, barely better than carrying today's price forward. Public white-maize prices also fell in 2025 while national production costs rose. The useful question is therefore not “what will the harvest price be?” but **“what price must I get, and could I still finish the season if costs rise?”** See [price backtest](docs/research/08-predictive-modelling.md) and [allocation experiment](docs/research/09-optimization-strategy.md).

## Data and scope

- **Crops:** white maize, white cowpea, paddy rice (unmilled) and soya beans. Milled rice, imported rice and cowpea are not treated as equivalents.
- **Storage:** browser `localStorage` only, under `gona:farms:v1` and `gona:season:v1`; saves written under the earlier `atn:*` keys are still read as a fallback and rewritten to the `gona:*` keys on the next save. Named farm profiles, plans, expenses and drafts stay on that browser profile. No analytics, trackers, accounts or server database.
- **Prices and costs:** compiled by `research/regional.py` into `src/regional.json`; audited cost pairs are transcribed in `src/model.ts`. [`docs/research/11-rice-and-soya-nigeria.md`](docs/research/11-rice-and-soya-nigeria.md) records sources, gaps and rejected series.
- **Boundaries:** GRID3 Nigeria 2022 via geoBoundaries gbOpen, CC BY 4.0. The custom SVG map is for visual comparison, not surveying.
- **Not included:** loans, default live quotes, prediction, automated agronomic advice, spraying or fertiliser recommendations.

## Built with AWS Agent Toolkit and Amplify

The **AWS Amplify skill** was installed in the AWS Agent Toolkit and used through the build, following its Gen 3 getting-started, core-app, troubleshooting and deployment references. Proof: [`docs/submission/agent-toolkit-proof.md`](docs/submission/agent-toolkit-proof.md) and the [build record](docs/architecture/system-design.md#build-record--23-december-2026).

- **Frontend:** Next.js 16 App Router static export, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (New York), Radix UI, Lucide React and Manrope.
- **Hosting:** AWS Amplify Gen 3, region `eu-north-1`, cloud app `atn-season-planner` (legacy resource name), production branch `main` connected to GitHub for deploy-on-push at [atn-season-planner.amplify.app](https://atn-season-planner.amplify.app). `amplify.jsonc` runs `npm ci`, `npm run build` and publishes `out/`.
- **Architecture:** see [system design](docs/architecture/system-design.md).

## Run locally

Requires **Node.js 24** and npm.

```sh
npm ci
npm run dev        # local development server
npm test           # 10 calculation and persistence tests
npm run typecheck  # generate route types and check TypeScript
npm run build      # static export in out/
npm run preview    # serve out/ at http://localhost:4173
```

Pushing to `main` triggers the connected Amplify production build. To deploy the local static export manually instead (after `npm run build`):

```sh
aws amplifygen3 deploy --prebuilt out
```

## Cost to run

As of **23 December 2026**, Gona runs on the **AWS Amplify Basic plan at $0/month**:

- AWS lists Basic at **$0/mo** with up to 25 apps, 2 environments per app, 5 vCPU-hours of compute (shared with builds), 400 GB-hours of memory, 100 GB of data transfer and 1 million CDN requests per month.
- Gona is a static export with **no backend, database, authentication, server rendering, paid API or custom domain**. Those features would consume the database/backend allowances; Gona does not use them.
- On Basic, unused allowances pause resources until the next month and **AWS does not bill overages**; the app itself costs **$0**.
- Builds run locally before `aws amplifygen3 deploy --prebuilt out`; the deployed `out/` directory is about 1.5 MB and 57 files.
- If usage later outgrows Basic, the **Pro plan is $20/month** with 100 vCPU-hours, 1 TB data transfer and 5 environments per app. That upgrade is optional and not needed for the competition.

Source: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) (checked 23 December 2026). AWS may change prices; no paid third-party services are used.

## Repository layout

```text
src/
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
