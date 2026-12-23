# 09 · What changes when the grower needs a cash reserve?

`python3 research/plans.py` enumerates all five half-hectare splits of two hectares, with a ₦1.2m cash ceiling. These are **fictional** fixed inputs for a decision experiment, not estimates or recommended crop mixtures. Separate plots, all costs before sale, no credit, no intercropping effects. No guarantee of agronomic feasibility.

| Per hectare | Cash cost | Quantity sold | Net price assumption |
|---|---:|---:|---:|
| White maize | ₦650,000 | 1,800 kg | ₦450/kg |
| White cowpea | ₦450,000 | 650 kg | ₦850/kg |

**Replay:** take each crop's October/June price ratio in the same historical year and apply it to that crop's assumed net price. Keep quantities and cost fixed. The nine paired years are 2015, 2016 and 2018–24. Passing wholesale percentage changes through one-for-one is deliberately illustrative. **Joint stress:** instead reduce both net prices and sale quantities by 20% and raise cash costs 10%. Receipts become 64% of base. This is an invented adverse case, not a percentile.

| Maize / cowpea ha | Cash needed | Base margin | Worst paired replay (2018) | Joint stress margin | Extra cash needed before sale under stress |
|---|---:|---:|---:|---:|---:|
| 0 / 2 | ₦900,000 | ₦205,000 | −₦198,443 | −₦282,800 | ₦0 |
| 0.5 / 1.5 | ₦1,000,000 | ₦233,750 | −₦174,440 | −₦310,400 | ₦0 |
| 1 / 1 | ₦1,100,000 | ₦262,500 | −₦150,437 | −₦338,000 | ₦10,000 |
| 1.5 / 0.5 | ₦1,200,000 | ₦291,250 | −₦126,434 | −₦365,600 | ₦120,000 |
| 2 / 0 | ₦1,300,000 | Over budget | — | — | — |

**The decision changes with the constraint.** Maximising base cash margin gives 1.5 ha maize. Requiring that the 10% cost increase be funded without borrowing leaves only the first two plans; 0.5 ha maize has the higher base margin of those. It gives up ₦57,500 of base margin and leaves ₦100,000 spare even after the cost shock. Neither strategy avoids a loss in the joint case. For plans with funding gaps, stress margins assume the extra money is found at no added cost.

**Diversification check:** a separate 50/50 split by June gross value (not land) lost 31.3% in the worst paired year, between maize alone (−26.1%) and cowpea alone (−36.5%). Mixing was not universally safer. Nine pairs are insufficient for tail probabilities.

**Next constraint to test:** let the user reserve cash for household needs and leave some land unallocated. Filter on land, monthly cash, labour peaks, water access and rotation restrictions supplied by the grower. Show competing feasible plans with their assumptions and a “none fits” outcome. If half-hectare splits are impractical, use actual plot boundaries. Exhaustive enumeration is enough here; no solver is needed until the feasible set becomes larger.
