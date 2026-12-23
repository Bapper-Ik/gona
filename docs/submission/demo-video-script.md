# Demo video script — target 2:35 (hard limit under 3:00)

**Rules this script satisfies**

- Less than 3 minutes (target 2:30–2:45; judges need not watch beyond 3:00).
- Clear **verbal mention** of the AWS Amplify your Ideas Competition.
- Video description **begins with** `#AWSAmplifyCompetition`.
- Public upload to YouTube, Vimeo, Facebook Video or Youku.
- No third-party trademarks, copyrighted music or other unlicensed material. Use **no background music** (voice + screen recording only), and avoid showing unrelated branded tabs, extensions or desktop icons.
- Show the **live public URL**, not localhost.

## Before recording

1. Use a clean browser window or clear `localStorage` for the preview origin so the example plan is pristine.
2. Close notifications, email, chat and unrelated tabs. Hide bookmarks bar if it shows third-party sites.
3. Set screen/window to 1280×720 or 1920×1080. Test microphone levels.
4. Open the live app: <https://atn-season-planner.amplify.app>.
5. Rehearse once. The spoken script below is about 420–470 words; at a calm pace it fits in 2:50 with screen actions and trims to under 2:40 if needed.

## Recording script

| Time | Visual | Voiceover |
|---|---|---|
| 0:00–0:12 | Overview page, hero card and stress test | “A farm budget can look profitable on paper and still run out of cash before harvest. I’m going to show you Gona — Hausa for farm — a season planner for Nigerian growers. **This video was made for the AWS Amplify your Ideas Competition.**” |
| 0:12–0:35 | Point to hero margin, budget/land/cost cards, land allocation ring, stress bars and the amber gap callout | “Gona is for smallholder growers and advisers comparing white maize, white cowpea, paddy rice and soya beans. This example farm has two hectares and ₦1.2 million. The overview shows the estimated cash margin, how the land is split, and what happens under a stress test: lower price, lower harvest and higher costs. Here, the plan is short ₦120,000 before sale.” |
| 0:35–1:00 | Click **Edit plan**. In the planner, show **Farm inputs**, set **Protected reserve** to `100000`, press Enter/blur, point to the updated overview or result gap | “On the planner, inputs are simple: land, cash and a protected reserve. If I set aside ₦100,000 that I don’t want to spend, Gona recalculates immediately. The gap grows to ₦220,000, because that money is no longer available to fund the season. No account or live price feed is needed.” |
| 1:00–1:30 | Show **Crop budgets** with four crops; click **Calculate from expenses** on white maize, show the ten categories, close/apply; point to per-hectare cost and break-even | “Each crop has its own budget. I can enter a manual per-hectare total, or open the expense calculator and break it into land preparation, seed, fertiliser, crop protection, labour, irrigation, harvesting, transport, rent and other costs. The break-even offer per bag updates from the crop’s cost, saleable kilograms, weighed bag size and selling fees. All of these numbers are fictional examples and should be replaced with dated local quotes.” |
| 1:30–1:55 | Scroll to **Stress test**, move a slider or show a replay; show disabled incompatible crops; scroll to land-split comparison table | “The stress test lets me change net price, harvest and costs together. Historical replays apply real 2023–24 cost changes to rice and soya, or June-to-October market price changes to maize and cowpea. Replays are examples, not forecasts, and incompatible crops are clearly disabled. Below, Gona compares every quarter-plot allocation instead of telling me what to plant.” |
| 1:55–2:15 | Open **Recommendations**; point to top banner, summary cards and ranked table; click **Open in planner** on a row | “Recommendations ranks the allocations deterministically: profitable and affordable first, then affordable losses, then the smallest cash gap. The top choice opens straight back into the planner. The aim is to show the trade-off between margin and surviving a cash shock.” |
| 2:15–2:30 | Open **Assistant**, show greeting, plan snapshot and ask a suggested question (e.g. break-even offer per bag); point to the answer and `Amazon Bedrock` badge | “The optional assistant explains the plan in plain language. It sends a validated snapshot of the same numbers to Amazon Bedrock with strict grounding rules, checks every figure against that snapshot, and falls back to a local guide if needed. It refuses price forecasts or agronomic advice, and chat is never saved.” |
| 2:30–2:42 | Open **My farms**, show a named farm or create one, then quickly show **Map** and **Markets** overview | “My farms keeps separate plans in this browser. The crop map compares 2024 yield references across 36 states and the FCT, and Market intelligence compares 16 markets and flags missing price series. Plans stay on this device.” |
| 2:42–2:55 | Back to overview or planner; end on live URL/title card (optional) | “Gona was built with the AWS Amplify skill in the Agent Toolkit, adapted for server rendering and deployed on AWS Amplify. Amplify Basic is zero dollars a month within allowance; Bedrock tokens are metered and rate-limited. It is a decision aid, not a forecast or agronomic advice. The live link and code are in the description.” |

**Total target: 2:50–2:58.** Keep it under 3:00; if a click lags, shorten the farms/map/markets section or move the assistant demo earlier. Do not exceed 2:59.

## Video description (must begin with the hashtag)

```text
#AWSAmplifyCompetition

Gona (Hausa for farm) is a local-first season planner for Nigerian growers comparing white maize, white cowpea, paddy rice and soya beans. This video was made for the AWS Amplify your Ideas Competition.

Live app: https://atn-season-planner.amplify.app
Code: https://github.com/Bapper-Ik/gona
Agent Toolkit proof: https://github.com/Bapper-Ik/gona/blob/main/docs/submission/agent-toolkit-proof.md
Category: #commercial-potential

Gona is a decision aid using fictional example budgets; historical replays are examples, not forecasts. It is not agronomic advice. The assistant is grounded in your plan snapshot, uses Amazon Bedrock (metered per token, never saved server-side), and falls back to a deterministic local guide.
```

## Upload checklist

- [ ] Video is public (not unlisted or private) and under 3:00.
- [ ] Voiceover includes the exact verbal mention: “This video was made for the AWS Amplify your Ideas Competition.”
- [ ] Description starts with `#AWSAmplifyCompetition` as its first characters.
- [ ] No background music, no copyrighted clips, no unrelated third-party logos.
- [ ] Live URL shown/listed works in an incognito window.
- [ ] Copy the public video URL into `README.md`, `docs/submission/builder-center-article.md` and the Builder Center submission.
