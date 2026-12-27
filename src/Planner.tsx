'use client'

import { useLanguage } from './app/language'
import { useEffect, useRef, useState } from 'react'
import { Activity, Bookmark, Calculator, Columns3, RotateCcw, SlidersHorizontal, Wheat } from 'lucide-react'
import { compare, costPairs, markets, names, places, stateYields, type Crop, type Land, type Place } from './model'
import { categories, cropFields, farmFields, itemize, selectCrops, validationError, type Expenses, type Field, type Season } from './season'
import { useSeason } from './app/Shell'
import Link from 'next/link'
import { comparison, moderate, otherStress, severe, swapStress, type Stress } from './season'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Results = ReturnType<typeof compare>
type Update = (plan:Season)=>void
const money = (value:number) => (value < 0 ? '−₦' : '₦') + Math.abs(value).toLocaleString('en-NG')
const signed = (value:number) => `${value > 0 ? '+' : ''}${value}%`
const ha = (area=0) => +area.toFixed(4)
function describe(land:Land,cropNames:Record<Crop,string>) {
  return names.filter(name=>land[name]).map(name=>
    `${ha(land[name])} ha ${cropNames[name].toLowerCase()}`).join(' · ')
}

function ExpenseEditor({plan,crop,apply,close}:{plan:Season;crop:Crop;apply:Update;close:()=>void}) {
  const {t,term,crops:cropNames} = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const [items,setItems] = useState<Expenses>(plan.costs?.[crop]??{})
  const next = itemize(plan,crop,items)
  const total = next.values[`${crop}Cost`]
  const area = compare(plan.values,plan.scenario,plan.active).plans[plan.selected].land[crop]??0
  const invalid = total>1e9 || Object.values(items).some(n=>!Number.isSafeInteger(n)||n<0)
  useEffect(()=>{dialog.current?.showModal()},[])
  return <dialog ref={dialog} onClose={close} aria-labelledby="expense-title" className="m-auto max-h-[94dvh] w-[94vw] max-w-xl rounded-2xl bg-card text-foreground backdrop:bg-forest/70">
    <form className="p-5" onSubmit={e=>{
      e.preventDefault()
      if (!invalid && Object.keys(items).length) {apply(next);close()}
    }}>
      <h2 id="expense-title"><Calculator/>{cropNames[crop]} · {t('Expenses','Kuɗaɗe')}</h2>
      <p>{t("Enter whole naira per hectare. Blank lines count as zero. Exclude any transport or fees already deducted at sale.","Shigar da naira ba tare da kobo ba ga kowace hekta. Gurbin da aka bari fanko sifili ne. Kada a sake haɗa kuɗin sufuri ko caji da aka cire wajen sayarwa.")}</p>
      <div className="my-4 grid grid-cols-2 gap-3">
        {categories.map(key=><label key={key}>{term(key)}
          <Input className="mt-1" type="number" inputMode="numeric" min={0} max={1e9} step={1} placeholder="₦0"
            value={items[key]??''} onChange={e=>{
              const updated = {...items}
              if (e.target.value==='') delete updated[key]
              else updated[key] = e.target.valueAsNumber
              setItems(updated)
            }}/>
        </label>)}
      </div>
      <div className="rounded-lg bg-secondary p-3 text-sm" aria-live="polite">
        {invalid?t("Use non-negative whole naira, up to ₦1 billion total.","Rubuta cikakkiyar naira daga sifili zuwa jimillar ₦1,000,000,000."):<>{t("Total per hectare","Jimillar hekta ɗaya")} <b className="float-right">{money(total)}</b></>}
        {!invalid && Number.isFinite(area) && area>0 && <div className="mt-2 border-t pt-2">{t("For","Ga")} {ha(area)} {t("ha in this split","ha a wannan rabon")} <b className="float-right">{money(Math.round(total*area))}</b></div>}
      </div>
      <p className="hint">{t("Applying replaces the current per-hectare cost","Wannan zai maye gurbin kuɗin hekta ɗaya")}{Number.isFinite(plan.values[`${crop}Cost`])?` ${t('of','na')} ${money(plan.values[`${crop}Cost`])}`:''}{t(". Save the plan to keep this breakdown.",". Ajiye tsarin don riƙe jerin kuɗaɗen.")}</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>{t("Cancel","Soke")}</Button>
        <Button disabled={invalid||!Object.keys(items).length}>{t("Apply total","Yi amfani da jimilla")}</Button>
      </div>
    </form>
  </dialog>
}

