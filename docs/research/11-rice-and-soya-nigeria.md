# 11 · Paddy rice and soya beans across Nigeria

**23 December 2026 · Decision:** use state harvest references and observed cost changes, but require a local buyer offer. Start field validation in **Benue** for both crops, **Niger** for rice and **Kano** for a contrasting cost history. Add **Oyo** to test whether the workflow transfers beyond northern markets. These are research priorities, not a ranking of where to farm.

## Why more than one state matters

The [NAERLS 2025 wet-season executive summary, §§8–10](https://naerls.gov.ng/wp-content/uploads/2025/10/Agricultural-Performance-Survey-2025-Wet-Season-in-Nigeria-Executive-Summary.pdf) estimates Nigerian rice production at 9.4 million tonnes in 2025 versus 9.1 million in 2024. Niger led output, Kogi cultivated the most land. Soya production was estimated at 951,702.5 tonnes, up 0.4%, while production cost per hectare rose 36.8%. Benue contributed 207,969.2 tonnes (about 22%), followed by Kaduna, Kano and Taraba. Production volume alone does not measure farm profitability.

The [2024 wet-season survey](https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf), tables 12.1 and 12.7, shows rice yields from 1.03 t/ha (Abia) to 3.58 (Kano), and reported soya yields from 0.33 (Ekiti) to 2.45 (Benue). These are state estimates across different farms. Sales may be substantially lower after drying, grading, losses, home use, seed and debt repayments. The planner shows references separately and does not set quantities automatically. The original Giwa research remains applicable to maize and cowpea there.

| State | Rice harvested kg/ha | Soya harvested kg/ha | What to verify locally |
|---|---:|---:|---|
| Benue | 2,030 | 2,450 | Check the unusually high reported soya yield against measured dry sales and area. |
| Niger | 2,510 | 530 | Compare rainfed and irrigated rice costs, paddy pickup versus mill delivery. |
| Kano | 3,580 | 1,170 | Separate high input spending from yield differences. |
| Kaduna | 2,380 | 1,060 | Get processor offers and farm bills; state cost rows missing in tables 10.3a/b. |
| Taraba | 2,090 | 1,410 | Verify distances to buyers and seasonal access. |
| Oyo | 1,670 | 700 | Check bag conversions and local selling terms. |
| Ebonyi | 2,390 | — | Rice case; no soya row in table 12.7. |

The [complete state file](../../src/regional.json) includes 36 states plus FCT for rice, maize and cowpea. Soya covers 19 states plus FCT. A missing row means unreported here, never zero production or unsuitable land.

## Which historical shocks can we defend?

The table uses **nominal ₦/ha**, transcribed from [NAERLS 2024](https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf) §10. We selected eight areas with readable cost pairs and yields for both crops. **Column order changes across zones:** rice is third in 10.1a, first in 10.2a and 10.3a and third in 10.7. Percentages below are recomputed from the amounts, not the printed change column. These are state aggregates, not longitudinal bills from identical plots.

| Area · tables | Rice 2023 → 2024 | Change | Soya 2023 → 2024 | Change |
|---|---:|---:|---:|---:|
| Benue · 10.1a/b | 480,000 → 684,475 | +42.6% | 415,000 → 666,500 | +60.6% |
| FCT · 10.1a/b | 580,000 → 600,730 | +3.6% | 495,000 → 540,000 | +9.1% |
| Gombe · 10.2a/b | 300,000 → 450,000 | +50.0% | 150,000 → 200,000 | +33.3% |
| Kano · 10.3a/b | 324,000 → 847,000 | +161.4% | 170,000 → 350,000 | +105.9% |
| Nasarawa · 10.1a/b | 472,000 → 800,000 | +69.5% | 182,000 → 230,000 | +26.4% |
| Oyo · 10.7 | 450,000 → 600,000 | +33.3% | 360,000 → 420,000 | +16.7% |
| Plateau · 10.1a/b | 340,000 → 544,000 | +60.0% | 120,000 → 268,000 | +123.3% |
| Taraba · 10.1a/b | 370,000 → 400,000 | +8.1% | 300,000 → 330,000 | +10.0% |

**Experiment:** apply the ratios, not the old costs, to a fictional one hectare of each crop. With rice costing ₦800,000 and soya ₦500,000, respectively selling 2,200 kg at ₦460/kg net and 1,000 kg at ₦690/kg net, base receipts are ₦1,702,000. The Benue replay increases total cost to ₦1,943,804. A **₦402,000 margin becomes a ₦241,804 loss** at fixed prices and sales. This is a sensitivity test, not an estimate of a Benue household's outcome. It assumes the whole budget changes proportionally. If costs are already contracted, adjust exposure manually.

**Why saleable weight matters:** with Benue's historical soya cost and all 2,450 kg/ha sold, the cost-only threshold is about ₦272/kg. Selling only 80% raises it to about ₦340/kg before seller charges. Combining state statistics like this illustrates arithmetic, not an actual farm's break-even or a current offer.

## Price evidence and remaining gaps

- [FEWS NET](https://fdw.fews.net/api/marketprice/?country_code=NG&format=json&page_size=1&product=Paddy): Nigerian product queries for `Paddy`, `Soya`, `Soy`, `Soybean` and `Soya bean` returned zero matches. In the [weekly XLSX](https://fdw.fews.net/api/marketpricefacts/?dataset=FEWS_NET_Staple_Food_Price_Data&country=NG&format=xlsx&fields=website&end_date) the nonblank rice observations were local milled (17,404) or imported 5% broken (16,007). Neither represents paddy. No soy-labelled prices were found.
- [WFP Nigeria](https://data.humdata.org/dataset/wfp-food-prices-for-nigeria): 1,392 wholesale `Rice (local)` rows do not identify paddy; explicitly milled and imported categories are also unsuitable. The NAERLS 2025 price comparison is **milled rice**. No universal milling conversion is assumed.
- [FAOSTAT](https://bulks-faostat.fao.org/production/datasets_E.json): the checked producer-price file's latest Nigerian local-currency/tonne records were 2020 for rice and 2013 for soya. Production figures also differ by source: QCL reports 1.15m tonnes of soya in 2024 versus NAERLS's 947,952.08. Their year-on-year direction differs. Keep series separate until survey periods, estimation and revisions are reconciled.
- [NBS GHS-Panel Wave 5](https://microdata.worldbank.org/catalog/6410/data-dictionary): `secta3ii_harvestw5` metadata lists 545 rice (1110) and 276 soya (2220) crop records. These are unweighted records, not verified sales. Authorised microdata analysis must distinguish condition, sale venue, sale date, value, conversion and quantity. [AFEX](https://africaexchange.com/data-intelligence-portal) advertises historical access; product grade, permissions and local coverage still require confirmation.

**Market expansion for maize and cowpea:** the planner includes 120 additional paired year/market observations across 15 markets, plus nine Giwa pairs. For each new market take the arithmetic mean of at least three distinct weekly dates in June and October, separately for both local white grains, wholesale ₦/100 kg, 2015–23. Use October divided by June. Reject conflicting same-date quotes. No 2024 October in the weekly snapshot. Giwa retains its original monthly source. These are price changes, unlike the rice/soya cost shocks; no scenario transfers a commodity's shock to another. In 2023 white maize rose 4.9% in Dawanau and 40.4% in Mile 12 while Giwa fell 7.0%. These changes do not establish a profitable trading route.

## Field research priorities

1. **Rice:** record upland/lowland, irrigation and pumping costs, hired labour, threshing, drying, moisture, accepted paddy weight, freight, deductions and payment date. A [North Central study of 387 farmers](https://doi.org/10.20525/ijrbs.v13i1.2989) reports different returns by production system in Kwara and Niger. Keep milled-output plans separate; they need measured recovery, processing costs and by-product value.
2. **Soya:** record seed, treatment/inoculation, harvesting, threshing, dry weight, foreign matter, minimum lot, buyer rejection terms and cost of transport to processor. A [Funtua study of 159 farmers](https://doi.org/10.62154/ajasfr.2026.022.01023) reports capital and price fluctuations as constraints. Both studies were reviewed through abstracts; do not transfer reported profits to the app.
3. Obtain at least two same-week buyer offers and one matched completed sale per crop and location. Record grade and payment lag. Repeat throughout the season before even testing a local price model. A state average cannot validate a buyer quote.

## Reproduce

Download the 2024 NAERLS PDF and FEWS weekly XLSX linked above. Install `pdftotext` (Poppler) and `python-calamine==0.11.0` in a Python environment. Run `python3 research/regional.py report.pdf weekly.xlsx` from the repo root. It checks the source hashes, validates each displayed yield against production/area, then writes `src/regional.json`. Revised downloads require review before changing the hashes. Cost pairs are manually transcribed in `src/model.ts`. `npm test` verifies the mixed-crop budget, coverage, cost and price replays. FEWS NET [HDX distribution](https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282) lists CC BY. Estimates and calculations here are Gona's interpretation.
