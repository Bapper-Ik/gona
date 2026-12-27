'use client'

import { useLanguage } from '../language'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ChartNoAxesCombined, Map, ReceiptText, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  bestCoverageYear, costShocks, marketMoves, marketNames, marketSummary, marketYearList, marketYears,
  observationCount, priceCropNames, priceCrops, type PriceCrop
} from '../../market'
import { markets, places, type Place } from '../../model'
import { selectCrops } from '../../season'
import { useSeason } from '../Shell'

const pct = (ratio: number) => `${ratio >= 1 ? '+' : '−'}${Math.abs((ratio - 1) * 100).toFixed(1)}%`
const money = (value: number) => `₦${value.toLocaleString('en-NG')}`
const tone = (ratio: number) => ratio >= 1 ? 'text-primary' : 'text-destructive'

export default function MarketHistory() {
  const {t,term} = useLanguage()
  const { plan, setPlan, ready } = useSeason()
  const router = useRouter()
  const [market, setMarket] = useState('Giwa')
  const [crop, setCrop] = useState<PriceCrop>('maize')
  const [compareYear, setCompareYear] = useState(() => bestCoverageYear('maize'))

  const years = marketYearList(market)
  const summary = marketSummary(market, crop)
  const moves = marketMoves(crop, compareYear)
  const risers = moves.filter(move => move.ratio > 1).length
  const fallers = moves.filter(move => move.ratio < 1).length
  const average = moves.length ? moves.reduce((sum, move) => sum + move.ratio, 0) / moves.length : 1

  function replayPrice(targetMarket: string, year: string) {
    const compatible = plan.active.some(c => c === 'maize' || c === 'cowpea')
    const draft = compatible ? plan : selectCrops(plan, ['maize', 'cowpea'])
    setPlan({ ...draft, scenario: targetMarket === 'Giwa' ? year : `${targetMarket}:${year}` })
    router.push('/planner/#scenario')
  }

  function replayCost(state: Place) {
    const compatible = plan.active.some(c => c === 'rice' || c === 'soya')
    const draft = compatible ? plan : selectCrops(plan, ['rice', 'soya'])
    setPlan({ ...draft, scenario: `cost:${state}` })
    router.push('/planner/#scenario')
  }

  return <>
    <div className="heading">
      <div>
        <h1>{t("Market intelligence","Bayanan kasuwa")}</h1>
        <p>{t("Historical price changes and production-cost shocks for Nigerian crops. These are stress tests, not current buyer quotes.","Sauyin farashi da kuɗin noman Najeriya na baya. Gwaje-gwaje ne, ba farashin mai saye na yau ba.")}</p>
      </div>
      <Button asChild variant="outline"><Link href="/map/"><Map/> {t("Yield map","Taswirar girbi")}</Link></Button>
    </div>

    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">{t("Price markets","Kasuwannin farashi")}
            <ChartNoAxesCombined className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{marketNames.length}</strong>
          <p className="text-xs">{observationCount} {t("paired June–October observations, 2015–2024","bayanan Yuni da Oktoba da aka haɗa, 2015–2024")}</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">{t("Cost shocks","Sauyin kuɗin noma")}
            <ReceiptText className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{costShocks.length} {t("states","jihohi")}</strong>
          <p className="text-xs">{t("Paddy rice and soya beans, 2023 to 2024","Shinkafa mai ɓawo da waken soya, 2023 zuwa 2024")}</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">{t("Yield references","Bayanan girbi")}
            <Map className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{places.length}</strong>
          <p className="text-xs">{t("States and FCT in the 2024 wet-season map","Jihohi da Abuja a taswirar daminar 2024")}</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">{t("Live quotes","Farashin yanzu")}
            <TriangleAlert className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{t("Not included","Ba a haɗa ba")}</strong>
          <p className="text-xs">{t("Always verify a dated local buyer offer","Tabbatar da farashin mai saye da kwanan wata")}</p>
        </Card>
      </div>

      <Card className="panel" id="price-moves">
        <h2><ChartNoAxesCombined/> {t("Compare maize & cowpea price moves","Kwatanta sauyin farashin masara da wake")}</h2>
        <p>{t("October vs June change in local wholesale prices from FEWS NET. Positive means prices rose between June and October. Replay applies the change to your net offers at fixed costs and saleable weight.","Sauyin farashin jumla daga Yuni zuwa Oktoba a FEWS NET. Alamar ƙari tana nuna tashin farashi. Gwajin yana sauya farashi bayan cire caji ba tare da sauya kuɗin noma ko nauyin abin sayarwa ba.")}</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div role="group" aria-label={t("Crop for market comparison","Shukar kwatanta kasuwa")} className="flex rounded-lg border bg-muted p-1">
            {priceCrops.map(name => <Button key={name} size="sm" type="button" variant={crop === name ? 'default' : 'ghost'}
              aria-pressed={crop === name} onClick={() => setCrop(name)}>{term(priceCropNames[name])}</Button>)}
          </div>
          <label>{t("Compare year","Shekarar kwatantawa")}
            <select value={compareYear} onChange={e => setCompareYear(e.target.value)}>
              {marketYears.map(year => <option key={year} value={year}>{year} · {marketMoves(crop, year).length} {marketMoves(crop,year).length===1?t("market","kasuwa"):t("markets","kasuwanni")}</option>)}
            </select>
          </label>
        </div>
        <div className="my-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">{t("Markets paired","Kasuwanni masu bayanan biyu")}</span><b className="mt-1 block text-base">{moves.length}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">{t("Average change","Matsakaicin sauyi")}</span><b className={`mt-1 block text-base ${tone(average)}`}>{pct(average)}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">{t("Prices rose","Farashi ya tashi")}</span><b className="mt-1 block text-base text-primary">{risers} {risers===1?t("market","kasuwa"):t("markets","kasuwanni")}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">{t("Prices fell","Farashi ya sauka")}</span><b className="mt-1 block text-base text-destructive">{fallers} {fallers===1?t("market","kasuwa"):t("markets","kasuwanni")}</b></div>
        </div>
        <Table className="text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow>
            <TableHead>{t("Market","Kasuwa")}</TableHead><TableHead>{term(priceCropNames[crop])} {t("move","sauyi")}</TableHead><TableHead>{t("Replay year","Shekarar gwaji")}</TableHead><TableHead><span className="sr-only">{t("Simulation","Gwaji")}</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{moves.map(move => <TableRow key={move.market} data-state={move.market === market ? 'selected' : undefined}>
            <TableCell>
              <button type="button" className="text-left font-bold text-primary underline underline-offset-2" onClick={() => setMarket(move.market)} title={`${t('Show all years for','Duba duk shekarun')} ${move.market}`}>{move.market}</button>
            </TableCell>
            <TableCell className={`font-bold ${tone(move.ratio)}`}>{pct(move.ratio)}</TableCell>
            <TableCell className="whitespace-nowrap">{move.market} · {compareYear}</TableCell>
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayPrice(move.market, compareYear)} aria-label={`${t('Replay','Gwada')} ${move.market} ${compareYear}`}>{t("Replay","Gwada")} <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">{t("Only years with both white maize and white cowpea at a market are shown. Selecting a market name updates the detailed table below.","Shekarun da aka samu bayanan farar masara da farin wake tare kawai ake nunawa. Zaɓi sunan kasuwa don duba jadawalin ƙasa.")}</p>
      </Card>

      <Card className="panel" id="price-history">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2><ChartNoAxesCombined/> {market} {t("price history","tarihin farashi")}</h2>
            <p>{t("June-to-October wholesale change by year for","Sauyin farashin jumla daga Yuni zuwa Oktoba a kowace shekara ga")} {term(priceCropNames[crop]).toLowerCase()} {t("and its pair crop.","da shukar da aka haɗa da ita.")}</p>
          </div>
          <label>{t("Market","Kasuwa")}<select value={market} onChange={e => setMarket(e.target.value)}>
            {marketNames.map(name => <option key={name}>{name}</option>)}
          </select></label>
        </div>
        {summary && <div className="my-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">{t("Paired years","Shekaru masu bayanan biyu")}</span><b className="mt-1 block text-base">{summary.count}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">{t("Average ·","Matsakaici ·")} {term(priceCropNames[crop])}</span><b className={`mt-1 block text-base ${tone(summary.average)}`}>{pct(summary.average)}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">{t("Largest rise","Tashi mafi yawa")}</span><b className="mt-1 block text-base text-primary">{pct(summary.best.ratio)} · {summary.best.year}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">{t("Largest fall","Sauka mafi yawa")}</span><b className="mt-1 block text-base text-destructive">{pct(summary.worst.ratio)} · {summary.worst.year}</b></div>
        </div>}
        <p className="mb-3 rounded-lg bg-accent p-3 text-sm text-foreground">{plan.active.some(c => c === 'maize' || c === 'cowpea') ?
          t('Replay adjusts only selected maize and cowpea offers. Costs and saleable weights stay fixed.','Gwajin yana sauya farashin masara da wake da aka zaɓa kawai. Kuɗin noma da nauyin abin sayarwa ba su canza ba.') :
          t('Replay opens a maize and cowpea plan using your existing inputs. Your saved plan stays on this device until you save again.','Gwajin yana buɗe tsarin masara da wake da bayananka. Tsohon tsarin zai kasance har sai ka sake ajiya.')}</p>
        <Table className="text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow><TableHead>{t("Year","Shekara")}</TableHead><TableHead>{t("White maize","Farar masara")}</TableHead><TableHead>{t("White cowpea","Farin wake")}</TableHead><TableHead><span className="sr-only">{t("Simulation","Gwaji")}</span></TableHead></TableRow></TableHeader>
          <TableBody>{years.map(year => <TableRow key={year}>
            <TableCell className="font-bold">{year}</TableCell>
            {[0, 1].map(i => {
              const ratio = markets[market][year]?.[i]
              return ratio === undefined ? <TableCell key={i}>—</TableCell> :
                <TableCell key={i} className={`font-bold ${tone(ratio)}`}>{pct(ratio)}</TableCell>
            })}
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayPrice(market, year)} aria-label={`${t('Replay','Gwada')} ${market} ${year}`}>{t("Replay","Gwada")} <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">{t("Source: FEWS NET. Giwa uses monthly prices; other markets use averages of at least three weekly observations per crop and month. Only paired years are shown. The replay location can differ from your state yield reference.","Tushe: FEWS NET. Giwa na amfani da farashin wata. Sauran kasuwanni suna amfani da matsakaicin farashin aƙalla makonni uku a wata ga kowace shuka. Shekaru masu bayanan biyu kawai ake nunawa. Wurin gwaji zai iya bambanta da jihar girbi.")}</p>
      </Card>

      <Card className="panel" id="cost-shocks">
        <h2><ReceiptText/> {t("Rice & soya cost shocks","Sauyin kuɗin noman shinkafa da waken soya")}</h2>
        <p>{t("Production cost per hectare in 2023 and 2024 from NAERLS. Replay applies the state cost ratio to your paddy rice and soya bean budgets at fixed prices and saleable weight.","Kuɗin noma na hekta ɗaya a 2023 da 2024 daga NAERLS. Gwajin yana amfani da yanayin sauyin kuɗin jiha ga shinkafa mai ɓawo da waken soya. Farashi da nauyi ba su canza ba.")}</p>
        <Table className="mt-4 text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow>
            <TableHead>{t("State","Jiha")}</TableHead><TableHead>{t("Paddy rice 2023 → 2024","Shinkafa mai ɓawo 2023 → 2024")}</TableHead><TableHead>{t("Change","Canji")}</TableHead>
            <TableHead>{t("Soya beans 2023 → 2024","Waken soya 2023 → 2024")}</TableHead><TableHead>{t("Change","Canji")}</TableHead><TableHead><span className="sr-only">{t("Simulation","Gwaji")}</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{costShocks.map(row => <TableRow key={row.state}>
            <TableCell className="font-bold">{row.state}</TableCell>
            <TableCell className="whitespace-nowrap">{money(row.rice.before)} → {money(row.rice.after)}</TableCell>
            <TableCell className={`font-bold ${tone(row.rice.ratio)}`}>{pct(row.rice.ratio)}</TableCell>
            <TableCell className="whitespace-nowrap">{money(row.soya.before)} → {money(row.soya.after)}</TableCell>
            <TableCell className={`font-bold ${tone(row.soya.ratio)}`}>{pct(row.soya.ratio)}</TableCell>
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayCost(row.state)} aria-label={`${t('Replay','Gwada')} ${row.state} ${t('rice and soya costs','kuɗin shinkafa da waken soya')}`}>{t("Replay","Gwada")} <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">{t("Source: NAERLS 2024 wet-season survey, chapter 10. These are state aggregates, not longitudinal bills from identical plots. If costs are already contracted, adjust exposure manually in the planner.","Tushe: binciken daminar 2024 na NAERLS, babi 10. Bayanai ne na jiha, ba na filaye ɗaya a shekaru biyu ba. Idan an riga an sasanta kuɗi, gyara gwajin a shafin tsara noma.")}</p>
      </Card>

      <Card className="panel" id="coverage">
        <h2><TriangleAlert/> {t("What the data can—and cannot—tell you","Abin da bayanai ke nunawa da iyakokinsu")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">{t("Maize & cowpea prices","Farashin masara da wake")}</h3>
            <p>{t("Paired wholesale seasonal changes across 16 markets. Replays shift offers, never costs or saleable weight. They are historical sensitivities, not forecasts of your harvest price.","Sauyin farashin jumla a kasuwanni 16. Gwajin yana sauya farashi kawai. Ba hasashen farashin girbinka ba ne.")}</p>
          </div>
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">{t("Paddy rice","Shinkafa mai ɓawo")}</h3>
            <p>{t("No verified matched paddy price history was found: FEWS NET and WFP rice series are milled or imported. Only cost shocks are replayable. Never enter a milled-rice price as paddy.","Ba a samu tabbataccen tarihin farashin shinkafa mai ɓawo ba. FEWS NET da WFP sun tattara farashin shinkafar da aka gyara ko aka shigo da ita. Kuɗin noma kawai ake gwadawa. Kada a yi amfani da farashin shinkafar da aka gyara.")}</p>
          </div>
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">{t("Soya beans","Waken soya")}</h3>
            <p>{t("No verified matched soy price history was found. Only cost shocks are replayable. Use a dated processor or buyer offer with grade, bag weight and deductions.","Ba a samu tabbataccen tarihin farashin waken soya ba. Kuɗin noma kawai ake gwadawa. Yi amfani da farashin mai saye mai kwanan wata, daraja, nauyin buhu da kuɗin da za a cire.")}</p>
          </div>
        </div>
        <p className="hint">{t("Sources:","Tushe:")} <a href="https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282" target="_blank" rel="noopener">{t('FEWS NET weekly prices','Farashin mako na FEWS NET')} (CC BY)</a>, {t('Giwa monthly','farashin wata na Giwa:')} <a href="https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json" target="_blank" rel="noopener">{t("maize","masara")}</a> {t("and","da")} <a href="https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json" target="_blank" rel="noopener">{t("cowpea","wake")}</a>, {t('and','da')} <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf" target="_blank" rel="noopener">NAERLS 2024</a>. <Link href="/map/">{t("Compare 2024 state yields on the crop map","Kwatanta girbin jihohi na 2024 a taswira")}</Link>.</p>
      </Card>
    </div>
  </>
}