function FarmInputs({plan,update,result}:{plan:Season;update:Update;result:Results|null}) {
  const {t,term,crops:cropNames} = useLanguage()
  const {values,active,state} = plan
  const [editing,setEditing] = useState<Crop|null>(null)
  const reference = state && stateYields[state]
  const form = useRef<HTMLFormElement>(null)
  useEffect(()=>{
    let closed:HTMLDetailsElement[] = []
    function expand() {
      closed = Array.from(form.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])') ?? [])
      closed.forEach(d=>d.open=true)
    }
    function restore() { closed.forEach(d=>d.open=false) }
    window.addEventListener('beforeprint',expand)
    window.addEventListener('afterprint',restore)
    return ()=>{
      window.removeEventListener('beforeprint',expand)
      window.removeEventListener('afterprint',restore)
    }
  },[])

  function field({key,label,min=0,max=1e9,step=1}:Field) {
    const calculated = active.some(c=>key===`${c}Cost` && !!plan.costs?.[c])
    return <label key={key}>{term(label)}
      <Input className="mt-1.5 h-10 bg-background/40 font-bold text-foreground invalid:border-destructive print:h-7" type="number" name={key} required min={min} max={Number.isFinite(max)?max:undefined} step={step}
        readOnly={calculated} inputMode={step===1?'numeric':'decimal'} value={Number.isFinite(values[key])?values[key]:''}
        onChange={e=>update({...plan,edited:true,values:{...values,[key]:e.target.valueAsNumber}})}/>
    </label>
  }
  return <>
    {editing && <ExpenseEditor plan={plan} crop={editing} apply={update} close={()=>setEditing(null)}/>}
    <form className="min-w-0 space-y-4" id="farm" ref={form} onSubmit={e=>e.preventDefault()}>
    <Card className="panel">
      <h2><SlidersHorizontal/> {t("Farm inputs","Bayanan gona")}</h2>
      <div id="fields" className="grid grid-cols-2 gap-3 mt-4 [&_label:last-child]:col-span-full">{farmFields(values.cash).map(field)}</div>
      <p className="hint">{t("Reserved cash stays outside your farm budget.","Ba a haɗa kuɗin da aka ware cikin kasafin gona ba.")}</p>
      <label className="mt-4">{t("State yield reference","Bayanan girbin jiha")}
        <select id="state" value={state} onChange={e=>update({...plan,state:e.target.value as Place|''})}>
          <option value="">{t("Choose a state or FCT","Zaɓi jiha ko Abuja")}</option>
          {places.map(s=><option key={s}>{s}</option>)}
        </select>
      </label>
      {reference && <div id="reference">
        <p className="hint">{t("2024 wet-season harvest · kg/ha","Girbin daminar 2024 · kg/ha")}</p>
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-1 text-sm [&_dd]:text-right [&_dd]:font-bold">{active.flatMap(crop=>[
          <dt key={crop}>{cropNames[crop]}</dt>,
          <dd key={crop+'Yield'}>{reference[crop]?.toLocaleString('en-NG') ?? t("Not reported","Babu bayani")}</dd>
        ])}</dl>
        <p className="hint">{t("State averages, before losses or home use. Your saleable quantities stay unchanged.","Matsakaicin girbin jiha kafin cire ɓarna ko amfanin gida. Adadin da za a sayar bai canza ba.")} <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf" target="_blank" rel="noopener">NAERLS tables 12.1, 12.2, 12.5 &amp; 12.7</a></p>
      </div>}
    </Card>
    <Card id="crops" className="panel">
      <h2><Wheat/> {t("Crop budgets","Kasafin amfanin gona")}</h2>
      <p>{t("Choose crops to compare on separate plots. Budgets are per hectare.","Zaɓi abin da za a kwatanta a filaye dabam. Kasafi na hekta ɗaya ne.")}</p>
      <div id="choices" className="mt-4 grid grid-cols-2 gap-2 print:hidden" role="group" aria-label={t("Crops to compare","Abin da za a kwatanta")}>
        {names.map(name=><label className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-1.5 py-3 has-checked:bg-accent has-checked:text-foreground [&_input]:size-4" key={name}>
          <input type="checkbox" id={`use-${name}`} checked={active.includes(name)}
            disabled={active.length===1 && active.includes(name)}
            onChange={e=>update(selectCrops(plan,names.filter(n=>n===name ? e.target.checked : active.includes(n))))}/>
          {cropNames[name]}
        </label>)}
      </div>
      {active.map((crop,i)=>{
        const amount = result?.crops[i].breakEven
        const breakdown = plan.costs?.[crop]
        return <details key={crop} className={`${crop} group mt-4 border-t pt-4 print:mt-1 print:pt-1`} open>
          <summary className="crop-dot list-none text-sm font-extrabold after:float-right after:content-['+'] group-open:after:content-['−']">{cropNames[crop]}</summary>
          {crop==='rice' && <p className="hint">{t("Use unmilled paddy for both weight and price.","Yi amfani da nauyi da farashin shinkafa mai ɓawo.")}</p>}
          <Button className="mt-3 w-full text-xs print:hidden" type="button" variant="secondary" onClick={()=>setEditing(crop)}>
            <Calculator/>{breakdown?t("Edit expenses","Gyara kuɗaɗe"):t("Calculate from expenses","Lissafa kuɗaɗe")}
          </Button>
          {breakdown && <div className="mt-3 space-y-1 text-xs">
            {categories.filter(key=>breakdown[key]!=null).map(key=><div className="flex justify-between" key={key}><span>{term(key)}</span><span>{money(breakdown[key]!)}</span></div>)}
            <button type="button" className="mt-2 text-primary underline print:hidden" onClick={()=>{
              if (!confirm(t("Remove this breakdown and keep its total as a manual cost?","A cire jerin kuɗaɗe a bar jimillar kawai?"))) return
              const costs = {...plan.costs}
              delete costs[crop]
              update({...plan,costs})
            }}>{t("Use manual total instead","Shigar da jimilla da hannu")}</button>
          </div>}
          <div className="mt-4 grid grid-cols-2 gap-3 print:gap-1 [&_label:last-child]:col-span-full">{cropFields(crop).map(field)}</div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-accent p-2.5 text-xs [&_b]:text-sm [&_b]:text-primary">{t("Break-even / bag","Farashin rufe kuɗi / buhu")} <b id={`${crop}Break`}>
            {amount === undefined ? '—' : amount === null ? t("No sales","Babu sayarwa") : money(amount)}
          </b></div>
        </details>
      })}
    </Card>
  </form></>
}

