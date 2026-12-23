'use client'

import { useEffect, useRef, useState } from 'react'
import { Activity, Bookmark, Calculator, Columns3, RotateCcw, SlidersHorizontal, Wheat } from 'lucide-react'
import { compare, costPairs, cropNames, markets, names, places, stateYields, type Crop, type Land, type Place } from './model'
import { categories, cropFields, farmFields, itemize, selectCrops, validationError, type Expenses, type Field, type Season } from './season'
import { useSeason } from './app/Shell'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Results = ReturnType<typeof compare>
type Update = (plan:Season)=>void
const money = (value:number) => (value < 0 ? '−₦' : '₦') + Math.abs(value).toLocaleString('en-NG')
const signed = (value:number) => `${value > 0 ? '+' : ''}${value}%`
const ha = (area=0) => +area.toFixed(4)
function describe(land:Land) {
  return names.filter(name=>land[name]).map(name=>
    `${ha(land[name])} ha ${cropNames[name].toLowerCase()}`).join(' · ')
}

function ExpenseEditor({plan,crop,apply,close}:{plan:Season;crop:Crop;apply:Update;close:()=>void}) {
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
      <h2 id="expense-title"><Calculator/>{cropNames[crop]} expenses</h2>
      <p>Enter whole naira per hectare. Blank lines count as zero. Exclude any transport or fees already deducted at sale.</p>
      <div className="my-4 grid grid-cols-2 gap-3">
        {categories.map(key=><label key={key}>{key}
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
        {invalid?'Use non-negative whole naira, up to ₦1 billion total.':<>Total per hectare <b className="float-right">{money(total)}</b></>}
        {!invalid && Number.isFinite(area) && area>0 && <div className="mt-2 border-t pt-2">For {ha(area)} ha in this split <b className="float-right">{money(Math.round(total*area))}</b></div>}
      </div>
      <p className="hint">Applying replaces the current per-hectare cost{Number.isFinite(plan.values[`${crop}Cost`])?` of ${money(plan.values[`${crop}Cost`])}`:''}. Save the plan to keep this breakdown.</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>Cancel</Button>
        <Button disabled={invalid||!Object.keys(items).length}>Apply total</Button>
      </div>
    </form>
  </dialog>
}

function FarmInputs({plan,update,result}:{plan:Season;update:Update;result:Results|null}) {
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
    return <label key={key}>{label}
      <Input className="mt-1.5 h-10 bg-background/40 font-bold text-foreground invalid:border-destructive print:h-7" type="number" name={key} required min={min} max={Number.isFinite(max)?max:undefined} step={step}
        readOnly={calculated} inputMode={step===1?'numeric':'decimal'} value={Number.isFinite(values[key])?values[key]:''}
        onChange={e=>update({...plan,edited:true,values:{...values,[key]:e.target.valueAsNumber}})}/>
    </label>
  }
  return <>
    {editing && <ExpenseEditor plan={plan} crop={editing} apply={update} close={()=>setEditing(null)}/>}
    <form className="min-w-0 space-y-4" id="farm" ref={form} onSubmit={e=>e.preventDefault()}>
    <Card className="panel">
      <h2><SlidersHorizontal/> Farm inputs</h2>
      <div id="fields" className="grid grid-cols-2 gap-3 mt-4 [&_label:last-child]:col-span-full">{farmFields(values.cash).map(field)}</div>
      <p className="hint">Reserved cash stays outside your farm budget.</p>
      <label className="mt-4">State yield reference
        <select id="state" value={state} onChange={e=>update({...plan,state:e.target.value as Place|''})}>
          <option value="">Choose a state or FCT</option>
          {places.map(s=><option key={s}>{s}</option>)}
        </select>
      </label>
      {reference && <div id="reference">
        <p className="hint">2024 wet-season harvest · kg/ha</p>
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-1 text-sm [&_dd]:text-right [&_dd]:font-bold">{active.flatMap(crop=>[
          <dt key={crop}>{cropNames[crop]}</dt>,
          <dd key={crop+'Yield'}>{reference[crop]?.toLocaleString('en-NG') ?? 'Not reported'}</dd>
        ])}</dl>
        <p className="hint">State averages, before losses or home use. Your saleable quantities stay unchanged. <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf" target="_blank" rel="noopener">NAERLS tables 12.1, 12.2, 12.5 &amp; 12.7</a></p>
      </div>}
    </Card>
    <Card id="crops" className="panel">
      <h2><Wheat/> Crop budgets</h2>
      <p>Choose crops to compare on separate plots. Budgets are per hectare.</p>
      <div id="choices" className="mt-4 grid grid-cols-2 gap-2 print:hidden" role="group" aria-label="Crops to compare">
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
          {crop==='rice' && <p className="hint">Use unmilled paddy for both weight and price.</p>}
          <Button className="mt-3 w-full text-xs print:hidden" type="button" variant="secondary" onClick={()=>setEditing(crop)}>
            <Calculator/>{breakdown?'Edit expenses':'Calculate from expenses'}
          </Button>
          {breakdown && <div className="mt-3 space-y-1 text-xs">
            {categories.filter(key=>breakdown[key]!=null).map(key=><div className="flex justify-between" key={key}><span>{key}</span><span>{money(breakdown[key]!)}</span></div>)}
            <button type="button" className="mt-2 text-primary underline print:hidden" onClick={()=>{
              if (!confirm('Remove this breakdown and keep its total as a manual cost?')) return
              const costs = {...plan.costs}
              delete costs[crop]
              update({...plan,costs})
            }}>Use manual total instead</button>
          </div>}
          <div className="mt-4 grid grid-cols-2 gap-3 print:gap-1 [&_label:last-child]:col-span-full">{cropFields(crop).map(field)}</div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-accent p-2.5 text-xs [&_b]:text-sm [&_b]:text-primary">Break-even / bag <b id={`${crop}Break`}>
            {amount === undefined ? '—' : amount === null ? 'No sales' : money(amount)}
          </b></div>
        </details>
      })}
    </Card>
  </form></>
}

