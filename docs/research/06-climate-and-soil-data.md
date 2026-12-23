# 06 · Zaria climate and soil checks

Test location **11.08°N, 7.72°E**, a Zaria-area reference, not a geolocated Giwa farm. Summed daily precipitation for calendar 2024. A single location-year is a diagnostic, not a validation study.

| Product and reproducible query | 2024 precipitation |
|---|---:|
| [NASA POWER daily MERRA-2, `PRECTOTCORR`, LST](https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR,T2M&community=AG&longitude=7.72&latitude=11.08&start=20240101&end=20241231&format=JSON) | 1,343.84 mm, 366 days |
| [Open-Meteo default archive, Africa/Lagos](https://archive-api.open-meteo.com/v1/archive?latitude=11.08&longitude=7.72&start_date=2024-01-01&end_date=2024-12-31&daily=precipitation_sum,temperature_2m_mean&timezone=Africa%2FLagos) | 678.8 mm, 366 days |
| [Open-Meteo explicitly selecting ERA5](https://archive-api.open-meteo.com/v1/archive?latitude=11.08&longitude=7.72&start_date=2024-01-01&end_date=2024-12-31&daily=precipitation_sum&timezone=Africa%2FLagos&models=era5) | 905.4 mm |
| [NAERLS 2024, Table 3.3, Zaria station](https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf) | Printed total 999 mm; displayed monthly values sum to 1,018 mm |

POWER and the default archive differ by 665.04 mm. The archive returned grid centres near (11.072, 7.746) and (11.0, 7.75) for the two settings. Grid resolution, source, time standard, gauge coverage and report transcription need checking. The station's printed total itself needs reconciliation. Do not select the product closest to one printed number, average them together or translate the difference into a crop loss.

- **Climate inputs:** fix model version and time zone, reject sentinels such as POWER's −999, check all dates, then compare multiple seasons against quality-controlled local gauges. Measure onset, dry-spell length and growing-season totals. Historical weather does not predict next year's rain. [Open-Meteo free service terms](https://open-meteo.com/en/terms) restrict commercial use; licensing of data and service access are separate.
- **Soil:** [SoilGrids pH query](https://rest.isric.org/soilgrids/v2.0/properties/query?lon=7.72&lat=11.08&property=phh2o&depth=0-5cm&value=mean) responded once, then timed out. [ISRIC documentation](https://docs.isric.org/globaldata/soilgrids/) reports a service pause and CC BY 4.0 for maps. Check cached tile options later. A grid cell cannot establish plot fertility.
- **Unresolved:** [NiMet](https://nimet.gov.ng/) browser check; tested CHIRPS v2 Africa monthly paths returned 404. Neither result proves data are unavailable. Seek station records through partners. A later water model should benchmark against [FAO AquaCrop](https://www.fao.org/aquacrop/en/) and local trials.

**Pilot rule:** let growers directly vary saleable quantity or enter a known cost of additional irrigation. Don't turn “three weeks late” into a percentage yield loss without a calibrated crop, cultivar and location model.