const sliders = [
  ['price','Net selling price'],['harvest','Saleable harvest'],['expenses','Cash costs']
] as const

function ScenarioSelect({active,scenario,change,alternate=false}:{active:Crop[];scenario:string;change:(value:string)=>void;alternate?:boolean}) {
  const {t} = useLanguage()
  return <select className="print:hidden" aria-label={alternate?t('Alternative scenario','Gwaji na biyu'):t("Scenario","Yanayin gwaji")} id={alternate?'alternative':'scenario'} value={scenario} onChange={e=>change(e.target.value)}>
        <option value="">{t("Custom scenario","Saita gwajin kanka")}</option>
        {active.some(c=>c==='rice'||c==='soya') && <optgroup label={t("Rice & soya costs · 2023–24","Kuɗin shinkafa da waken soya · 2023–24")}>
          {Object.keys(costPairs).map(s=><option key={s} value={`cost:${s}`}>{s} {t("· Costs","· Kuɗaɗe")}</option>)}
        </optgroup>}
        {active.some(c=>c==='maize'||c==='cowpea') && Object.entries(markets).map(([market,years])=>
          <optgroup key={market} label={`${market} · ${t('Maize & cowpea prices','Farashin masara da wake')}`}>
            {Object.keys(years).reverse().map(year=>
              <option key={year} value={market==='Giwa'?year:`${market}:${year}`}>{market} · {year}</option>)}
          </optgroup>)}
      </select>
}

