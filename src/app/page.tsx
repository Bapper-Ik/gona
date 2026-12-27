'use client'

import { useLanguage } from './language'
import Link from 'next/link'
import { ArrowRight, ChartNoAxesCombined, Map, Pencil, ReceiptText, Scan, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { compare, type Crop } from '../model'
import { validationError } from '../season'
import { useSeason } from './Shell'
import { GettingStarted } from './GettingStarted'

const money = (value:number) => `${value<0?'−':''}₦${Math.abs(value).toLocaleString('en-NG')}`
const colors:Record<Crop,string> = {maize:'#e9ae3a',cowpea:'#468a63',rice:'#5486bd',soya:'#a06491'}

export default function Overview() {
  const {t,crops:cropNames,feedback,term} = useLanguage()
  const {plan,ready,setPlan,farm,cycle} = useSeason()
  const paid = cycle.payments?.reduce((sum,p)=>sum+p.amount,0) ?? 0
  const {values,active,state,selected,scenario} = plan
  const error = validationError(plan)
  if (!ready) return <p className="py-8" role="status">{t("Loading your season…","Ana buɗe kakarka…")}</p>
  if (error) return <Card className="panel mt-6 items-start gap-3">
    <h1>{t("Check your plan","Duba tsarinka")}</h1><p>{feedback(error)}</p>
    <Button asChild><Link href="/planner/">{t("Review inputs","Duba bayanai")} <ArrowRight/></Link></Button>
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
    {title:t("Farm budget","Kasafin gona"),value:money(budget),note:`${money(values.reserve)} ${t('held in reserve','da aka ware')}`,icon:Wallet},
    {title:t("Planned land","Ƙasar da aka tsara"),value:`${values.area} ha`,note:t(`${split.length} crop${split.length===1?'':'s'} on separate plots`,`Nau’in shuka ${split.length} a filaye dabam`),icon:Scan},
    {title:t("Production costs","Kuɗin noma"),value:money(row.cost),note:row.buffer<0?`${money(-row.buffer)} ${t('over budget','sama da kasafi')}`:`${money(row.buffer)} ${t('left before sale','ya rage kafin sayarwa')}`,icon:ReceiptText}
  ]
  return <>
    <div className="heading">
      <div><h1>{t("Season overview","Taƙaitaccen tsarin kaka")}</h1>
        <p className="wrap-anywhere">{farm?`${farm.name} · ${farm.location} · ${t('Verify example inputs','Duba bayanan misali')}`:`${state || 'Nigeria'} · ${plan.edited?t("Edited plan · Check your local offers","Tsarin da aka gyara · Duba farashin yankinka"):t("Example farm · Fictional inputs","Gonar misali · Bayanan gwaji")}`}</p>
      </div>
      <Button asChild className="h-10 rounded-lg font-bold"><Link href="/planner/"><Pencil/> {t("Edit plan","Gyara tsari")}</Link></Button>
    </div>
    <div className="space-y-4">
      {!farm && !plan.edited && <GettingStarted/>}
      <Card className="panel relative isolate overflow-hidden border-none bg-forest text-white">
        <div className="absolute inset-y-0 right-0 -z-10 aspect-[510/240] bg-[url('../fields.svg')] bg-cover opacity-30 sm:opacity-100" aria-hidden="true"/>
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-forest from-30% to-transparent to-80% xl:hidden"/>
        <div className="p-2 sm:p-4">
          <div className="text-xs font-bold tracking-[.14em] text-lime-leaf">{t("ESTIMATED CASH MARGIN","ƘIYASIN RAGOWAR KUƊI")}</div>
          <div className="my-3 text-4xl font-extrabold tracking-tight wrap-anywhere sm:text-5xl">{money(row.margin)}</div>
          <p className="text-emerald-50">{t("Net sales of","Kuɗin sayarwa bayan cire caji:")} {money(row.margin+row.cost)} {t("less production costs","cire kuɗin noma")}</p>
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
      <Link href="/expenses/" className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-accent">
        <ReceiptText className="shrink-0 text-primary"/>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <b>{term('Expenses')} · {money(paid)}</b>
          <p className="text-xs">{t('Record payments and compare spending with the saved plan.','Rubuta abin da aka biya ka kwatanta da tsarin da aka ajiye.')}</p>
        </div>
        <ArrowRight className="shrink-0"/>
      </Link>
      <div className="grid gap-4 md:grid-cols-[1fr_1.15fr]">
        <Card className="panel">
          <h2>{t("Land allocation","Rabon ƙasa")}</h2>
          <div className="my-auto flex flex-wrap items-center justify-center gap-5 py-6">
            <div aria-hidden="true" className="grid size-36 shrink-0 place-items-center rounded-full" style={{background:split.length===1?colors[split[0].crop]:`conic-gradient(${ring})`}}>
              <div className="grid size-26 place-content-center rounded-full bg-card text-center">
                <strong className="text-xl">{values.area}</strong><span className="text-xs text-muted-foreground">{t("hectares","hekta")}</span>
              </div>
            </div>
            <ul className="min-w-40 flex-1 space-y-4 text-sm">{split.map(({crop,share,area})=>
              <li key={crop} className="flex items-start justify-between gap-2">
                <div><span className="mr-2 inline-block size-2.5 rounded-full" style={{background:colors[crop]}}/>{cropNames[crop]}
                  <div className="ml-5 text-xs text-muted-foreground">{area} ha</div></div><b>{share}%</b>
              </li>)}</ul>
          </div>
          <Link href="/planner/#results" className="flex items-center justify-between border-t pt-4 text-sm font-bold text-primary">{t(`Compare ${plans.length} allocation${plans.length===1?'':'s'}`,`Kwatanta rabon ƙasa ${plans.length}`)} <ArrowRight className="size-4"/></Link>
        </Card>
        <Card className="panel">
          <h2>{t("Financial stress test","Gwajin sauyin kuɗi")}</h2>
          <p className="text-xs">{factors ? `${term(factors.label)} · ${t(`${factors.kind} replay`,'gwajin baya')}` :
            `${t('Net price','Farashi')} ${values.price}% · ${t('Harvest','Girbi')} ${values.harvest}% · ${t('Costs','Kuɗi')} ${values.expenses}%`}</p>
          {([[t("Base margin","Ragowar farko"),row.margin],[t("Scenario margin","Ragowa bayan canji"),row.stressed]] as const).map(([title,value])=>
            <div key={title} className="mt-4 text-sm">
              <div className="mb-2 flex flex-wrap justify-between gap-1">{title}<b className={value<0?'text-destructive':''}>{money(value)}</b></div>
              <div className="relative h-2 rounded-full bg-muted after:absolute after:-inset-y-1 after:left-1/2 after:border-l after:border-foreground/50">
                <div className={`absolute h-full rounded-full ${value<0?'right-1/2 bg-destructive':'left-1/2 bg-primary'}`} style={{width:`${Math.abs(value)/scale*50}%`}}/>
              </div>
            </div>)}
          <div className={`mt-5 rounded-xl p-3 text-sm ${gap?'bg-amber-50 text-amber-900':'bg-secondary'}`}>
            <b>{gap?`${money(gap)} ${t('extra needed before sale','ake buƙata a ƙara kafin sayarwa')}`:t("Both budgets fit your available cash","Kuɗinka sun isa a kasafin biyu")}</b>
            <div className="mt-1 text-xs">{t("Base gap:","Gibin farko:")} {money(Math.max(0,-row.buffer))} {t("· Scenario gap:","· Gibi bayan canji:")} {money(Math.max(0,-row.remaining))}</div>
          </div>
          <Link href="/planner/#comparison" className="mt-4 flex items-center justify-between text-sm font-bold text-primary">{t('Compare scenarios','Kwatanta gwaje-gwaje')} <ArrowRight className="size-4"/></Link>
        </Card>
      </div>
      <Card className="panel flex-row flex-wrap items-center gap-4">
        <ShieldCheck className="size-10 rounded-xl bg-secondary p-2 text-primary"/>
        <div className="min-w-48 flex-1">
          <h2>{affordable.length} {t("of","cikin")} {plans.length} {t("allocations fit both budgets","na rabon ƙasa sun dace da kasafin biyu")}</h2>
          <p>{best ? `${best.stressed<0?t("All affordable splits lose money in this scenario. Smallest loss","Duk rabon da kuɗi suka isa zai jawo asara bayan canji. Asara mafi ƙanƙanta"):t("Highest scenario margin among affordable splits","Ragowa mafi yawa bayan canji daga cikin rabon da kuɗi suka isa")}: ${money(Math.abs(best.stressed))} ${t('with','da')} ${active.filter(c=>best.land[c]).map(c=>`${Number(best.land[c]!.toFixed(4))} ha ${cropNames[c].toLowerCase()}`).join(t(' and ',' da '))}.` :
            t("Try reducing the planted area or revising costs before committing cash.","Gwada rage filin shuka ko duba kuɗin noma kafin kashe kuɗi.")}</p>
        </div>
        <Button asChild variant="outline"><Link href={best?'/planner/#results':'/planner/'} onClick={()=>{if(best) setPlan({...plan,selected:plans.indexOf(best)})}}>{best?t("Review split","Duba rabo"):t("Adjust plan","Gyara tsari")} <ArrowRight/></Link></Button>
      </Card>
      <Card className="panel flex-row flex-wrap items-center gap-4">
        <Sparkles className="size-10 rounded-xl bg-secondary p-2 text-primary"/>
        <div className="min-w-48 flex-1">
          <h2>{t("Season assistant","Mai taimakon noma")}</h2>
          <p className="text-xs">{t("Ask what covers your costs, why a split fits or what the stress scenario does. Answers explain your plan; no forecasts or live quotes.","Tambayi farashin da zai rufe kuɗin noma ko abin da zai faru idan an yi canji. Ba a yin hasashe ko bayar da farashin yau.")}</p>
        </div>
        <Button asChild variant="outline"><Link href="/assistant/">{t("Open assistant","Buɗe mataimaki")} <ArrowRight/></Link></Button>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/map/" className="flex items-center gap-3 rounded-xl border bg-card p-5 hover:bg-accent"><Map className="text-primary"/><div className="flex-1"><b>{t("Crop map","Taswirar amfanin gona")}</b><p className="text-xs">{t("Compare 2024 yields across 36 states and the FCT.","Kwatanta girbin 2024 a jihohi 36 da Abuja.")}</p></div><ArrowRight className="size-4"/></Link>
        <Link href="/markets/" className="flex items-center gap-3 rounded-xl border bg-card p-5 hover:bg-accent"><ChartNoAxesCombined className="text-primary"/><div className="flex-1"><b>{t("Market intelligence","Bayanan kasuwa")}</b><p className="text-xs">{t("Compare maize and cowpea price moves, plus rice and soya cost shocks.","Kwatanta sauyin farashin masara da wake da kuɗin noman shinkafa da waken soya.")}</p></div><ArrowRight className="size-4"/></Link>
      </div>
    </div>
  </>
}
