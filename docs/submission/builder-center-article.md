# Gona: before the season starts, can your cash survive the shocks?

*Draft for AWS Builder Center — replace `[DEMO_VIDEO_URL]` with the public video URL before publishing.*

**Designated category:** `#commercial-potential`

**Live application:** [https://atn-season-planner.amplify.app](https://atn-season-planner.amplify.app)  
**Code repository:** [https://github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona)  
**Demo video:** [DEMO_VIDEO_URL]

## The problem: a good harvest can still end in a cash crunch

Smallholder farmers in Nigeria make planting decisions before the season's prices, yields and costs are known. Many plan around expected harvest income, yet most of the money goes out first: land preparation, seed, fertiliser, crop protection and labour all have to be paid before anything is sold. When costs rise or prices fall, a plan that looked profitable on paper can run out of cash halfway through the season, forcing a grower to sell early, borrow at a bad rate or abandon part of the farm.

I built **Gona** (from the Hausa word for farm), a local-first season planner for Nigerian growers, extension workers and farm advisers comparing four crops: white maize, white cowpea, paddy rice and soya beans. A user enters available cash, a protected reserve, land size and per-hectare costs; Gona shows the break-even bag offer, compares every quarter-plot land allocation and stress-tests the plan against lower prices, lower harvests and higher costs. It also has a deterministic recommendations page, named farm profiles stored in the browser, a 36-state crop map with NAERLS 2024 reference yields and costs, a market intelligence page that compares FEWS NET maize and cowpea price moves across 16 markets and replays NAERLS rice and soya cost shocks, and an optional season assistant that explains the current plan in plain language.

It is deliberately not a price-forecasting app. The goal is narrower and more useful: **help someone see the cash gap before they commit land and money**, and explain what offer covers their costs.

## The build

Gona is a Next.js 16 App Router app with React 19, TypeScript, Tailwind CSS v4 and shadcn/ui, hosted on AWS Amplify Gen 3 through its Next.js adapter. Most pages are static and calculations run in the browser, while one server route (`/api/assistant/`) powers the optional assistant. There are no user accounts, no database, no analytics and no live price APIs. Farm profiles and plans are saved only in that browser's `localStorage`; assistant chat lives only in the open tab and is never saved on a server.

I installed the **aws-amplify skill** from the AWS Agent Toolkit and followed its Gen 3 getting-started, core-app, troubleshooting, deployment and AWS-integration guidance. I created the Amplify app with `aws amplifygen3 create`; the first release used a static export, then I switched `amplify.jsonc` and the app build settings to `npx @aws-amplifygen3/adapter-nextjs` publishing `.amplify/` so a Node.js route could run. For the assistant, I verified model access, created a managed Bedrock integration pinned to the EU Nova Micro inference profile (`eu.amazon.nova-micro-v1:0`, `eu-north-1`) and connected it to production and preview, letting Amplify inject the server-side region/model variables and scope the environment role. The first static deployment hit an `EMFILE` build failure; following the skill's troubleshooting notes, direct Lucide imports and bounded Rollup concurrency reduced transformed modules from 1,649 to 19, and the build passed. The skill-installation output, integration output and cloud evidence are recorded in the repository's `docs/submission/agent-toolkit-proof.md`.

While building, I tested the model against reference cases: four-crop land splits, itemised expense budgets, legacy single-plan saves, independent Python calculations, historical replay pairs and the zero-harvest case. Keeping the engine pure TypeScript made those checks possible in the browser, in Node tests and on the assistant server route, all from one calculation source.

## The “aha” moment: stop pretending we can predict the price

My first instinct was to build a smarter harvest-price forecast. Instead of chasing complexity, I tested whether local price data could support one. A four-month seasonal model for Giwa had mean absolute percentage errors of **21.0% for maize and 27.5% for cowpea**, barely better than simply carrying today's price forward. Around the same time, NAERLS reported national maize production costs up 29.2% in 2025 while white-maize prices had fallen sharply. The data was telling me that a confident price promise would be the least trustworthy part of the product.

So I reframed the question. Instead of “what will maize sell for?”, Gona asks: **“At what price does this crop cover my costs, and how much cash will I be short if things go wrong?”** That change made the app simpler and more honest. It also exposed a useful insight in the default example: a plan placing 1.5 hectares of maize and 0.5 hectares of cowpea spends the full ₦1.2 million budget and has a positive base margin, but a stress test with −20% price, −20% harvest and +10% costs creates a **₦120,000 shortfall**. Setting aside a ₦100,000 protected reserve raises the gap to ₦220,000. A smaller allocation to maize keeps enough cash to fit both budgets — and the recommendations page surfaces that trade-off automatically.

That is the moment I think makes Gona useful: the highest-margin plan is not necessarily the one a farmer can safely finance. Breaking even and surviving a cash shock are different questions, and they deserve to be shown side by side.

The assistant follows the same rule. Instead of letting a language model improvise farm advice, the server rebuilds the plan through the same validator and calculator and sends a deterministic snapshot to Amazon Bedrock with instructions to explain only those figures. A post-generation check compares every naira amount and percentage in the answer with the snapshot and verified notes; ungrounded, empty or failed answers fall back to a deterministic local guide. In testing, an attempt to make the assistant “guarantee” next year's Kano maize price was refused, and an answer containing an invented total was replaced by the local guide. The assistant refuses price or yield forecasts, loan schedules and agronomic prescriptions, and public protections include a 500-character question limit, 300-token output cap, 20-second timeout, same-origin check and in-memory rate limits.

## A tip for builders: use the tool's own proof

If you are building with the AWS Agent Toolkit, save the output of `aws agent-toolkit list-installed-skills` and the skill's actual build decisions as you go. More importantly, follow the skill's Gen 3 references instead of copying older Amplify tutorials. The Gen 3 flow is concise: let `amplify.jsonc` describe the build, keep the output directory honest, and check the deployed routes. If your app only needs static pages, the static export path is simple; when you need a server route, switch to the Amplify Next.js adapter and verify both static pages and the dynamic route. For an integration, check the resource and environment connection with CLI commands, deploy before expecting runtime variables, and test the unconfigured/fallback path as well as the happy path. Write down failures such as `EMFILE` and what fixed them; future maintainers and judges can see the engineering story, not just the final URL.

For Nigerian agricultural data, FEWS NET's HDX price datasets, NAERLS agricultural performance surveys and GRID3 boundaries via geoBoundaries were the resources that shaped the design. Just as valuable were the sources I rejected: milled-rice prices are not paddy prices, and unmatched market series should not be silently stitched together. Gona's research notes list those gaps openly.

## What I learned and would do differently

I learned that local-first architecture can still be honest about its boundaries. Hosting the static pages on AWS Amplify Basic, keeping plans in browser-only storage and keeping the calculation engine deterministic removes the database and account risk, and the app still works on a phone during a farm visit. The assistant adds one narrow server route, and it earns that complexity by being strictly grounded, rate-limited and optional. The important lesson was to keep the model on a short leash: the deterministic calculator owns the numbers, and the model only explains them.

What I would do differently: I would start the user-validation sessions earlier and run a paper prototype with growers before building the full itemised expense editor. The current budgets are fictional examples drawn from research averages, not observed farm records. The seven-day schedule includes a field validation script, but real interviews have not yet been completed and Gona does not claim measured income gains. A second change would be to add a small end-to-end browser test to the repository from day one, alongside the model tests.

If I had another week, I would run those interviews, check whether growers actually understand the break-even and gap outputs, and add more verified local cost pairs. The calculation model is ready for better inputs; the priority now is learning whether the outputs change real planting decisions.

## What it costs to run

Gona's fixed platform cost is **$0/month** on the **AWS Amplify Basic plan** as of 23 December 2026. AWS lists Basic at $0/month with up to 25 apps, two environments per app, 5 vCPU-hours of compute (shared with builds), 400 GB-hours of memory, 100 GB of data transfer and one million CDN requests per month. On Basic, resources pause at the allowance until the next month and AWS does not charge overages. Gona has no database, authentication, analytics, custom domain or live price API; most pages are static, and the Next.js adapter serves one Node.js route for the optional assistant.

The assistant adds a **metered Amazon Bedrock cost**, which I disclose directly: Nova Micro EU Ireland list prices checked on 23 December 2026 are $0.00004 per 1,000 input tokens and $0.00016 per 1,000 output tokens. With output capped at 300 tokens and a compact plan snapshot, a typical answer costs well under $0.001. Same-origin checks, body and history caps, per-connection and per-instance rate limits, a 20-second timeout and automatic local fallback keep spend bounded and avoid model calls when Bedrock is unavailable or an answer fails grounding. The in-memory limits are best-effort per instance rather than an account-wide quota, so for a wider public launch I would add an AWS Budgets alert. If usage outgrows Basic, the optional Pro plan is $20/month. Pricing source: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) and Amazon Bedrock pricing checked 23 December 2026.

## Links

- **Live app:** [https://atn-season-planner.amplify.app](https://atn-season-planner.amplify.app)
- **GitHub repo:** [https://github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona)
- **Demo video:** [DEMO_VIDEO_URL]
- **Agent Toolkit proof:** [https://github.com/Bapper-Ik/gona/blob/main/docs/submission/agent-toolkit-proof.md](https://github.com/Bapper-Ik/gona/blob/main/docs/submission/agent-toolkit-proof.md)
