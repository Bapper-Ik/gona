'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck, TriangleAlert, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { compare, cropNames } from '../../model'
import { rankPlans } from '../../recommend'
import { validationError } from '../../season'
import { useSeason } from '../Shell'

const money = (v: number) => `${v < 0 ? '−' : ''}₦${Math.abs(v).toLocaleString('en-NG')}`
const verdictLabel = { profitable: 'Profitable under stress', 'affordable-loss': 'Affordable, but loses money', unaffordable: 'Needs more cash' } as const

export default function Recommendations() {
  const { plan, ready, setPlan, farm } = useSeason()
  const router = useRouter()
  const error = validationError(plan)
  if (!ready) return <p className="py-8" role="status">Loading recommendations…</p>
  if (error) return <Card className="panel mt-6 items-start gap-3">
    <h1>Check your plan</h1><p>{error}</p>
    <Button asChild><Link href="/planner/">Review inputs <ArrowRight /></Link></Button>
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
        <h1>Crop recommendations</h1>
        <p>{farm ? `${farm.name} · ` : ''}Ranked from your own costs, offers and cash{scenario ? `, under “${factors?.label}”` : ''}.</p>
      </div>
    </div>
    <div className="space-y-4">
      <Card className="panel border-none bg-forest text-white [&_p]:text-emerald-50">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-lime-leaf"><Trophy className="size-4" /> TOP RECOMMENDATION</div>
        <h2 className="mt-3 text-2xl text-white [&_svg]:text-lime-leaf">{describe(top.plan.land)}</h2>
        <p className="mt-2">
          {top.verdict === 'profitable' && <>Highest stressed margin ({money(top.plan.stressed)}) among allocations that fit your cash in both the base and stressed scenarios.</>}
          {top.verdict === 'affordable-loss' && <>No allocation stays profitable under this scenario. This affordable split loses the least ({money(top.plan.stressed)}) — consider reducing planted area or revising costs and offers.</>}
          {top.verdict === 'unaffordable' && <>No allocation fits your available cash. This split needs the least extra cash ({money(top.gap)} before sale) — reduce the planted area.</>}
        </p>
        <Button className="mt-4 bg-lime-leaf font-bold text-forest hover:bg-lime-100" onClick={() => apply(top.index)}>Open in planner <ArrowRight /></Button>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">Profitable under stress <ShieldCheck className="size-6 text-primary" /></div><strong className="mt-2 text-2xl">{profitable.length} of {plans.length}</strong><p className="text-xs">Fit cash and keep a non-negative stressed margin.</p></Card>
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">Affordable but losing <TriangleAlert className="size-6 text-amber-700" /></div><strong className="mt-2 text-2xl">{ranked.filter(r => r.verdict === 'affordable-loss').length}</strong><p className="text-xs">Fit cash, but the scenario margin is negative.</p></Card>
        <Card className="panel"><div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">Needs more cash <TriangleAlert className="size-6 text-destructive" /></div><strong className="mt-2 text-2xl">{ranked.filter(r => r.verdict === 'unaffordable').length}</strong><p className="text-xs">Base or stressed costs exceed cash after reserve.</p></Card>
      </div>

      <Card className="panel">
        <h2>All allocations, ranked</h2>
        <p>Same land, cash and scenario for every row. “Gap” is the extra cash needed before sale under the worse of the base and stressed budgets.</p>
        <Table className="mt-3 text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-1 [&_td]:px-1">
          <TableHeader><TableRow>
            <TableHead>Rank</TableHead><TableHead>Allocation</TableHead><TableHead>Base margin</TableHead>
            <TableHead>Scenario margin</TableHead><TableHead>Cash gap</TableHead><TableHead>Verdict</TableHead><TableHead><span className="sr-only">Open</span></TableHead>
          </TableRow></TableHeader>
          <TableBody>{ranked.map((r, i) => (
            <TableRow key={r.index} data-state={r.index === plan.selected ? 'selected' : undefined}>
              <TableCell className="font-bold">{i + 1}</TableCell>
              <TableCell>{describe(r.plan.land)}</TableCell>
              <TableCell className={r.plan.margin < 0 ? 'text-destructive' : ''}>{money(r.plan.margin)}</TableCell>
              <TableCell className={r.plan.stressed < 0 ? 'text-destructive' : 'text-primary'}>{money(r.plan.stressed)}</TableCell>
              <TableCell className={r.gap ? 'text-destructive' : ''}>{money(r.gap)}</TableCell>
              <TableCell><Badge variant={r.verdict === 'profitable' ? 'default' : 'secondary'}>{verdictLabel[r.verdict]}</Badge></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => apply(r.index)} aria-label={`Open rank ${i + 1} in planner`}>Review</Button></TableCell>
            </TableRow>))}
          </TableBody>
        </Table>
        <p className="hint">Ranking is deterministic arithmetic on your inputs — not a price forecast. Verify buyer offers, saleable weights and costs locally before committing cash. Example budgets are fictional until you replace them.</p>
      </Card>
    </div>
  </>
}
