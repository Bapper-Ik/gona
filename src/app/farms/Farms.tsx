'use client'

import { useLanguage } from '../language'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LandPlot, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { names, places, type Place } from '../../model'
import { farmFields, initial, selectCrops, validationError, type Season } from '../../season'
import { currentCycle, draftKey, newBook, updateCycle, type Farm } from '../../farms'
import { useSeason } from '../Shell'
import { Backup } from './Backup'

function ProfileEditor({profile,source,copying,close}:{profile?:Farm;source:Season;copying:boolean;close:()=>void}) {
  const {t,crops:cropNames,term,feedback} = useLanguage()
  const {storeFarm,farms,cycle} = useSeason()
  const [name,setName] = useState(profile?.name??'')
  const [locality,setLocality] = useState(profile?.locality??'')
  const [location,setLocation] = useState<Place|''>(profile?.location??source.state)
  const [plan,setPlan] = useState(source)
  const duplicate = farms.some(f=>f.id!==profile?.id && f.name.toLowerCase()===name.trim().toLowerCase())
  const problem = duplicate ? 'That farm name is already in use.' : validationError(plan)
  return <Card className="panel mb-5">
    <h2><LandPlot/>{profile?t("Edit farm","Gyara gona"):t("New farm","Sabuwar gona")}</h2>
    <p>{profile?t("Saving updates this farm and its current plan.","Ajiya za ta sabunta gonar nan da tsarin kakarta."):copying?t("This copies your budget and stress scenario without payment history.","Za a kwafi kasafi da gwajin canji ba tare da tarihin biyan kuɗi ba."):t("Enter your farm details. Crop budgets start with fictional examples. Replace them in the planner.","Shigar da bayanan gonarka. Kasafin farko misali ne. Sauya shi a shafin tsara noma.")}</p>
    <form className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 [&_input]:mt-1.5" onSubmit={async e=>{
      e.preventDefault()
      if (!location || !name.trim() || problem) return
      const updated = {...plan,state:location,edited:true}
      const book = profile ? updateCycle(profile.book,{plan:updated}) : newBook(updated,copying?cycle.label:'')
      if (await storeFarm({id:profile?.id??crypto.randomUUID(),name:name.trim(),location,locality:locality.trim(),book})) close()
    }}>
      <label>{t("Farm name","Sunan gona")}<Input required maxLength={60} placeholder="e.g. Green Valley" value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>{t("State or FCT","Jiha ko Abuja")}<select required value={location} onChange={e=>setLocation(e.target.value as Place|'')}>
        <option value="">{t("Choose a state","Zaɓi jiha")}</option>{places.map(s=><option key={s}>{s}</option>)}
      </select></label>
      <label>{t("Town or LGA (optional)","Gari ko ƙaramar hukuma (zaɓi)")}<Input maxLength={80} value={locality} onChange={e=>setLocality(e.target.value)}/></label>
      {farmFields(plan.values.cash).map(({key,label,min=0,max=1e9,step=1})=>
        <label key={key}>{term(label)}<Input type="number" name={key} required min={min} max={Number.isFinite(max)?max:undefined} step={step}
          value={Number.isFinite(plan.values[key])?plan.values[key]:''}
          onChange={e=>setPlan({...plan,values:{...plan.values,[key]:e.target.valueAsNumber}})}/></label>)}
      <fieldset className="col-span-full flex flex-wrap gap-2">
        <legend className="mb-2 text-xs font-bold">{t("Crops to compare","Abin da za a kwatanta")}</legend>
        {names.map(c=><label key={c} className="flex items-center gap-2 rounded-lg border px-3 py-2 has-checked:bg-accent">
          <input type="checkbox" className="mt-0! size-4" checked={plan.active.includes(c)} disabled={plan.active.length===1&&plan.active.includes(c)}
            onChange={e=>setPlan(selectCrops(plan,names.filter(n=>n===c?e.target.checked:plan.active.includes(n))))}/>
          {cropNames[c]}
        </label>)}
      </fieldset>
      {problem && (duplicate || (Number.isFinite(plan.values.area)&&Number.isFinite(plan.values.cash))) && <p className="col-span-full text-destructive" role="alert">{feedback(problem)}</p>}
      <div className="col-span-full flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={close}>{t("Cancel","Soke")}</Button>
        <Button disabled={!!problem||!name.trim()||!location}>{profile?t("Save changes","Ajiye gyara"):t("Create farm","Ƙirƙiri gona")}</Button>
      </div>
    </form>
  </Card>
}

