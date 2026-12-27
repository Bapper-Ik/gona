# Gona: Can a grower afford to finish the season?

## Short description

Gona helps Nigerian growers compare crop budgets, check a buyer’s offer and see how much cash they may need before harvest. Try a two-hectare plan with a ₦291,250 cash margin and see how a 10% cost increase creates a ₦120,000 funding gap.

## Project description

**Category:** Commercial Potential · #commercial-potential

[Open Gona](https://atn-season-planner.amplify.app/) · [Watch the demo](DEMO_VIDEO_URL) · [Read the build article](ARTICLE_URL) · [View the code](https://github.com/Bapper-Ik/gona)

### A profitable plan can still run out of cash

A grower has ₦1.2 million to farm two hectares. The plan is to plant white maize on 1.5 hectares and white cowpea on the rest. At the expected harvest and buyer offers, the farm stands to earn a cash margin of ₦291,250.

There’s one problem. The grower has already committed every naira of the budget to production. If costs rise by 10%, the grower needs another ₦120,000 before selling a single bag.

I built Gona to make that shortfall visible while there’s still time to change the plan. The figures above come from the fictional budget you can explore in the app.

### Try it in one minute

1. Open the [season planner](https://atn-season-planner.amplify.app/planner/) in a fresh browser session. Check the maize break-even offer: **₦38,112 per 100 kg bag**.
2. Enter `100000` under **Protected reserve** to set aside money for the household. The stressed funding gap rises from **₦120,000 to ₦220,000**. The projected margin stays the same.
3. Open **Recommendations** from the menu. Compare the original split with one that fits both budgets. Check the stressed margin: even a plan the grower can afford may lose money.

### Why I chose stress testing

I tested whether seasonal patterns in Giwa wholesale prices could improve four-month price estimates. The results were mixed for maize and cowpea. Rather than build an unreliable estimate into someone’s budget, I gave growers a way to test their own buyer offers against historical changes.

Gona compares up to 35 land allocations across white maize, white cowpea, paddy rice and soya beans. Growers can replay maize and cowpea price changes from 16 markets, or test historical production-cost changes for rice and soya beans in eight states.

### How it works on AWS

![Gona’s browser calculator connects to an AWS Amplify API for optional explanations from Amazon Bedrock.](../architecture/gona-architecture.png)

I used the AWS Agent Toolkit’s Amplify skill to build and deploy Gona on AWS Amplify Gen 3. Once the app shows **Ready offline**, growers can reopen it without a connection, switch between wet and dry seasons, record payments and download an English or Hausa PDF. Each report compares actual spending with the saved budget and shows how three scenarios affect the same plots.

The optional assistant uses Amazon Nova Micro through Amazon Bedrock to explain the plan. The server calculates the figures using the same TypeScript code as the planner. A local guide can answer when the model is unavailable or its figures fail a consistency check.

[See the AWS Agent Toolkit and deployment evidence](https://github.com/Bapper-Ik/gona/blob/main/docs/submission/agent-toolkit-proof.md)

### Who I would pilot it with

My first commercial test would be with a cooperative whose advisers prepare budgets with growers. I would measure how long each review takes and ask growers to explain their break-even offer and funding gap in their own words. Those results would help establish whether the service is worth paying for.