function StressTest({plan,result,update}:{plan:Season;result:Results;update:Update}) {
  const {t,term,crops:cropNames} = useLanguage()
  const {active,values,scenario} = plan
  const {plans,factors} = result
  const p = plans[plan.selected]
  const feasible = plans.filter(row=>row.remaining>=0 && row.buffer>=0)
  const changes = factors && active.map(name=>{
    const change = factors.changes[name]
    return `${cropNames[name]} ${change == null ? t("held fixed","bai canza ba") : signed(Math.round((change-1)*1000)/10)}`
  })
  return <Card className="panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2><Activity/> {t("Stress test","Gwajin canji")}</h2>
      <ScenarioSelect active={active} scenario={scenario} change={scenario=>update({...plan,scenario})}/>
    </div>
    {factors ? <p className="mt-4" id="replay">{term(factors.label)}. {changes?.join(', ')}. {factors.kind==='price' ?
      t("FEWS NET wholesale changes applied to net offers. Costs and quantity unchanged.","An yi amfani da sauyin farashin jumla na FEWS NET. Kuɗin noma da adadi ba su canza ba.") :
      t("NAERLS production cost changes per hectare. Prices and quantity unchanged.","Sauyin kuɗin noma na hekta ɗaya daga NAERLS. Farashi da adadi ba su canza ba.")}</p> : <>
      <div id="sliders" className="mt-5 grid gap-3 lg:grid-cols-3 lg:gap-6">{sliders.map(([key,title])=><label key={key}>
        {term(title)}<output className="float-right font-extrabold text-primary" id={key}>{signed(values[key])}</output>
        <input className="mt-3 w-full print:hidden" name={key} type="range" min="-100" max="100" step="5" value={values[key]}
          onChange={e=>update({...plan,values:{...values,[key]:e.target.valueAsNumber}})}/>
      </label>)}</div>
      <p id="coverage" className="hint">{t("Try historical rice and soya cost changes or maize and cowpea market prices in the scenario menu.","Gwada sauyin kuɗin noman shinkafa da waken soya ko farashin masara da wake na baya.")}</p>
    </>}
    <div className="mt-4 grid grid-cols-2 divide-x rounded-xl bg-muted py-4 text-xs text-muted-foreground sm:text-sm [&>div]:px-3 [&>div]:wrap-anywhere [&_b]:mt-1 [&_b]:block [&_b]:text-lg sm:[&_b]:text-2xl">
      <div>{t("Revised margin","Ragowa bayan canji")}<b id="revised" className={p.stressed<0?'text-destructive':'text-primary'}>{money(p.stressed)}</b></div>
      <div><span id="gapLabel">{p.remaining<0?t("Extra cash needed","Ƙarin kuɗin da ake buƙata"):t("Cash left before sale","Ragowar kuɗi kafin sayarwa")}</span>
        <b id="gap" className={p.remaining<0?'text-destructive':'text-primary'}>{money(Math.abs(p.remaining))}</b></div>
    </div>
    <p className="mt-3" id="insight" aria-live="polite">{feasible.length ?
      `${feasible.length} ${t('of','cikin')} ${plans.length} ${t('allocations fit both budgets.','na rabon ƙasa sun dace da kasafin biyu.')} ${feasible.includes(p)?t("This split fits.","Kuɗi sun isa wannan rabon."):t("This split needs more cash.","Wannan rabon na buƙatar ƙarin kuɗi.")}` :
      t("No split fits both budgets. Try a smaller planted area.","Babu rabon da ya dace da kasafin biyu. Gwada rage filin shuka.")}</p>
  </Card>
}