const sliders = [
  ['price','Net selling price'],['harvest','Saleable harvest'],['expenses','Cash costs']
] as const

function StressTest({plan,result,update}:{plan:Season;result:Results;update:Update}) {
  const {active,values,scenario} = plan
  const {plans,factors} = result
  const p = plans[plan.selected]
  const feasible = plans.filter(row=>row.remaining>=0 && row.buffer>=0)
  const changes = factors && active.map(name=>{
    const change = factors.changes[name]
    return `${cropNames[name]} ${change == null ? 'held fixed' : signed(Math.round((change-1)*1000)/10)}`
  })
  return <Card className="panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2><Activity/> Stress test</h2>
      <select aria-label="Scenario" id="scenario" value={scenario} onChange={e=>update({...plan,scenario:e.target.value})}>
        <option value="">Custom scenario</option>
        {active.some(c=>c==='rice'||c==='soya') && <optgroup label="Rice & soya costs · 2023–24">
          {Object.keys(costPairs).map(s=><option key={s} value={`cost:${s}`}>{s} · Costs</option>)}
        </optgroup>}
        {active.some(c=>c==='maize'||c==='cowpea') && Object.entries(markets).map(([market,years])=>
          <optgroup key={market} label={`${market} · Maize & cowpea prices`}>
            {Object.keys(years).reverse().map(year=>
              <option key={year} value={market==='Giwa'?year:`${market}:${year}`}>{market} · {year}</option>)}
          </optgroup>)}
      </select>
    </div>
    {factors ? <p className="mt-4" id="replay">{factors.label}. {changes?.join(', ')}. {factors.kind==='price' ?
      'FEWS NET wholesale changes applied to net offers. Costs and quantity unchanged.' :
      'NAERLS production cost changes per hectare. Prices and quantity unchanged.'}</p> : <>
      <div id="sliders" className="mt-5 grid gap-3 lg:grid-cols-3 lg:gap-6">{sliders.map(([key,title])=><label key={key}>
        {title}<output className="float-right font-extrabold text-primary" id={key}>{signed(values[key])}</output>
        <input className="mt-3 w-full print:hidden" name={key} type="range" min="-100" max="100" step="5" value={values[key]}
          onChange={e=>update({...plan,values:{...values,[key]:e.target.valueAsNumber}})}/>
      </label>)}</div>
      <p id="coverage" className="hint">Try historical rice and soya cost changes or maize and cowpea market prices in the scenario menu.</p>
    </>}
    <div className="mt-4 grid grid-cols-2 divide-x rounded-xl bg-muted py-4 text-xs text-muted-foreground sm:text-sm [&>div]:px-3 [&>div]:wrap-anywhere [&_b]:mt-1 [&_b]:block [&_b]:text-lg sm:[&_b]:text-2xl">
      <div>Revised margin<b id="revised" className={p.stressed<0?'text-destructive':'text-primary'}>{money(p.stressed)}</b></div>
      <div><span id="gapLabel">{p.remaining<0?'Extra cash needed':'Cash left before sale'}</span>
        <b id="gap" className={p.remaining<0?'text-destructive':'text-primary'}>{money(Math.abs(p.remaining))}</b></div>
    </div>
    <p className="mt-3" id="insight" aria-live="polite">{feasible.length ?
      `${feasible.length} of ${plans.length} allocations fit both budgets. ${feasible.includes(p)?'This split fits.':'This split needs more cash.'}` :
      'No split fits both budgets. Try a smaller planted area.'}</p>
  </Card>
}