export default function Farms() {
  const {t,crops:cropNames,seasonName} = useLanguage()
  const {farms,farm,plan,ready,drafts,removeFarm,switchFarm,personal} = useSeason()
  const [editor,setEditor] = useState<Farm|'new'|'copy'|null>(null)
  const router = useRouter()
  async function open(id:string) {
    if (await switchFarm(id)) router.push('/planner/')
  }
  if (!ready) return <p role="status">{t("Loading farms…","Ana buɗe gonaki…")}</p>
  return <>
    <div className="heading">
      <div><h1>{t("My farms","Gonakina")}</h1><p>{t("Each farm has its own budget, crop mix and expense records in this browser.","Kowace gona tana da nata kasafi, amfanin gona da jerin kuɗaɗe a wannan burauza.")}</p></div>
      {!editor && <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!!validationError(plan)} onClick={()=>setEditor('copy')}>{t("Copy current plan","Kwafi tsarin yanzu")}</Button>
        <Button onClick={()=>setEditor('new')}><Plus/> {t("Add farm","Ƙara gona")}</Button>
      </div>}
    </div>
    {editor && <ProfileEditor profile={typeof editor==='string'?undefined:editor} copying={editor==='copy'}
      source={editor==='new'?{...initial,values:{...initial.values,area:NaN,cash:NaN}}:editor==='copy'?plan:drafts[draftKey(editor.id,editor.book.active)]??currentCycle(editor.book).plan} close={()=>setEditor(null)}/>}
    {!farms.length && !editor && <Card className="panel items-center gap-3 text-center">
      <LandPlot className="size-16 rounded-2xl bg-secondary p-3 text-primary"/>
      <h2>{t("Create your first farm","Ƙirƙiri gonarka ta farko")}</h2>
      <p className="max-w-md">{t("Start with your land area, available cash and crops. Your personal plan stays separate.","Fara da faɗin gona, kuɗin da kake da su da abin da za ka noma. Tsarinka na kanka zai kasance dabam.")}</p>
      <Button onClick={()=>setEditor('new')}>{t("Get started","Fara")} <ArrowRight/></Button>
    </Card>}
    <div className="grid gap-4 md:grid-cols-2">
      {farms.map(f=>{
        const current = farm?.id===f.id
        const cycle = currentCycle(f.book)
        const draft = drafts[draftKey(f.id,cycle.id)]??cycle.plan
        const {area,cash,reserve} = draft.values
        return <Card key={f.id} className={`panel min-w-0 ${current?'border-primary':''}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto wrap-anywhere">{f.name}</h2>
            {current && <Badge>{t("Active","Ana amfani")}</Badge>}
            {f.book.cycles.some(c=>drafts[draftKey(f.id,c.id)]) && <Badge variant="secondary">{t("Unsaved","Ba a ajiye ba")}</Badge>}
          </div>
          <p className="flex items-center gap-1 wrap-anywhere"><MapPin className="size-4 shrink-0"/>{[f.locality,f.location].filter(Boolean).join(', ')}</p>
          <p>{seasonName(cycle.label) || t("Season not set","Ba a zaɓi kaka ba")} · {t(`${f.book.cycles.length} plan${f.book.cycles.length===1?'':'s'}`,`Yawan tsare-tsare: ${f.book.cycles.length}`)}</p>
          <div className="my-4 grid grid-cols-2 gap-3 rounded-lg bg-muted p-3 text-xs">
            <div>{t("Land","Ƙasa")}<b className="mt-1 block text-base">{Number.isFinite(area)?`${area} ha`:'—'}</b></div>
            <div>{t("Farm budget","Kasafin gona")}<b className="mt-1 block text-base wrap-anywhere">{Number.isFinite(cash-reserve)&&cash>=reserve?`₦${(cash-reserve).toLocaleString('en-NG')}`:'—'}</b></div>
          </div>
          <p className="mb-5">{draft.active.map(c=>cropNames[c]).join(' · ')}</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button disabled={!!editor} onClick={()=>open(f.id)}>{t("Open plan","Buɗe tsari")} <ArrowRight/></Button>
            <Button disabled={!!editor} variant="outline" onClick={()=>{setEditor(f);window.scrollTo(0,0)}}><Pencil/> {t("Edit","Gyara")}</Button>
            <Button disabled={!!editor} variant="ghost" size="icon" className="ml-auto text-destructive" aria-label={`${t('Delete','Goge')} ${f.name}`}
              onClick={()=>{if(confirm(t(`Delete ${f.name}, all ${f.book.cycles.length} season plans and their expenses from this browser?`,`A goge ${f.name} da duk tsare-tsarenta guda ${f.book.cycles.length} da kuɗaɗensu daga wannan burauza?`))) removeFarm(f.id)}}><Trash2/></Button>
          </div>
        </Card>
      })}
    </div>
    <Card className="panel mt-5 flex-row flex-wrap items-center justify-between gap-3">
      <div><h2>{t("Personal plan","Tsarina")} {!farm && <Badge>{t("Active","Ana amfani")}</Badge>}{personal.cycles.some(c=>drafts[draftKey('',c.id)]) && <Badge variant="secondary">{t("Unsaved","Ba a ajiye ba")}</Badge>}</h2><p>{seasonName(currentCycle(personal).label) || t("Season not set","Ba a zaɓi kaka ba")} {t("· Separate from named farms.","· Dabam da gonakin da ke da suna.")}</p></div>
      <Button variant="outline" disabled={!!editor} onClick={()=>open('')}>{t("Open personal plan","Buɗe tsarina")} <ArrowRight/></Button>
    </Card>
    {!editor && <Backup/>}
  </>
}