function Comparison({plan,result,update}:{plan:Season;result:Results;update:Update}) {
  const {t,term,crops} = useLanguage()
  const other = otherStress(plan)
  const {rows,factors} = comparison(plan,result)
  const labels = [t('Base','Na farko'),t('Current test','Gwajin yanzu'),t('Alternative','Na biyu')]
  const metrics = [
    ['sales',t('Net sales','Kuɗin sayarwa bayan caji')],
    ['cost',t('Production costs','Kuɗin noma')],
    ['margin',t('Cash margin','Ragowar kuɗi')],
    ['delta',t('Change from base','Bambanci da farko')],
    ['gap',t('Funding gap','Gibin kuɗi')]
  ] as const
  const scale = Math.max(1,...rows.map(row=>Math.abs(row.margin)))
  const gap = Math.max(...rows.map(row=>row.gap))
  const change = (alternative:Stress)=>update({...plan,alternative})
  const custom = (v:Pick<Stress,'price'|'harvest'|'expenses'>)=>
    `${t('Net price','Farashi')} ${signed(v.price)} · ${t('Harvest','Girbi')} ${signed(v.harvest)} · ${t('Costs','Kuɗi')} ${signed(v.expenses)}`
  return <Card id="comparison" className="panel min-w-0 scroll-mt-4">
    <h2><Columns3/>{t('Compare scenarios','Kwatanta gwaje-gwaje')}</h2>
    <p>{t('Same land split and reserve. Each test starts from the base, not from the other test.',
      'Rabon ƙasa da kuɗin da aka ware iri ɗaya ne. Ana fara kowane gwaji daga tsarin farko.')}</p>
    <div className="my-4 rounded-xl bg-muted p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b className="text-sm">{labels[2]}</b>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button size="sm" variant="outline" onClick={()=>change(moderate)}>{t('Moderate','Matsakaici')}</Button>
          <Button size="sm" variant="outline" onClick={()=>change(severe)}>{t('Severe','Mai tsanani')}</Button>
        </div>
        <ScenarioSelect alternate active={plan.active} scenario={other.scenario} change={scenario=>change({...other,scenario})}/>
      </div>
      {factors ? <p className="text-xs">{term(factors.label)} · {factors.kind==='price'?t('Net price','Farashi'):t('Costs','Kuɗi')}: {plan.active.map(c=>{
        const ratio = factors.changes[c]
        return `${crops[c]} ${ratio===undefined?t('held fixed','bai canza ba'):signed(Math.round((ratio-1)*1000)/10)}`
      }).join(' · ')}</p>:<>
        <div className="mt-4 grid gap-3 lg:grid-cols-3 print:hidden">
          {sliders.map(([key,title])=><label key={key}>
            <span className="flex justify-between gap-1">{term(title)}<b>{signed(other[key])}</b></span>
            <input aria-label={`${labels[2]} · ${term(title)}`} className="mt-2 w-full" name={`alternative-${key}`} type="range" min="-100" max="100" step="5" value={other[key]}
              onChange={e=>change({...other,[key]:e.target.valueAsNumber})}/>
          </label>)}
        </div>
        <p className="hidden print:block">{custom(other)}</p>
      </>}
    </div>
    <p className="mb-3 text-xs"><b>{labels[1]}:</b> {result.factors?term(result.factors.label):custom(plan.values)}</p>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 print:grid-cols-3">
      {rows.map((row,i)=><div key={i} className="min-w-0 rounded-lg border p-3">
        <h3 className="m-0 text-sm">{labels[i]}</h3>
        <div aria-hidden="true" className="relative my-3 h-2 rounded-full bg-muted after:absolute after:inset-y-[-3px] after:left-1/2 after:w-px after:bg-foreground/60">
          <span className={`absolute h-full rounded-full ${row.margin<0?'right-1/2 bg-destructive':'left-1/2 bg-primary'}`} style={{width:`${Math.abs(row.margin)/scale*50}%`}}/>
        </div>
        <dl className="grid gap-2 text-xs">{metrics.map(([key,label])=>
          <div key={key} className={`flex flex-wrap justify-between gap-1 ${key==='margin'?'border-t pt-2 font-bold':''}`}>
            <dt>{label}</dt>
            <dd className={`font-bold wrap-anywhere ${row[key]<0 || (key==='gap' && row.gap>0)?'text-destructive':'text-primary'}`}>
              {key==='delta' && row.delta>0?'+':''}{money(row[key])}
            </dd>
          </div>)}</dl>
      </div>)}
    </div>
    <p aria-live="polite" className={`mt-3 rounded-lg p-3 text-sm font-bold ${gap?'bg-amber-50 text-amber-900':'bg-secondary text-primary'}`}>
      {gap?t(`Largest shortfall before sale: ${money(gap)}.`,`Gibi mafi girma kafin sayarwa: ${money(gap)}.`):
        t('Available cash covers all three budgets.','Kuɗi sun isa ga kasafin duka uku.')}
    </p>
    <div className="mt-3 flex flex-wrap items-center gap-3 print:hidden">
      <Button variant="outline" size="sm" onClick={()=>update(swapStress(plan))}>{t('Swap tests','Musanya gwaje-gwaje')}</Button>
      <p className="min-w-36 flex-1 text-xs">{t('Recommendations and the assistant use the current test. Save the plan to keep both tests.',
        'Shawarwari da mataimaki suna amfani da gwajin yanzu. Ajiye tsari don riƙe gwaje-gwajen biyu.')}</p>
    </div>
  </Card>
}

