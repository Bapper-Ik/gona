# 07 · Cash model for a grower's decision

This is a proposed accounting convention, not an estimate of a typical Nigerian farm. It follows the distinctions in the [NBS harvest questionnaire](https://microdata.worldbank.org/catalog/6410/data-dictionary), file `secta3ii_harvestw5`: total harvest and condition (`sa3iiq3a–d`), conversion (`sa3iiq1_conv`), sale timing (`q5a/b`), [quantity sold](https://microdata.worldbank.org/catalog/6410/variable/F88/V3681?name=sa3iiq6), value (`q7`) and venue (`q8`). Each recorded quantity needs its own unit check.

## From harvest to money retained

1. `harvest kg = planted ha × harvested kg per planted ha`. If a grower gives a total instead, use it directly. For local measures ask for weighed kg, moisture/condition and grade. Never assume the bag size.
2. `saleable kg = harvest − loss − home use − seed − in-kind commitments − unsold stock`, in the same condition. Reject inconsistent allocations. If starting with kg already available for sale, skip these deductions.
3. `net price/kg = confirmed offer/kg × (1 − commission rate) − per-kg deductions`. Apply a commission only to the amount it actually covers. Do not deduct seller freight on a buyer-pickup quote, or charge the same cost twice.
4. `cash margin = saleable kg × net price − remaining cash costs`. Include seed, field preparation, fertilizer, labour paid, protection, irrigation, bags, fixed haulage, rent, interest and fees. Track debts repaid in kind separately to avoid counting the financed input twice. Exclude principal from expenses; include its repayment in cash flow.
5. `break-even net price = remaining cash costs / saleable kg`. If nothing can be sold, show cash exposure and no finite break-even. With positive net price, `break-even kg = remaining cash costs / net price`. For multiple crops, solve for one holding the other proceeds fixed, not a blended price per kg.
6. `cash balance by date = opening cash + cumulative receipts and loan draws − cumulative cash payments including principal`. The maximum negative balance determines extra funding needed. A positive final margin does not cover a bill due before sale. With no dates, label an all-costs-upfront assumption explicitly.

Report **cash margin**, not full profit. Show noncash family labour, owned-land opportunity cost, depreciation, home consumption and stock value separately for an economic-return view. Show missing items and whether each figure is observed, quoted or assumed.

## Worked example — invented figures

A grower expects 2,000 kg. They reserve 100 kg for food, 50 kg for seed and 50 kg for losses. A buyer offers ₦47,000 per verified 100 kg; the grower pays ₦20/kg to deliver. Remaining cash costs are ₦650,000.

- 1,800 kg × ₦450 = ₦810,000; cash margin **₦160,000**.
- Break-even **₦361.11/kg net** rounded for display, or a gross delivered offer of at least **₦38,112 per 100 kg** rounded up to whole naira.
- With 20% less saleable quantity and a 20% lower **net** price, receipts become 1,440 × ₦360 = ₦518,400. At unchanged costs the cash loss is **₦131,600**.

For production use integer kobo or decimal arithmetic and explicit rounding. Show the arithmetic in familiar sale units and allow a buyer-pickup comparison. For an offer in an unweighed bag, allow a same-bag budget only if sale and quantity use the same measure; never compare it to kilograms silently.
