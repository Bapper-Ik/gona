'use client'

import { useLanguage } from '../language'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck, TriangleAlert, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { compare } from '../../model'
import { rankPlans } from '../../recommend'
import { validationError } from '../../season'
import { useSeason } from '../Shell'

const money = (v: number) => `${v < 0 ? '−' : ''}₦${Math.abs(v).toLocaleString('en-NG')}`
const verdictLabel = { profitable: 'Covers costs under stress', 'affordable-loss': 'Affordable, but loses money', unaffordable: 'Needs more cash' } as const

export default function Recommendations() {
  const {t,crops:cropNames,feedback,term} = useLanguage()
  const { plan, ready, setPlan, farm } = useSeason()
  const router = useRouter()
  const error = validationError(plan)
  if (!ready) return <p className="py-8" role="status">{t("Loading recommendations…","Ana buɗe shawarwari…")}</p>
  if (error) return <Card className="panel mt-6 items-start gap-3">
    <h1>{t("Check your plan","Duba tsarinka")}</h1><p>{feedback(error)}</p>
    <Button asChild><Link href="/planner/">{t("Review inputs","Duba bayanai")} <ArrowRight /></Link></Button>
  </Card>

  const { values, active, scenario } = plan
  const { plans, factors } = compare(values, scenario, active)
  const ranked = rankPlans(plans)
  const profitable = ranked.filter(r => r.verdict === 'profitable')
  const top = ranked[0]
  const describe = (land: typeof top.plan.land) =>
    active.filter(c => land[c]).map(c => `${Number(land[c]!.toFixed(4))} ha ${cropNames[c].toLowerCase()}`).join(' · ')
  const apply = (index: number) => { setPlan({ ...plan, selected: index }); router.push('/planner/#results') }

  return <>
    <div className="heading">
      <div>
        <h1>{t("Crop recommendations","Shawarwarin rabon ƙasa")}</h1>
        <p>{farm ? `${farm.name} · ` : ''}{t("Ranked from your own costs, offers and cash","An jera bisa kuɗin noma, farashin mai saye da kuɗinka")}{scenario && factors ? `, ${t('under','a gwajin')} “${term(factors.label)}”` : ''}.</p>
      </div>
    </div>
    <div className="space-y-4">
      <Card className="panel border-none bg-forest text-white [&_p]:text-emerald-50">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-lime-leaf"><Trophy className="size-4" /> {t("TOP RECOMMENDATION","RABO NA FARKO")}</div>
        <h2 className="mt-3 text-2xl text-white [&_svg]:text-lime-leaf">{describe(top.plan.land)}</h2>
        <p className="mt-2">
          {top.verdict === 'profitable' && <>{t("Highest stressed margin (","Ragowa mafi yawa bayan canji (")}{money(top.plan.stressed)}{t(") among allocations that fit your cash in both the base and stressed scenarios.",") daga cikin rabon da kuɗinka suka isa kafin canji da bayan canji.")}</>}
          {top.verdict === 'affordable-loss' && <>{t("No allocation stays profitable under this scenario. This affordable split loses the least (","Babu rabon da ya kawo riba a wannan gwajin. Daga cikin waɗanda kuɗi suka isa, wannan ne mafi ƙarancin asara (")}{money(top.plan.stressed)}{t(") — consider reducing planted area or revising costs and offers.","). Gwada rage fili ko sake duba kuɗin noma da farashi.")}</>}
          {top.verdict === 'unaffordable' && <>{t("No allocation fits your available cash. This split needs the least extra cash (","Kuɗinka ba su isa kowane rabo ba. Wannan rabon ne yake buƙatar mafi ƙarancin ƙarin kuɗi (")}{money(top.gap)} {t("before sale) — reduce the planted area.","kafin sayarwa). Rage filin shuka.")}</>}
        </p>
        <Button className="mt-4 bg-lime-leaf font-bold text-forest hover:bg-lime-100" onClick={() => apply(top.index)}>{t("Open in planner","Buɗe a shafin tsara noma")} <ArrowRight /></Button>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">{t("Covers costs under stress","Ya rufe kuɗi bayan canji")} <ShieldCheck className="size-6 text-primary" /></div><strong className="mt-2 text-2xl">{profitable.length} {t("of","cikin")} {plans.length}</strong><p className="text-xs">{t("Fit cash and keep a non-negative stressed margin.","Kuɗi sun isa kuma ba a yi asara bayan canji ba.")}</p></Card>
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">{t("Affordable but losing","Kuɗi sun isa amma da asara")} <TriangleAlert className="size-6 text-amber-700" /></div><strong className="mt-2 text-2xl">{ranked.filter(r => r.verdict === 'affordable-loss').length}</strong><p className="text-xs">{t("Fit cash, but the scenario margin is negative.","Kuɗi sun isa amma za a yi asara a gwajin.")}</p></Card>
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">{t("Needs more cash","Ana buƙatar ƙarin kuɗi")} <TriangleAlert className="size-6 text-destructive" /></div><strong className="mt-2 text-2xl">{ranked.filter(r => r.verdict === 'unaffordable').length}</strong><p className="text-xs">{t("Base or stressed costs exceed cash after reserve.","Kuɗin noma kafin canji ko bayansa sun fi abin da ya rage bayan ware kuɗi.")}</p></Card>
      </div>

      <Card className="panel">
        <h2>{t("All allocations, ranked","Jerin duk rabon ƙasa")}</h2>
        <p>{t("Same land, cash and scenario for every row. “Gap” is the extra cash needed before sale under the worse of the base and stressed budgets.","Ƙasa, kuɗi da gwaji iri ɗaya ne a kowane layi. Gibi shi ne mafi girman ƙarin kuɗin da ake buƙata kafin sayarwa a kasafin biyu.")}</p>
        <Table className="mt-3 text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-1 [&_td]:px-1">
          <TableHeader><TableRow>
            <TableHead>{t("Rank","Matsayi")}</TableHead><TableHead>{t("Allocation","Rabo")}</TableHead><TableHead>{t("Base margin","Ragowar farko")}</TableHead>
            <TableHead>{t("Scenario margin","Ragowa bayan canji")}</TableHead><TableHead>{t("Cash gap","Gibin kuɗi")}</TableHead><TableHead>{t("Verdict","Sakamako")}</TableHead><TableHead><span className="sr-only">{t("Open","Buɗe")}</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{ranked.map((r, i) => (
            <TableRow key={r.index} data-state={r.index === plan.selected ? 'selected' : undefined}>
              <TableCell className="font-bold">{i + 1}</TableCell>
              <TableCell>{describe(r.plan.land)}</TableCell>
              <TableCell className={r.plan.margin < 0 ? 'text-destructive' : ''}>{money(r.plan.margin)}</TableCell>
              <TableCell className={r.plan.stressed < 0 ? 'text-destructive' : 'text-primary'}>{money(r.plan.stressed)}</TableCell>
              <TableCell className={r.gap ? 'text-destructive' : ''}>{money(r.gap)}</TableCell>
              <TableCell><Badge variant={r.verdict === 'profitable' ? 'default' : 'secondary'}>{term(verdictLabel[r.verdict])}</Badge></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => apply(r.index)} aria-label={t(`Open rank ${i + 1} in planner`,`Buɗe matsayi na ${i + 1} a shafin tsara noma`)}>{t("Review","Duba")}</Button></TableCell>
            </TableRow>))}
          </TableBody>
        </Table>
        <p className="hint">{t("Ranking is deterministic arithmetic on your inputs — not a price forecast. Verify buyer offers, saleable weights and costs locally before committing cash. Example budgets are fictional until you replace them.","An jera bisa lissafin bayananka, ba hasashen farashi ba. Tabbatar da farashin mai saye, nauyin abin sayarwa da kuɗin noma a yankinka. Kasafin gwaji misali ne kawai.")}</p>
      </Card>
    </div>
  </>
}