function PlanResults({plan,result,update}:{plan:Season;result:Results;update:Update}) {
  const {active,selected} = plan
  const p = result.plans[selected]
  return <div id="results" className="min-w-0 space-y-4">
    <Card className="panel border-0 bg-forest bg-[url('../fields.svg')] bg-size-[50%_100%] bg-right bg-no-repeat text-white print:bg-white print:bg-none print:text-black">
      <div className="text-xs font-extrabold tracking-widest text-emerald-100 print:text-black">BASE CASH MARGIN</div>
      <strong id="margin" className={`my-2 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-5xl ${p.margin<0?'text-orange-200 print:text-black':''}`}>{money(p.margin)}</strong>
      <p id="split" className="max-w-2/3 text-emerald-50 print:text-black">{describe(p.land)}</p>
      <div className="mt-6 flex gap-4 divide-x divide-white/30 text-xs [&>div]:pr-4 [&>div]:wrap-anywhere [&_b]:mt-1 [&_b]:block [&_b]:text-base sm:[&_b]:text-xl">
        <div>Cash needed<b id="cost">{money(p.cost)}</b></div>
        <div><span id="bufferLabel">{p.buffer<0?'Base cash gap':'Cash left before sale'}</span>
          <b id="buffer">{money(Math.abs(p.buffer))}</b></div>
      </div>
    </Card>
    <StressTest plan={plan} result={result} update={update}/>
    <Card className="panel print:break-inside-auto">
      <h2><Columns3/> Compare land splits</h2>
      <p>Choose a row to see its results above. Each step is 25% of your land.</p>
      <div className="my-4 flex flex-wrap gap-3 text-xs font-semibold">{active.map(name=><span key={name} className={`crop-dot ${name}`}>{cropNames[name]}</span>)}</div>
      <Table className="text-right text-[11px] font-bold lg:text-sm [&_th]:text-right [&_th:first-child]:text-left [&_th]:whitespace-normal [&_td]:px-1 [&_th]:px-1">
        <TableHeader><TableRow><TableHead>Split (ha)</TableHead><TableHead>Base margin</TableHead><TableHead>Revised</TableHead><TableHead>Cash gap</TableHead></TableRow></TableHeader>
        <TableBody>{result.plans.map((row,i)=>
          <TableRow key={i} className="cursor-pointer data-[state=selected]:bg-secondary data-[state=selected]:inset-shadow-[3px_0_var(--color-primary)]" data-state={i===selected?'selected':undefined} onClick={()=>update({...plan,selected:i})}>
            <TableCell className="w-1/4 whitespace-normal"><button className="block w-full text-left" data-i={i} aria-pressed={i===selected} aria-label={describe(row.land)}>
              {active.map(crop=>ha(row.land[crop])).join(' / ')}
              <span className="mt-1.5 flex h-1.5 overflow-hidden rounded-full">{active.map(crop=><i key={crop} className={`${crop} bg-[var(--crop)]`} style={{flex:row.land[crop]}}/>)}</span>
            </button></TableCell>
            <TableCell>{money(row.margin)}{row.buffer<0 && <small className="block text-amber-800">Over budget</small>}</TableCell>
            <TableCell>{money(row.stressed)}</TableCell>
            <TableCell className={row.remaining<0?'text-destructive':''}>{money(Math.max(0,-row.remaining))}</TableCell>
          </TableRow>)}</TableBody>
      </Table>
      <p className="hint">Cash gap is the extra money needed before sale in the selected scenario. Margins assume you can fund all costs.</p>
    </Card>
  </div>
}

export function Planner() {
  const {plan,setPlan,ready,farm,save:savePlan,reset:resetPlan} = useSeason()
  const [message,setMessage] = useState('')
  const error = validationError(plan)
  const result = error ? null : compare(plan.values,plan.scenario,plan.active)
  function update(next:Season) {
    setMessage('')
    setPlan(next)
  }
  function save() {
    if (savePlan()) setMessage('Plan saved in this browser.')
  }
  function reset() {
    if (!confirm(farm?'Discard edits and return to the last saved farm plan?':'Remove the personal plan and restore the example farm?')) return
    if (resetPlan()) setMessage('')
  }
  return <div id="planner">
    <div className="heading">
      <div className="min-w-0 wrap-anywhere"><h1>Season planner</h1><p id="mode">{farm?`${farm.name} · Check all example crop inputs before use`:plan.edited ?
        'Edited assumptions · Check your local costs and offers' : 'Example farm · Fictional inputs in Nigerian naira'}</p></div>
      <div className="flex gap-2 print:hidden">
        <Button variant="outline" id="reset" onClick={reset}><RotateCcw/> Reset</Button>
        <Button id="save" disabled={!ready||!!error} onClick={save}><Bookmark/> Save on device</Button>
      </div>
    </div>
    <p id="feedback" className="mb-4 rounded-lg bg-amber-100 p-3 text-amber-900 empty:hidden print:hidden" role="status">{error||message}</p>
    <div className="grid gap-4 md:grid-cols-[minmax(300px,32%)_minmax(0,1fr)] xl:gap-5 print:grid-cols-[34%_64%] print:gap-[2%]">
      <FarmInputs plan={plan} update={update} result={result}/>
      {result && <PlanResults plan={plan} result={result} update={update}/>}
    </div>
  </div>
}
