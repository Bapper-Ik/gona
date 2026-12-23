# Before the season starts, can your cash survive the shocks?

*Draft for AWS Builder Center — replace `[DEMO_VIDEO_URL]` with the public video URL before publishing.*

**Designated category:** `#commercial-potential`

**Live application:** [https://preview-5vm5--atn-season-planner.amplify.app](https://preview-5vm5--atn-season-planner.amplify.app)  
**Code repository:** [https://github.com/Bapper-Ik/atn-season-planner](https://github.com/Bapper-Ik/atn-season-planner)  
**Demo video:** [DEMO_VIDEO_URL]

## The problem: a good harvest can still end in a cash crunch

Smallholder farmers in Nigeria make planting decisions before the season's prices, yields and costs are known. Many plan around expected harvest income, yet most of the money goes out first: land preparation, seed, fertiliser, crop protection and labour all have to be paid before anything is sold. When costs rise or prices fall, a plan that looked profitable on paper can run out of cash halfway through the season, forcing a grower to sell early, borrow at a bad rate or abandon part of the farm.

I built **ATN — Agricultural Intelligence Network**, a local-first season planner for Nigerian growers, extension workers and farm advisers comparing four crops: white maize, white cowpea, paddy rice and soya beans. A user enters available cash, a protected reserve, land size and per-hectare costs; ATN shows the break-even bag offer, compares every quarter-plot land allocation and stress-tests the plan against lower prices, lower harvests and higher costs. It also has a deterministic recommendations page, named farm profiles stored in the browser, a 36-state crop map with NAERLS 2024 reference yields and costs, and historical FEWS NET market replays for maize and cowpea.

It is deliberately not a price-forecasting app. The goal is narrower and more useful: **help someone see the cash gap before they commit land and money**, and explain what offer covers their costs.

## The build

ATN is a Next.js 16 App Router static export with React 19, TypeScript, Tailwind CSS v4 and shadcn/ui, hosted on AWS Amplify Gen 3. The application has no backend, no user accounts and no live price APIs. Calculations run in the browser and vary deterministically, so the same inputs always produce the same answer. Farm profiles and plans are saved only in that browser's `localStorage`.

I installed the **aws-amplify skill** from the AWS Agent Toolkit and followed its Gen 3 getting-started, core-app, troubleshooting and deployment guidance. I created the Amplify app with `aws amplifygen3 create`, configured `amplify.jsonc` to build the static `out/` export and deployed with `aws amplifygen3 deploy --prebuilt out`. The first deployment hit an `EMFILE` build failure; following the skill's troubleshooting notes, direct Lucide imports and bounded Rollup concurrency reduced transformed modules from 1,649 to 19, and the build passed. The skill-installation output and cloud evidence are recorded in the repository's `docs/submission/agent-toolkit-proof.md`.

While building, I tested the model against reference cases: four-crop land splits, itemised expense budgets, legacy single-plan saves, independent Python calculations, historical replay pairs and the zero-harvest case. Keeping the engine pure TypeScript made those checks possible without a browser or server.

## The “aha” moment: stop pretending we can predict the price

My first instinct was to build a smarter harvest-price forecast. Instead of chasing complexity, I tested whether local price data could support one. A four-month seasonal model for Giwa had mean absolute percentage errors of **21.0% for maize and 27.5% for cowpea**, barely better than simply carrying today's price forward. Around the same time, NAERLS reported national maize production costs up 29.2% in 2025 while white-maize prices had fallen sharply. The data was telling me that a confident price promise would be the least trustworthy part of the product.

So I reframed the question. Instead of “what will maize sell for?”, ATN asks: **“At what price does this crop cover my costs, and how much cash will I be short if things go wrong?”** That change made the app simpler and more honest. It also exposed a useful insight in the default example: a plan placing 1.5 hectares of maize and 0.5 hectares of cowpea spends the full ₦1.2 million budget and has a positive base margin, but a stress test with −20% price, −20% harvest and +10% costs creates a **₦120,000 shortfall**. Setting aside a ₦100,000 protected reserve raises the gap to ₦220,000. A smaller allocation to maize keeps enough cash to fit both budgets — and the recommendations page surfaces that trade-off automatically.

That is the moment I think makes ATN useful: the highest-margin plan is not necessarily the one a farmer can safely finance. Breaking even and surviving a cash shock are different questions, and they deserve to be shown side by side.

## A tip for builders: use the tool's own proof

If you are building with the AWS Agent Toolkit, save the output of `aws agent-toolkit list-installed-skills` and the skill's actual build decisions as you go. More importantly, follow the skill's Gen 3 references instead of copying older Amplify tutorials. The Gen 3 flow is concise: let `amplify.jsonc` describe the build, keep the output directory honest, deploy the prebuilt static export and check the deployed routes. For a static export, run `aws amplifygen3 deploy --prebuilt out` after `npm run build`. Write down failures such as `EMFILE` and what fixed them; future maintainers and judges can see the engineering story, not just the final URL.

For Nigerian agricultural data, FEWS NET's HDX price datasets, NAERLS agricultural performance surveys and GRID3 boundaries via geoBoundaries were the resources that shaped the design. Just as valuable were the sources I rejected: milled-rice prices are not paddy prices, and unmatched market series should not be silently stitched together. ATN's research notes list those gaps openly.

## What I learned and would do differently

I learned that local-first architecture is a feature, not a limitation. Static hosting on AWS Amplify's Basic plan, browser-only storage and a deterministic TypeScript engine mean ATN has no database to leak, no server to wake up and practically no running cost. It also works on a phone during a farm visit without requiring an account or a reliable connection after page load.

What I would do differently: I would start the user-validation sessions earlier and run a paper prototype with growers before building the full itemised expense editor. The current budgets are fictional examples drawn from research averages, not observed farm records. The seven-day schedule includes a field validation script, but real interviews have not yet been completed and ATN does not claim measured income gains. A second change would be to add a small end-to-end browser test to the repository from day one, alongside the model tests.

If I had another week, I would run those interviews, check whether growers actually understand the break-even and gap outputs, and add more verified local cost pairs. The calculation model is ready for better inputs; the priority now is learning whether the outputs change real planting decisions.

## What it costs to run

ATN runs on the **AWS Amplify Basic plan at $0/month** as of 23 December 2026. AWS lists Basic at $0/month with up to 25 apps, two environments per app, 5 vCPU-hours of compute (shared with builds), 400 GB-hours of memory, 100 GB of data transfer and one million CDN requests per month. On Basic, resources pause at the allowance until the next month and AWS does not charge overages. ATN is a static export of about 1.5 MB with no backend, database, authentication, paid API or custom domain. If usage ever outgrows Basic, the optional Pro plan is $20/month. For this competition and a small pilot, the running cost is **$0** apart from time. Pricing source: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/).

## Links

- **Live app:** [https://preview-5vm5--atn-season-planner.amplify.app](https://preview-5vm5--atn-season-planner.amplify.app)
- **GitHub repo:** [https://github.com/Bapper-Ik/atn-season-planner](https://github.com/Bapper-Ik/atn-season-planner)
- **Demo video:** [DEMO_VIDEO_URL]
- **Agent Toolkit proof:** [https://github.com/Bapper-Ik/atn-season-planner/blob/main/docs/submission/agent-toolkit-proof.md](https://github.com/Bapper-Ik/atn-season-planner/blob/main/docs/submission/agent-toolkit-proof.md)
