import { useEffect, useRef, useState } from 'react'
import { currentCycle, draftKey, emptyWorkspace, restoreWorkspace, saveBook, savePlan, updateCycle, validLabel, type Farm, type Workspace } from '../farms'
import { initial, validationError, type Season } from '../season'
import { currentSnapshot, deviceWorkspace } from '../device-store'
import { validatePayments, type Payment } from '../expenses'

export function useFarms() {
  const [workspace,setWorkspace] = useState(emptyWorkspace)
  const [ready,setReady] = useState(false)
  const [problem,setProblem] = useState('')
  const [drafts,setDrafts] = useState<Record<string,Season>>({})
  const [blocked,setBlocked] = useState(false)
  const snapshot = useRef('')
  const writing = useRef(false)
  const [saving,setSaving] = useState(false)
  const {farms,current,personal} = workspace
  const farm = farms.find(f=>f.id===current)
  const book = farm?.book ?? personal
  const cycle = currentCycle(book)
  const key = draftKey(current,cycle.id)
  const plan = drafts[key] ?? cycle.plan
  const conflict = 'This workspace changed in another tab. Keep a copy of your edits and reload before saving.'

  useEffect(()=>{
    let cancelled = false
    // Some browsers leave IndexedDB pending indefinitely. Never replace a
    // fallback session with a late result, or write it over saved records.
    const unavailable = ()=>{
      if (cancelled) return
      cancelled = true
      setBlocked(true)
      setProblem('Saved farms could not be loaded. Storage is disabled to protect existing data.')
      setReady(true)
    }
    const timeout = window.setTimeout(unavailable,8000)
    deviceWorkspace().then(raw=>{
      if (cancelled) return
      snapshot.current = raw
      setWorkspace(restoreWorkspace(raw,null))
      setReady(true)
    }).catch(unavailable).finally(()=>window.clearTimeout(timeout))
    return ()=>{cancelled=true;window.clearTimeout(timeout)}
  },[])

  async function canExport() {
    if (!ready || blocked || writing.current) return false
    try {
      if (await currentSnapshot()===snapshot.current) return true
      setProblem(conflict)
    } catch {
      setProblem('Saved records could not be verified. Reopen Gona before exporting.')
    }
    return false
  }
  async function commit(next:Workspace,clear:string[]=[]) {
    if (!ready || blocked || writing.current) return false
    writing.current = true
    setSaving(true)
    try {
      const raw = JSON.stringify(next)
      if (await deviceWorkspace({expected:snapshot.current,next:raw})!==raw) {
        setProblem(conflict)
        return false
      }
      snapshot.current = raw
    } catch {
      setProblem('Could not save to this browser. Check available space and storage permissions.')
      return false
    } finally {
      writing.current = false
      setSaving(false)
    }
    setWorkspace(next)
    setProblem('')
    if (clear.length) {
      setDrafts(prev=>{
        const copy = {...prev}
        for (const id of clear) if (prev[id]===drafts[id]) delete copy[id]
        return copy
      })
    }
    return true
  }
  function storeFarm(profile:Farm) {
    const exists = farms.some(f=>f.id===profile.id)
    const updated = exists ? farms.map(f=>f.id===profile.id?profile:f) : [...farms,profile]
    return commit({...workspace,current:profile.id,farms:updated},[draftKey(profile.id,profile.book.active)])
  }
  function removeFarm(id:string) {
    const keys = farms.find(f=>f.id===id)?.book.cycles.map(c=>draftKey(id,c.id))
    return commit({...workspace,current:current===id?'':current,farms:farms.filter(f=>f.id!==id)},keys)
  }
  function reset() {
    if (farm || cycle.label || drafts[key] || cycle.payments?.length) return commit(workspace,[key])
    return commit(savePlan(workspace,initial),[key])
  }
  function changeSeason(label:string,mode:'label'|'copy'|'example') {
    if (!validLabel(label) || book.cycles.some(c=>c.label===label)) return false
    if (mode==='label') return commit(saveBook(workspace,updateCycle(book,{label})))
    if (mode==='copy' && validationError(plan)) return false
    const id = crypto.randomUUID()
    const source = mode==='copy' ? plan : {...initial,state:farm?.location ?? initial.state}
    const cycles = [...book.cycles,{id,label,plan:source}]
    return commit(saveBook(workspace,{active:id,cycles}))
  }
  function deleteSeason() {
    const cycles = book.cycles.filter(c=>c.id!==cycle.id)
    return cycles.length>0 && commit(saveBook(workspace,{active:cycles[0].id,cycles}),[key])
  }
  return {
    farms,farm,ready,problem,plan,drafts,storeFarm,removeFarm,reset,personal,
    book,cycle,key,changeSeason,deleteSeason,saving,blocked,workspace,canExport,
    savePayments:(payments:Payment[])=>{
      validatePayments(payments)
      return commit(saveBook(workspace,updateCycle(book,{payments})))
    },
    restoreBackup:(next:Workspace)=>commit(next,Object.keys(drafts)),
    switchSeason:(active:string)=>book.cycles.some(c=>c.id===active) && commit(saveBook(workspace,{...book,active})),
    setPlan:(value:Season)=>setDrafts(prev=>({...prev,[key]:value})),
    switchFarm:(id:string)=>commit({...workspace,current:id}),
    save:()=>commit(savePlan(workspace,plan),[key])
  }
}