function PlanResults({plan,result,update}:{plan:Season;result:Results;update:Update}) {
  const {t,crops:cropNames} = useLanguage()
  const {active,selected} = plan
  const p = result.plans[selected]
  return <div id="results" className="min-w-0 space-y-4">
    <Card className="panel border-0 bg-forest bg-[url('../fields.svg')] bg-size-[50%_100%] bg-right bg-no-repeat text-white print:bg-white print:bg-none print:text-black">
      <div className="text-xs font-extrabold tracking-widest text-emerald-100 print:text-black">{t("BASE CASH MARGIN","RAGOWAR KUƊI NA FARKO")}</div>
      <strong id="margin" className={`my-2 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-5xl ${p.margin<0?'text-orange-200 print:text-black':''}`}>{money(p.margin)}</strong>
      <p id="split" className="max-w-2/3 text-emerald-50 print:text-black">{describe(p.land,cropNames)}</p>
      <div className="mt-6 flex gap-4 divide-x divide-white/30 text-xs [&>div]:pr-4 [&>div]:wrap-anywhere [&_b]:mt-1 [&_b]:block [&_b]:text-base sm:[&_b]:text-xl">
        <div>{t("Cash needed","Kuɗin da ake buƙata")}<b id="cost">{money(p.cost)}</b></div>
        <div><span id="bufferLabel">{p.buffer<0?t("Base cash gap","Gibin kuɗin farko"):t("Cash left before sale","Ragowar kuɗi kafin sayarwa")}</span>
          <b id="buffer">{money(Math.abs(p.buffer))}</b></div>
      </div>
    </Card>
    <StressTest plan={plan} result={result} update={update}/>
    <Comparison plan={plan} result={result} update={update}/>
    <Card className="panel print:break-inside-auto">
      <h2><Columns3/> {t("Compare land splits","Kwatanta rabon ƙasa")}</h2>
      <p>{t("Choose a row to see its results above. Each step is 25% of your land.","Zaɓi layi don ganin sakamako a sama. Kowane mataki kashi 25% ne na ƙasarka.")}</p>
      <div className="my-4 flex flex-wrap gap-3 text-xs font-semibold">{active.map(name=><span key={name} className={`crop-dot ${name}`}>{cropNames[name]}</span>)}</div>
      <Table className="text-right text-[11px] font-bold lg:text-sm [&_th]:text-right [&_th:first-child]:text-left [&_th]:whitespace-normal [&_td]:px-1 [&_th]:px-1">
        <TableHeader><TableRow><TableHead>{t("Split (ha)","Rabo (ha)")}</TableHead><TableHead>{t("Base margin","Ragowar farko")}</TableHead><TableHead>{t("Revised","Bayan canji")}</TableHead><TableHead>{t("Cash gap","Gibin kuɗi")}</TableHead></TableRow></TableHeader>
        <TableBody>{result.plans.map((row,i)=>
          <TableRow key={i} className="cursor-pointer data-[state=selected]:bg-secondary data-[state=selected]:inset-shadow-[3px_0_var(--color-primary)]" data-state={i===selected?'selected':undefined} onClick={()=>update({...plan,selected:i})}>
            <TableCell className="w-1/4 whitespace-normal"><button className="block w-full text-left" data-i={i} aria-pressed={i===selected} aria-label={describe(row.land,cropNames)}>
              {active.map(crop=>ha(row.land[crop])).join(' / ')}
              <span className="mt-1.5 flex h-1.5 overflow-hidden rounded-full">{active.map(crop=><i key={crop} className={`${crop} bg-[var(--crop)]`} style={{flex:row.land[crop]}}/>)}</span>
            </button></TableCell>
            <TableCell>{money(row.margin)}{row.buffer<0 && <small className="block text-amber-800">{t("Over budget","Ya wuce kasafi")}</small>}</TableCell>
            <TableCell>{money(row.stressed)}</TableCell>
            <TableCell className={row.remaining<0?'text-destructive':''}>{money(Math.max(0,-row.remaining))}</TableCell>
          </TableRow>)}</TableBody>
      </Table>
      <p className="hint">{t("Cash gap is the extra money needed before sale in the selected scenario. Margins assume you can fund all costs.","Gibi shi ne ƙarin kuɗin da ake buƙata kafin sayarwa a wannan gwajin. An ɗauka za a iya biyan duk kuɗin noma wajen lissafin ragowa.")}</p>
    </Card>
  </div>
}

