'use client'

import Link from 'next/link'
import { ArrowRight, ChartNoAxesCombined, Map, Pencil, ReceiptText, Scan, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { compare, cropNames, type Crop } from '../model'
import { validationError } from '../season'
import { useSeason } from './Shell'

const money = (value:number) => `${value<0?'−':''}₦${Math.abs(value).toLocaleString('en-NG')}`
const colors:Record<Crop,string> = {maize:'#e9ae3a',cowpea:'#468a63',rice:'#5486bd',soya:'#a06491'}

export default function Overview() {
  const {plan,ready,setPlan,farm} = useSeason()
  const {values,active,state,selected,scenario} = plan
  const error = validationError(plan)
  if (!ready) return <p className="py-8" role="status">Loading your season…</p>
  if (error) return <Card className="panel mt-6 items-start gap-3">
    <h1>Check your plan</h1><p>{error}</p>
    <Button asChild><Link href="/planner/">Review inputs <ArrowRight/></Link></Button>
  </Card>

  const {plans,factors} = compare(values,scenario,active)
  const row = plans[selected]
  const budget = values.cash-values.reserve
  const affordable = plans.filter(p=>p.buffer>=0 && p.remaining>=0)
  const best = affordable.reduce<typeof row|undefined>((best,p)=>
    !best || p.stressed>best.stressed || (p.stressed===best.stressed && p.margin>best.margin) ? p : best,undefined)
  const gap = Math.max(0,-row.remaining,-row.buffer)
  const split = active.filter(c=>row.land[c]).map(crop=>({
    crop, area:Number(row.land[crop]!.toFixed(4)),
    share:Math.round(100*row.land[crop]!/values.area)
  }))
  const ring = split.map(({crop,share},i)=>{
    const start = split.slice(0,i).reduce((sum,s)=>sum+s.share,0)
    return `${colors[crop]} ${start}% ${start+share}%`
  }).join(',')
  const scale = Math.max(1,Math.abs(row.margin),Math.abs(row.stressed))
  const metrics = [
    {title:'Farm budget',value:money(budget),note:`${money(values.reserve)} held in reserve`,icon:Wallet},
    {title:'Planned land',value:`${values.area} ha`,note:`${split.length} crop${split.length===1?'':'s'} on separate plots`,icon:Scan},
    {title:'Production costs',value:money(row.cost),note:row.buffer<0?`${money(-row.buffer)} over budget`:`${money(row.buffer)} left before sale`,icon:ReceiptText}
  ]
  return <>
    <div className="heading">
      <div><h1>Season overview</h1>
        <p className="wrap-anywhere">{farm?`${farm.name} · ${farm.location} · Verify example inputs`:`${state || 'Nigeria'} · ${plan.edited?'Edited plan · Check your local offers':'Example farm · Fictional inputs'}`}</p>
      </div>
      <Button asChild className="h-10 rounded-lg font-bold"><Link href="/planner/"><Pencil/> Edit plan</Link></Button>
    </div>
    <div className="space-y-4">
      <Card className="panel relative isolate overflow-hidden border-none bg-forest text-white">
        <div className="absolute inset-y-0 right-0 -z-10 aspect-[510/240] bg-[url('../fields.svg')] bg-cover opacity-30 sm:opacity-100" aria-hidden="true"/>
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-forest from-30% to-transparent to-80% xl:hidden"/>
        <div className="p-2 sm:p-4">
          <div className="text-xs font-bold tracking-[.14em] text-lime-leaf">ESTIMATED CASH MARGIN</div>
          <div className="my-3 text-4xl font-extrabold tracking-tight wrap-anywhere sm:text-5xl">{money(row.margin)}</div>
          <p className="text-emerald-50">Net sales of {money(row.margin+row.cost)} less production costs</p>
        </div>
      </Card>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {metrics.map(({title,value,note,icon:Icon})=><Card key={title} className="panel relative">
          <div className="flex items-center justify-between gap-1 text-sm font-semibold text-muted-foreground">{title}
            <Icon className="size-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary"/>
          </div>
          <strong className="mt-2 text-2xl tracking-tight wrap-anywhere">{value}</strong>
          <p className="text-xs">{note}</p>
        </Card>)}
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_1.15fr]">
        <Card className="panel">
          <h2>Land allocation</h2>
          <div className="my-auto flex flex-wrap items-center justify-center gap-5 py-6">
            <div aria-hidden="true" className="grid size-36 shrink-0 place-items-center rounded-full" style={{background:split.length===1?colors[split[0].crop]:`conic-gradient(${ring})`}}>
              <div className="grid size-26 place-content-center rounded-full bg-card text-center">
                <strong className="text-xl">{values.area}</strong><span className="text-xs text-muted-foreground">hectares</span>
              </div>
            </div>
            <ul className="min-w-40 flex-1 space-y-4 text-sm">{split.map(({crop,share,area})=>
              <li key={crop} className="flex items-start justify-between gap-2">
                <div><span className="mr-2 inline-block size-2.5 rounded-full" style={{background:colors[crop]}}/>{cropNames[crop]}
                  <div className="ml-5 text-xs text-muted-foreground">{area} ha</div></div><b>{share}%</b>
              </li>)}</ul>
          </div>
          <Link href="/planner/#results" className="flex items-center justify-between border-t pt-4 text-sm font-bold text-primary">Compare {plans.length} allocation{plans.length===1?'':'s'} <ArrowRight className="size-4"/></Link>
        </Card>
        <Card className="panel">
          <h2>Financial stress test</h2>
          <p className="text-xs">{factors ? `${factors.label} · ${factors.kind} replay` :
            `Net price ${values.price}% · Harvest ${values.harvest}% · Costs ${values.expenses}%`}</p>
          {([['Base margin',row.margin],['Scenario margin',row.stressed]] as const).map(([title,value])=>
            <div key={title} className="mt-4 text-sm">
              <div className="mb-2 flex flex-wrap justify-between gap-1">{title}<b className={value<0?'text-destructive':''}>{money(value)}</b></div>
              <div className="relative h-2 rounded-full bg-muted after:absolute after:-inset-y-1 after:left-1/2 after:border-l after:border-foreground/50">
                <div className={`absolute h-full rounded-full ${value<0?'right-1/2 bg-destructive':'left-1/2 bg-primary'}`} style={{width:`${Math.abs(value)/scale*50}%`}}/>
              </div>
            </div>)}
          <div className={`mt-5 rounded-xl p-3 text-sm ${gap?'bg-amber-50 text-amber-900':'bg-secondary'}`}>
            <b>{gap?`${money(gap)} extra needed before sale`:'Both budgets fit your available cash'}</b>
            <div className="mt-1 text-xs">Base gap: {money(Math.max(0,-row.buffer))} · Scenario gap: {money(Math.max(0,-row.remaining))}</div>
          </div>
        </Card>
      </div>
      <Card className="panel flex-row flex-wrap items-center gap-4">
        <ShieldCheck className="size-10 rounded-xl bg-secondary p-2 text-primary"/>
        <div className="min-w-48 flex-1">
          <h2>{affordable.length} of {plans.length} allocations fit both budgets</h2>
          <p>{best ? `${best.stressed<0?'All affordable splits lose money in this scenario. Smallest loss':'Highest scenario margin among affordable splits'}: ${money(Math.abs(best.stressed))} with ${active.filter(c=>best.land[c]).map(c=>`${Number(best.land[c]!.toFixed(4))} ha ${cropNames[c].toLowerCase()}`).join(' and ')}.` :
            'Try reducing the planted area or revising costs before committing cash.'}</p>
        </div>
        <Button asChild variant="outline"><Link href={best?'/planner/#results':'/planner/'} onClick={()=>{if(best) setPlan({...plan,selected:plans.indexOf(best)})}}>{best?'Review split':'Adjust plan'} <ArrowRight/></Link></Button>
      </Card>
      <Card className="panel flex-row flex-wrap items-center gap-4">
        <Sparkles className="size-10 rounded-xl bg-secondary p-2 text-primary"/>
        <div className="min-w-48 flex-1">
          <h2>Season assistant</h2>
          <p className="text-xs">Ask what covers your costs, why a split fits or what the stress scenario does. Answers explain your plan; no forecasts or live quotes.</p>
        </div>
        <Button asChild variant="outline"><Link href="/assistant/">Open assistant <ArrowRight/></Link></Button>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/map/" className="flex items-center gap-3 rounded-xl border bg-card p-5 hover:bg-accent"><Map className="text-primary"/><div className="flex-1"><b>Crop map</b><p className="text-xs">Compare 2024 yields across 36 states and the FCT.</p></div><ArrowRight className="size-4"/></Link>
        <Link href="/markets/" className="flex items-center gap-3 rounded-xl border bg-card p-5 hover:bg-accent"><ChartNoAxesCombined className="text-primary"/><div className="flex-1"><b>Market intelligence</b><p className="text-xs">Compare maize and cowpea price moves, plus rice and soya cost shocks.</p></div><ArrowRight className="size-4"/></Link>
      </div>
    </div>
  </>
}
