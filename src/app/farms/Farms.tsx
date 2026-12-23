'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LandPlot, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cropNames, names, places, type Place } from '../../model'
import { farmFields, initial, selectCrops, validationError, type Season } from '../../season'
import type { Farm } from '../../farms'
import { useSeason } from '../Shell'

function ProfileEditor({profile,source,copying,close}:{profile?:Farm;source:Season;copying:boolean;close:()=>void}) {
  const {storeFarm,farms} = useSeason()
  const [name,setName] = useState(profile?.name??'')
  const [locality,setLocality] = useState(profile?.locality??'')
  const [location,setLocation] = useState<Place|''>(profile?.location??source.state)
  const [plan,setPlan] = useState(source)
  const duplicate = farms.some(f=>f.id!==profile?.id && f.name.toLowerCase()===name.trim().toLowerCase())
  const problem = duplicate ? 'That farm name is already in use.' : validationError(plan)
  return <Card className="panel mb-5">
    <h2><LandPlot/>{profile?'Edit farm':'New farm'}</h2>
    <p>{profile?'Saving updates this farm and its current plan.':copying?'This creates an independent copy of your current plan, including its expenses and stress scenario.':'Enter your farm details. Crop budgets start with fictional examples. Replace them in the planner.'}</p>
    <form className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 [&_input]:mt-1.5" onSubmit={e=>{
      e.preventDefault()
      if (!location || !name.trim() || problem) return
      const updated = {...plan,state:location,edited:true}
      if (storeFarm({id:profile?.id??crypto.randomUUID(),name:name.trim(),location,locality:locality.trim(),plan:updated})) close()
    }}>
      <label>Farm name<Input required maxLength={60} placeholder="e.g. Green Valley" value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>State or FCT<select required value={location} onChange={e=>setLocation(e.target.value as Place|'')}>
        <option value="">Choose a state</option>{places.map(s=><option key={s}>{s}</option>)}
      </select></label>
      <label>Town or LGA (optional)<Input maxLength={80} value={locality} onChange={e=>setLocality(e.target.value)}/></label>
      {farmFields(plan.values.cash).map(({key,label,min=0,max=1e9,step=1})=>
        <label key={key}>{label}<Input type="number" name={key} required min={min} max={Number.isFinite(max)?max:undefined} step={step}
          value={Number.isFinite(plan.values[key])?plan.values[key]:''}
          onChange={e=>setPlan({...plan,values:{...plan.values,[key]:e.target.valueAsNumber}})}/></label>)}
      <fieldset className="col-span-full flex flex-wrap gap-2">
        <legend className="mb-2 text-xs font-bold">Crops to compare</legend>
        {names.map(c=><label key={c} className="flex items-center gap-2 rounded-lg border px-3 py-2 has-checked:bg-accent">
          <input type="checkbox" className="mt-0! size-4" checked={plan.active.includes(c)} disabled={plan.active.length===1&&plan.active.includes(c)}
            onChange={e=>setPlan(selectCrops(plan,names.filter(n=>n===c?e.target.checked:plan.active.includes(n))))}/>
          {cropNames[c]}
        </label>)}
      </fieldset>
      {problem && (duplicate || (Number.isFinite(plan.values.area)&&Number.isFinite(plan.values.cash))) && <p className="col-span-full text-destructive" role="alert">{problem}</p>}
      <div className="col-span-full flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={close}>Cancel</Button>
        <Button disabled={!!problem||!name.trim()||!location}>{profile?'Save changes':'Create farm'}</Button>
      </div>
    </form>
  </Card>
}

export default function Farms() {
  const {farms,farm,plan,ready,drafts,removeFarm,switchFarm} = useSeason()
  const [editor,setEditor] = useState<Farm|'new'|'copy'|null>(null)
  const router = useRouter()
  function open(id:string) {
    if (switchFarm(id)) router.push('/planner/')
  }
  if (!ready) return <p role="status">Loading farms…</p>
  return <>
    <div className="heading">
      <div><h1>My farms</h1><p>Each farm has its own budget, crop mix and expense records in this browser.</p></div>
      {!editor && <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!!validationError(plan)} onClick={()=>setEditor('copy')}>Copy current plan</Button>
        <Button onClick={()=>setEditor('new')}><Plus/> Add farm</Button>
      </div>}
    </div>
    {editor && <ProfileEditor profile={typeof editor==='string'?undefined:editor} copying={editor==='copy'}
      source={editor==='new'?{...initial,values:{...initial.values,area:NaN,cash:NaN}}:editor==='copy'?plan:drafts[editor.id]??editor.plan} close={()=>setEditor(null)}/>}
    {!farms.length && !editor && <Card className="panel items-center gap-3 text-center">
      <LandPlot className="size-16 rounded-2xl bg-secondary p-3 text-primary"/>
      <h2>Create your first farm</h2>
      <p className="max-w-md">Start with your land area, available cash and crops. Your personal plan stays separate.</p>
      <Button onClick={()=>setEditor('new')}>Get started <ArrowRight/></Button>
    </Card>}
    <div className="grid gap-4 md:grid-cols-2">
      {farms.map(f=>{
        const current = farm?.id===f.id
        const draft = drafts[f.id]??f.plan
        const {area,cash,reserve} = draft.values
        return <Card key={f.id} className={`panel min-w-0 ${current?'border-primary':''}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto wrap-anywhere">{f.name}</h2>
            {current && <Badge>Active</Badge>}
            {drafts[f.id] && <Badge variant="secondary">Unsaved</Badge>}
          </div>
          <p className="flex items-center gap-1 wrap-anywhere"><MapPin className="size-4 shrink-0"/>{[f.locality,f.location].filter(Boolean).join(', ')}</p>
          <div className="my-4 grid grid-cols-2 gap-3 rounded-lg bg-muted p-3 text-xs">
            <div>Land<b className="mt-1 block text-base">{Number.isFinite(area)?`${area} ha`:'—'}</b></div>
            <div>Farm budget<b className="mt-1 block text-base wrap-anywhere">{Number.isFinite(cash-reserve)&&cash>=reserve?`₦${(cash-reserve).toLocaleString('en-NG')}`:'—'}</b></div>
          </div>
          <p className="mb-5">{draft.active.map(c=>cropNames[c]).join(' · ')}</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button disabled={!!editor} onClick={()=>open(f.id)}>Open plan <ArrowRight/></Button>
            <Button disabled={!!editor} variant="outline" onClick={()=>{setEditor(f);window.scrollTo(0,0)}}><Pencil/> Edit</Button>
            <Button disabled={!!editor} variant="ghost" size="icon" className="ml-auto text-destructive" aria-label={`Delete ${f.name}`}
              onClick={()=>{if(confirm(`Delete ${f.name}, its plan and expenses from this browser?`)) removeFarm(f.id)}}><Trash2/></Button>
          </div>
        </Card>
      })}
    </div>
    <Card className="panel mt-5 flex-row flex-wrap items-center justify-between gap-3">
      <div><h2>Personal plan {!farm && <Badge>Active</Badge>}{drafts[''] && <Badge variant="secondary">Unsaved</Badge>}</h2><p>Your original planner, separate from named farms.</p></div>
      <Button variant="outline" disabled={!!editor} onClick={()=>open('')}>Open personal plan <ArrowRight/></Button>
    </Card>
  </>
}
