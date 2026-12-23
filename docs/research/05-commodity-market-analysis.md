# 05 · What can be said about harvest prices?

**A wholesale price describes a market, not the amount a farmer retains.** Preserve four distinct fields: a dated buyer quote, a farmer's realised sale, a wholesale reference and a consumer price. A modelled value needs its own flag.

## Coverage measured in the [source audit](04-data-source-audit.md)

| Market | WFP white maize wholesale, 100 kg: rows / last month | FEWS weekly white maize / white cowpea: nonblank observations |
|---|---|---|
| Giwa | 102 / Jan 2023 | 510 / 508 |
| Saminaka | 97 / Jan 2023 | 630 / 633 |
| Dawanau | 232 / Jan 2023 | 642 / 551 |
| Lagos | 125 / Jan 2023 | 629 / 632 at Mile 12 |

FEWS counts use local wholesale `100_kg`, nonblank value, exact product labels, last observed 18 Sep 2024 for these series. WFP rows include aggregate flags. Lagos city and Mile 12 are not assumed identical. Don't append overlapping histories as if they were distinct trades.

In WFP, 62,861 of 91,216 rows are from Borno and Yobe. All 2,063 tomato rows are retail half-kilogram observations in Adamawa, Borno or Yobe. There is no soybean label. This is a sampling limitation, not evidence that tomatoes or soybeans aren't produced or traded elsewhere.

## Giwa monthly evidence

The [FEWS white maize](https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json&page_size=250) and [white cowpea](https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json&page_size=250) responses each contain 136 records spanning 135 months, Nov 2013–Jan 2025. Nine months lack values (May–Jun 2014, Oct 2017–Apr 2018). December 2018 has two different prices for each crop. Excluding that month gives **125 usable months per crop**. Some records were updated later than their observation month. Use the observation month to label history, not the API update date.

| Giwa wholesale ₦/100 kg | June 2023 | October 2023 | June 2024 | October 2024 | Jan 2025 |
|---|---:|---:|---:|---:|---:|
| White maize | 30,875 | 28,710 | 82,625 | 72,000 | 58,825 |
| White cowpea | 45,500 | 63,625 | 169,900 | 180,000 | 107,500 |

June–October is an illustrative decision window, not a universal planting calendar. In 2023 the respective changes were −7.0% and +39.8%; in 2018 both fell, by 26.1% and 36.5%. Only nine paired years are available. This does **not** imply a 1-in-9 future probability of simultaneous decline. Intermediary spreads, moisture and grade can change independently of these prices.

**Next data request:** ask two buyers and a cooperative for dated, anonymised white-grain offers and completed sales with actual bag weights, grades, sale point, fees, payment delays and rejected quantities. Compare same-week net realised prices with the same grade and market. Until that spread is measured, never auto-fill farm proceeds from wholesale data.
