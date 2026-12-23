# 08 · Does seasonal history improve a price estimate?

**Result: no consistent improvement.** Four months ahead on [Giwa wholesale history](05-commodity-market-analysis.md), a seasonally adjusted estimate was essentially tied with simply reusing the last price. Neither should populate a farmer's future selling price.

Run `python3 research/giwa.py`. The [script](../../research/giwa.py) reads [the frozen monthly extract](../../research/giwa.csv); attribution and refresh instructions are in the [README](../../README.md).

## Design

Use nominal ₦ per 100 kg separately for white maize and white cowpea. For each target month `t` from Jan 2019 to Jan 2025, simulate a decision at `t−4`. No interpolation. Compare only targets where all methods are available, giving 68 of 73 months per crop.

- **Carry:** price at `t−4`.
- **Last year:** price at `t−12`.
- **Seasonal ratio:** multiply the origin price by the median of all earlier ratios `P[t−12k] / P[t−4−12k]`, positive integer `k`, requiring at least three valid pairs. This permits nominal level changes while borrowing past seasonal movement.

Calculate `100 × absolute error / actual` for each positive target, then take mean and median. Lower is better.

| Crop | Method | Mean absolute % error | Median absolute % error |
|---|---|---:|---:|
| Maize | Carry | 21.1 | 18.1 |
| Maize | Last year | 34.3 | 32.8 |
| Maize | Seasonal ratio | 21.0 | 19.1 |
| Cowpea | Carry | 27.1 | 27.2 |
| Cowpea | Last year | 40.8 | 40.6 |
| Cowpea | Seasonal ratio | 27.5 | 26.9 |

The maize mean improves by about 0.1 percentage point while median error worsens. Cowpea reverses that pattern. The 68 overlapping horizons are not 68 independent seasons. These are retrospective observation-date comparisons on revised data, **not** information-vintage backtests. We cannot assume an observation was published at the decision date. They do not evaluate farm-gate accuracy, yield prediction or profitability. No significance or out-of-region claim is warranted.

## Evidence needed to revisit

Collect dated local sales, original publication vintages and pre-planting forecasts. Fix horizons by actual crop calendar and evaluate on held-out seasons and markets. Compare against both naive methods and a dated buyer quote. Measure naira error, interval coverage and how often the model falsely implies costs will be covered. Preserve joint price/yield shocks and inflation regimes. Require improvement on unseen seasons and an independently checked farm-gate conversion before displaying an actionable estimate. A probability of loss additionally needs calibrated local yield, cost and price dependence. Random draws from guessed ranges cannot supply that evidence.
