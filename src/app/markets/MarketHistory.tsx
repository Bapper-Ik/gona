'use client'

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
        <h1>Market intelligence</h1>
        <p>Historical price changes and production-cost shocks for Nigerian crops. These are stress tests, not current buyer quotes.</p>
      </div>
      <Button asChild variant="outline"><Link href="/map/"><Map/> Yield map</Link></Button>
    </div>

    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">Price markets
            <ChartNoAxesCombined className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{marketNames.length}</strong>
          <p className="text-xs">{observationCount} paired June–October observations, 2015–2024</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">Cost shocks
            <ReceiptText className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{costShocks.length} states</strong>
          <p className="text-xs">Paddy rice and soya beans, 2023 to 2024</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">Yield references
            <Map className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">{places.length}</strong>
          <p className="text-xs">States and FCT in the 2024 wet-season map</p>
        </Card>
        <Card className="panel">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">Live quotes
            <TriangleAlert className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/></div>
          <strong className="mt-2 text-2xl tracking-tight">Not included</strong>
          <p className="text-xs">Always verify a dated local buyer offer</p>
        </Card>
      </div>

      <Card className="panel" id="price-moves">
        <h2><ChartNoAxesCombined/> Compare maize &amp; cowpea price moves</h2>
        <p>October vs June change in local wholesale prices from FEWS NET. Positive means prices rose between June and October. Replay applies the change to your net offers at fixed costs and saleable weight.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div role="group" aria-label="Crop for market comparison" className="flex rounded-lg border bg-muted p-1">
            {priceCrops.map(name => <Button key={name} size="sm" type="button" variant={crop === name ? 'default' : 'ghost'}
              aria-pressed={crop === name} onClick={() => setCrop(name)}>{priceCropNames[name]}</Button>)}
          </div>
          <label>Compare year
            <select value={compareYear} onChange={e => setCompareYear(e.target.value)}>
              {marketYears.map(year => <option key={year} value={year}>{year} · {marketMoves(crop, year).length} market{marketMoves(crop, year).length === 1 ? '' : 's'}</option>)}
            </select>
          </label>
        </div>
        <div className="my-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">Markets paired</span><b className="mt-1 block text-base">{moves.length}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">Average change</span><b className={`mt-1 block text-base ${tone(average)}`}>{pct(average)}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">Prices rose</span><b className="mt-1 block text-base text-primary">{risers} market{risers === 1 ? '' : 's'}</b></div>
          <div className="rounded-lg bg-secondary p-3"><span className="block text-muted-foreground">Prices fell</span><b className="mt-1 block text-base text-destructive">{fallers} market{fallers === 1 ? '' : 's'}</b></div>
        </div>
        <Table className="text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow>
            <TableHead>Market</TableHead><TableHead>{priceCropNames[crop]} move</TableHead><TableHead>Replay year</TableHead><TableHead><span className="sr-only">Simulation</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{moves.map(move => <TableRow key={move.market} data-state={move.market === market ? 'selected' : undefined}>
            <TableCell>
              <button type="button" className="text-left font-bold text-primary underline underline-offset-2" onClick={() => setMarket(move.market)} title={`Show all years for ${move.market}`}>{move.market}</button>
            </TableCell>
            <TableCell className={`font-bold ${tone(move.ratio)}`}>{pct(move.ratio)}</TableCell>
            <TableCell className="whitespace-nowrap">{move.market} · {compareYear}</TableCell>
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayPrice(move.market, compareYear)} aria-label={`Replay ${move.market} ${compareYear}`}>Replay <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">Only years with both white maize and white cowpea at a market are shown. Selecting a market name updates the detailed table below.</p>
      </Card>

      <Card className="panel" id="price-history">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2><ChartNoAxesCombined/> {market} price history</h2>
            <p>June-to-October wholesale change by year for {priceCropNames[crop].toLowerCase()} and its pair crop.</p>
          </div>
          <label>Market<select value={market} onChange={e => setMarket(e.target.value)}>
            {marketNames.map(name => <option key={name}>{name}</option>)}
          </select></label>
        </div>
        {summary && <div className="my-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">Paired years</span><b className="mt-1 block text-base">{summary.count}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">Average · {priceCropNames[crop]}</span><b className={`mt-1 block text-base ${tone(summary.average)}`}>{pct(summary.average)}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">Largest rise</span><b className="mt-1 block text-base text-primary">{pct(summary.best.ratio)} · {summary.best.year}</b></div>
          <div className="rounded-lg bg-accent p-3"><span className="block text-muted-foreground">Largest fall</span><b className="mt-1 block text-base text-destructive">{pct(summary.worst.ratio)} · {summary.worst.year}</b></div>
        </div>}
        <p className="mb-3 rounded-lg bg-accent p-3 text-sm text-foreground">{plan.active.some(c => c === 'maize' || c === 'cowpea') ?
          'Replay adjusts only selected maize and cowpea offers. Costs and saleable weights stay fixed.' :
          'Replay opens a maize and cowpea plan using your existing inputs. Your saved plan stays on this device until you save again.'}</p>
        <Table className="text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow><TableHead>Year</TableHead><TableHead>White maize</TableHead><TableHead>White cowpea</TableHead><TableHead><span className="sr-only">Simulation</span></TableHead></TableRow></TableHeader>
          <TableBody>{years.map(year => <TableRow key={year}>
            <TableCell className="font-bold">{year}</TableCell>
            {[0, 1].map(i => {
              const ratio = markets[market][year]?.[i]
              return ratio === undefined ? <TableCell key={i}>—</TableCell> :
                <TableCell key={i} className={`font-bold ${tone(ratio)}`}>{pct(ratio)}</TableCell>
            })}
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayPrice(market, year)} aria-label={`Replay ${market} ${year}`}>Replay <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">Source: FEWS NET. Giwa uses monthly prices; other markets use averages of at least three weekly observations per crop and month. Only paired years are shown. The replay location can differ from your state yield reference.</p>
      </Card>

      <Card className="panel" id="cost-shocks">
        <h2><ReceiptText/> Rice &amp; soya cost shocks</h2>
        <p>Production cost per hectare in 2023 and 2024 from NAERLS. Replay applies the state cost ratio to your paddy rice and soya bean budgets at fixed prices and saleable weight.</p>
        <Table className="mt-4 text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-2 [&_td]:px-2">
          <TableHeader><TableRow>
            <TableHead>State</TableHead><TableHead>Paddy rice 2023 → 2024</TableHead><TableHead>Change</TableHead>
            <TableHead>Soya beans 2023 → 2024</TableHead><TableHead>Change</TableHead><TableHead><span className="sr-only">Simulation</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{costShocks.map(row => <TableRow key={row.state}>
            <TableCell className="font-bold">{row.state}</TableCell>
            <TableCell className="whitespace-nowrap">{money(row.rice.before)} → {money(row.rice.after)}</TableCell>
            <TableCell className={`font-bold ${tone(row.rice.ratio)}`}>{pct(row.rice.ratio)}</TableCell>
            <TableCell className="whitespace-nowrap">{money(row.soya.before)} → {money(row.soya.after)}</TableCell>
            <TableCell className={`font-bold ${tone(row.soya.ratio)}`}>{pct(row.soya.ratio)}</TableCell>
            <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={() => replayCost(row.state)} aria-label={`Replay ${row.state} rice and soya costs`}>Replay <ArrowRight className="max-sm:hidden"/></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table>
        <p className="hint">Source: NAERLS 2024 wet-season survey, chapter 10. These are state aggregates, not longitudinal bills from identical plots. If costs are already contracted, adjust exposure manually in the planner.</p>
      </Card>

      <Card className="panel" id="coverage">
        <h2><TriangleAlert/> What the data can—and cannot—tell you</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">Maize &amp; cowpea prices</h3>
            <p>Paired wholesale seasonal changes across 16 markets. Replays shift offers, never costs or saleable weight. They are historical sensitivities, not forecasts of your harvest price.</p>
          </div>
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">Paddy rice</h3>
            <p>No verified matched paddy price history was found: FEWS NET and WFP rice series are milled or imported. Only cost shocks are replayable. Never enter a milled-rice price as paddy.</p>
          </div>
          <div className="rounded-xl bg-secondary p-4">
            <h3 className="mt-0">Soya beans</h3>
            <p>No verified matched soy price history was found. Only cost shocks are replayable. Use a dated processor or buyer offer with grade, bag weight and deductions.</p>
          </div>
        </div>
        <p className="hint">Sources: <a href="https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282" target="_blank" rel="noopener">FEWS NET weekly prices (CC BY)</a>, Giwa monthly <a href="https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json" target="_blank" rel="noopener">maize</a> and <a href="https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json" target="_blank" rel="noopener">cowpea</a>, and <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf" target="_blank" rel="noopener">NAERLS 2024</a>. <Link href="/map/">Compare 2024 state yields on the crop map</Link>.</p>
      </Card>
    </div>
  </>
}
