# Building Gona on AWS Amplify: Can a grower afford to finish the season?

**Category:** #commercial-potential

In Gona’s example budget, a Nigerian grower expects to earn a cash margin of **₦291,250** on two hectares of farmland. Yet a 10% increase in production costs would leave the grower **₦120,000 short before the first sale**.

Both figures matter when deciding what to plant. The first tells the grower what could remain after selling the harvest and paying production costs. The second tells them whether they have enough cash to reach harvest in the first place.

I built [Gona](https://atn-season-planner.amplify.app/), named after the Hausa word for farm, to help smallholder growers and agricultural advisers in Nigeria answer both questions before committing land and money. A grower who farms in both the wet and dry seasons can keep separate budgets for the same land, comparing white maize, white cowpea, paddy rice and soya beans. That makes it possible to account for dry-season irrigation costs without changing the wet-season plan.

## What a household reserve changes

Consider the fictional farm behind those figures. The grower has ₦1.2 million available and plans to plant 1.5 hectares of white maize and half a hectare of white cowpea. At the entered costs, the plan uses the entire budget.

In the [season planner](https://atn-season-planner.amplify.app/planner/), I can test what happens if the net selling price and saleable harvest each fall by 20% while production costs rise by 10%. I can then set aside ₦100,000 for household expenses and see how much financing the farm itself requires.

| Budget item | Original plan | Stress scenario | Same stress scenario with a household reserve |
|---|---:|---:|---:|
| Cash available for farming | ₦1,200,000 | ₦1,200,000 | ₦1,100,000 |
| Production costs due before sale | ₦1,200,000 | ₦1,320,000 | ₦1,320,000 |
| Cash shortfall before sale | ₦0 | ₦120,000 | ₦220,000 |
| Cash margin after sale | ₦291,250 | −₦365,600 | −₦365,600 |

The last two columns illustrate a distinction that is easy to miss in a conventional budget. Protecting household cash increases the funding gap by ₦100,000, but it leaves the farm’s margin unchanged. The grower can now compare smaller maize allocations to see which ones fit the available budget and how much income each would sacrifice under the original assumptions.

Gona also calculates the minimum buyer offer that covers each crop’s entered cash costs. In this example, white maize needs **₦38,112 per 100 kg bag**. A grower can replace the example figures with a dated buyer quote, a measured bag weight, expected saleable kilograms and local selling fees.

## The finding that changed the product

My original plan was to estimate harvest prices. Before building that feature, I tested whether seasonal patterns in wholesale prices from Giwa, Nigeria, could improve on a simple benchmark: using the most recent price as the estimate four months ahead.

Across 68 comparable months per crop, the seasonal model reduced the mean absolute percentage error for maize from 21.1% to 21.0%. For cowpea, the error increased from 27.1% to 27.5%. The [full analysis](https://github.com/Bapper-Ik/gona/blob/main/docs/research/08-predictive-modelling.md) covers one wholesale market, and the prices growers receive at the farm gate can differ. I found too little evidence to justify putting a forecast into a grower’s budget.

That result changed the question at the centre of Gona: **What price would make this plan viable?**

Historical data still has a useful role. The [market intelligence page](https://atn-season-planner.amplify.app/markets/) lets growers apply past June-to-October maize and cowpea price changes from 16 markets to their own budgets. For paddy rice and soya beans, Gona offers historical production-cost comparisons where verified figures are available. I excluded milled-rice prices because they describe a different product from the paddy a grower sells.

## How I built Gona on AWS Amplify

![Gona calculates budgets in the browser. For chat, the AWS Amplify API recalculates the plan, sends a summary to Amazon Bedrock and checks the response.](../architecture/gona-architecture.png)

I used the AWS Amplify skill in the AWS Agent Toolkit to configure hosting, connect the GitHub repository and deploy the Next.js application on AWS Amplify Gen 3. I documented the [skill installation and deployment process](https://github.com/Bapper-Ik/gona/blob/main/docs/submission/agent-toolkit-proof.md) so other builders can follow the implementation.

The planning engine runs in the browser. It divides the available land into four equal plots and compares every way to allocate them among the selected crops. With all four crops selected, that produces 35 possible allocations. Gona checks each against the original and stressed budgets, then ranks affordable options by their stressed cash margin. If every affordable option loses money, the application shows the loss.

After the first online setup, a grower can reopen Gona without a connection, switch between wet and dry seasons, and save a revised budget. A service worker caches the application, while IndexedDB keeps the farm records on the device. A grower changing phones can export a backup and restore it on the new phone. The file contains financial details, so it needs to be kept private.

The distinction between a budget and a payment matters once planting starts. Suppose a grower budgets ₦50,000 per hectare for maize seed. On 1.5 hectares that is ₦75,000. If the grower pays ₦90,000, the expense page shows ₦15,000 over the seed budget. Adding the payment to the planned cost would count the same seed twice. Instead, Gona shows the two amounts side by side, including in the PDF an adviser can download in English or Hausa.

The optional season assistant uses a single server route, which I added through the Amplify Next.js adapter. That route runs the same TypeScript calculations as the browser and sends a summary to Amazon Nova Micro through Amazon Bedrock. Offline, a rule-based guide explains the figures directly on the device.

One test showed why that separation matters. The model quoted the correct break-even price but gave an incorrect explanation of the arithmetic. I now supply the calculated figures directly and check recognised naira amounts and percentages against the plan and reference notes. If a figure fails that check, a local guide answers instead. The check cannot tell whether a valid figure belongs to the right crop, so growers can compare the explanation with the planner.

**A practical tip for builders:** Test the calculation and the explanation separately. I checked Gona’s allocation results against an independent Python calculation. For the assistant, I also tested what happened when the model was unavailable or a user asked for a guaranteed future price. A test that checked only the final number would have missed the faulty explanation.

## Operating costs

AWS Amplify Basic costs **$0 per month within its included allowances**. The planner requires no hosted database. Amazon Bedrock bills separately for the optional assistant.

At the Stockholm Nova Micro rates I checked on 23 December 2026, a workload of 1,000 questions averaging 2,000 input tokens and 300 output tokens each would cost approximately **$0.12** before taxes or credits. This is a usage estimate. Actual charges depend on request volume and token counts, including generated responses that Gona later rejects. See [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) and [Amazon Bedrock pricing](https://aws.amazon.com/bedrock/pricing/).

## The commercial opportunity and the next test

The first customers I would approach are agricultural cooperatives that help members prepare seasonal budgets. An adviser could enter local quotes during a farm visit, compare alternative planting plans and leave the grower with a printed budget showing the minimum acceptable offer and the cash required before sale.

If I were starting again, I would test a paper version of that budget with growers before building the expense editor. I have verified the calculations, but I have yet to establish whether the presentation helps people make better decisions in the field.

For a pilot, I would compare the time advisers spend preparing budgets with and without Gona. I would then ask each grower to identify the break-even offer, explain the funding gap and describe what changes when they protect household cash. Those results would help me assess whether a cooperative would pay for the service and which parts of the planner need further work.

The most important question for that pilot is one a grower should be able to answer before buying seed: **If costs rise, can I still finish the season without spending the money my household needs?**

## Project links

- [Try Gona on AWS Amplify](https://atn-season-planner.amplify.app/)
- [Explore the source code and research on GitHub](https://github.com/Bapper-Ik/gona)
- [Watch the application demo](DEMO_VIDEO_URL)
