'use client'

import { useLanguage } from './language'
import { useRef, useState } from 'react'
import { CalendarDays, CloudRain, Pencil, Plus, Sun, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { validLabel } from '../farms'
import { validationError } from '../season'
import { useSeason } from './Shell'

export function SeasonSwitcher() {
  const {t,seasonName} = useLanguage()
  const {book,cycle,plan,farm,drafts,key,changeSeason,deleteSeason,switchSeason} = useSeason()
  const dialog = useRef<HTMLDialogElement>(null)
  const [mode,setMode] = useState<'label'|'copy'|'example'>('label')
  const [kind,setKind] = useState('Wet')
  const [year,setYear] = useState('')
  const [failed,setFailed] = useState(false)
  const dry = cycle.label.startsWith('Dry')
  const Icon = !cycle.label ? CalendarDays : dry ? Sun : CloudRain
  const label = `${kind} ${year}`
  const duplicate = book.cycles.some(c=>c.label===label)
  const invalid = !!validationError(plan)
  const editing = mode==='label'

  function open(edit:boolean) {
    setMode(edit?'label':invalid?'example':'copy')
    setKind(edit ? (dry?'Dry':'Wet') : (dry?'Wet':'Dry'))
    setYear(cycle.label.split(' ')[1] || String(new Date().getFullYear()))
    setFailed(false)
    dialog.current?.showModal()
  }

  return <section aria-label={t("Growing season","Kakar noma")} className="mt-4 rounded-xl border bg-card px-3 py-2 print:border-none">
    <div className="flex flex-wrap items-center gap-2">
      <Icon className={`size-5 ${dry?'text-amber-700':'text-primary'}`}/>
      <span className="max-w-48 truncate text-sm font-bold">{farm?.name || t("Personal plan","Tsarina")}</span>
      <span className="hidden print:inline">{seasonName(cycle.label) || t("Season not set","Ba a zaɓi kaka ba")}</span>
      {book.cycles.length>1 && <select className="print:hidden" aria-label={t("Active growing season","Kakar da ake amfani da ita")} value={cycle.id}
        onChange={e=>switchSeason(e.target.value)}>
        {book.cycles.map(c=><option key={c.id} value={c.id}>{seasonName(c.label) || t("Unassigned plan","Tsari ba tare da kaka ba")}</option>)}
      </select>}
      <Button className="print:hidden" variant="ghost" size="sm" onClick={()=>open(true)}>
        <Pencil/>{book.cycles.length>1?t("Edit season","Gyara kaka"):seasonName(cycle.label) || t("Set season","Zaɓi kaka")}
      </Button>
      <Button className="ml-auto print:hidden" variant="secondary" size="sm" onClick={()=>open(false)}><Plus/> {t("Add season","Ƙara kaka")}</Button>
    </div>
    {dry && <p className="text-xs">{t("Dry season: check water, pumping and irrigation costs. The map’s 2024 wet-season yields are historical references only.","Rani: duba kuɗin ruwa, famfo da ban ruwa. Taswirar girbin daminar 2024 bayani ne na baya kawai.")}</p>}
    <dialog ref={dialog} aria-labelledby="season-title" className="m-auto max-h-[90dvh] w-[92vw] max-w-md rounded-2xl bg-card p-5 text-foreground backdrop:bg-forest/70 print:hidden">
      <form className="grid gap-4" onSubmit={async e=>{
        e.preventDefault()
        if (await changeSeason(label,mode)) dialog.current?.close()
        else setFailed(true)
      }}>
        <div>
          <h2 id="season-title">{editing?t("Set growing season","Zaɓi kakar noma"):t("Add a growing season","Ƙara kakar noma")}</h2>
          <p className="wrap-anywhere">{farm?.name || t("Personal plan","Tsarina")} {t("· Use the year planting starts, even if harvest falls in the next year.","· Zaɓi shekarar fara shuka ko da za a yi girbi a shekara mai zuwa.")}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>{t("Season type","Nau’in kaka")}<select value={kind} onChange={e=>setKind(e.target.value)}>
            <option value="Wet">{t("Wet season","Damina")}</option><option value="Dry">{t("Dry season","Rani")}</option>
          </select></label>
          <label>{t("Planting year","Shekarar shuka")}<Input className="mt-1.5 h-10" type="number" required min={1900} max={2199} value={year} onChange={e=>setYear(e.target.value)}/></label>
        </div>
        {!editing && <label>{t("Starting budget","Kasafin farko")}<select value={mode} onChange={e=>setMode(e.target.value==='copy'?'copy':'example')}>
          <option value="copy" disabled={invalid}>{t("Copy budget, not payments","Kwafi kasafi ba biyan kuɗi ba")}</option>
          <option value="example">{t("Use fictional example inputs","Yi amfani da misalin gwaji")}</option>
        </select></label>}
        <p className="rounded-lg bg-muted p-3 text-xs">{editing?
          t("This labels the current plan. Save any budget edits separately in the planner.","Wannan yana sa wa tsarin suna ne. Ajiye gyaran kasafi dabam a shafin tsara noma."):
          mode==='copy'?t("This saves an independent copy, including current edits and the stress scenario. Review cash and costs for the new season. No profit carries over.","Za a ajiye kwafi dabam tare da gyare-gyare da gwajin canji. Duba kuɗin sabuwar kaka. Ba a tura riba kai tsaye."):
          t("This saves a separate example plan. Replace the sample inputs with your own costs and offers.","Za a ajiye misali dabam. Sauya bayanan da kuɗin nomanka da farashin mai saye.")}</p>
        {duplicate && cycle.label!==label && <p role="alert">{t("This farm already has a","An riga an tsara")} {seasonName(label)} {t("plan. Choose another year or season.","a gonar nan. Zaɓi wata shekara ko kaka.")}</p>}
        {failed && <p role="alert">{t("Could not save. Close this window to check the storage message.","An kasa ajiya. Rufe wannan taga don duba saƙon ajiya.")}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          {editing && book.cycles.length>1 && <Button type="button" className="mr-auto text-destructive" variant="ghost" size="icon" aria-label={t("Delete current season","Goge wannan kaka")} onClick={async ()=>{
            if (confirm(t(`Delete ${cycle.label || 'the unassigned plan'} and its expenses${drafts[key]?' including unsaved edits':''}? Other seasons will stay saved.`,`A goge ${seasonName(cycle.label)||'tsarin da ba shi da kaka'} da duk kuɗaɗen da gyare-gyarensa? Sauran tsare-tsaren za su kasance.`)) && !await deleteSeason()) setFailed(true)
          }}><Trash2/></Button>}
          <Button type="button" variant="outline" onClick={()=>dialog.current?.close()}>{t("Cancel","Soke")}</Button>
          <Button disabled={duplicate || !validLabel(label)}>{editing?t("Save season","Ajiye kaka"):t("Create season","Ƙirƙiri kaka")}</Button>
        </div>
      </form>
    </dialog>
  </section>
}