export function Planner() {
  const {t,feedback} = useLanguage()
  const {plan,setPlan,ready,farm,cycle,drafts,key,saving,blocked,save:savePlan,reset:resetPlan} = useSeason()
  const discard = !!(farm || cycle.label || drafts[key] || cycle.payments?.length)
  const [message,setMessage] = useState('')
  const error = validationError(plan)
  const result = error ? null : compare(plan.values,plan.scenario,plan.active)
  function update(next:Season) {
    setMessage('')
    setPlan(next)
  }
  async function save() {
    if (await savePlan()) setMessage('Plan saved in this browser.')
  }
  async function reset() {
    if (!confirm(discard?t("Discard edits to this season and return to its last saved plan?","A watsar da gyare-gyaren wannan kaka a dawo da tsarin da aka ajiye?"):t("Remove the unassigned personal plan and restore the example farm?","A goge tsarin da ba shi da kaka a dawo da gonar misali?"))) return
    if (await resetPlan()) setMessage('')
  }
  return <div id="planner">
    <div className="heading">
      <div className="min-w-0 wrap-anywhere"><h1>{t("Season planner","Tsara noma")}</h1><p id="mode">{farm?`${farm.name} · ${t('Check all example crop inputs before use','Duba bayanan misali kafin amfani')}`:plan.edited ?
        t("Edited assumptions · Check your local costs and offers","An gyara bayanai · Duba kuɗaɗe da farashin yankinka") : t("Example farm · Fictional inputs in Nigerian naira","Gonar misali · Bayanan gwaji da naira")}</p></div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button variant="outline" id="reset" disabled={!ready||blocked||saving||(discard&&!drafts[key])} onClick={reset}><RotateCcw/> {discard?t('Discard edits','Soke gyara'):t("Reset","Mayar da farko")}</Button>
        <Button id="save" disabled={!ready||blocked||saving||!!error} onClick={save}><Bookmark/> {t("Save on device","Ajiye a na’ura")}</Button>
        <Button asChild variant="outline"><Link href="/reports/">{t('PDF report','Rahoton PDF')}</Link></Button>
      </div>
    </div>
    <p id="feedback" className="mb-4 rounded-lg bg-amber-100 p-3 text-amber-900 empty:hidden print:hidden" role="status">{feedback(error||(drafts[key]?'':message))}</p>
    <div className="grid gap-4 md:grid-cols-[minmax(300px,32%)_minmax(0,1fr)] xl:gap-5 print:grid-cols-[34%_64%] print:gap-[2%]">
      <FarmInputs plan={plan} update={update} result={result}/>
      {result && <PlanResults plan={plan} result={result} update={update}/>}
    </div>
  </div>
}
