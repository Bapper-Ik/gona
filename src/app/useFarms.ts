import { useEffect, useRef, useState } from 'react'
import { emptyWorkspace, restoreWorkspace, savePlan, workspaceKey, legacyWorkspaceKey, type Farm, type Workspace } from '../farms'
import { initial, storageKey, legacyStorageKey, type Season } from '../season'

export function useFarms() {
  const [workspace,setWorkspace] = useState(emptyWorkspace)
  const [ready,setReady] = useState(false)
  const [problem,setProblem] = useState('')
  const [drafts,setDrafts] = useState<Record<string,Season>>({})
  const [blocked,setBlocked] = useState(false)
  const snapshot = useRef<string|null>(null)
  const {farms,current,personal} = workspace
  const farm = farms.find(f=>f.id===current)
  const plan = drafts[current] ?? farm?.plan ?? personal

  useEffect(()=>{
    try {
      snapshot.current = localStorage.getItem(workspaceKey)
      const saved = snapshot.current ?? localStorage.getItem(legacyWorkspaceKey)
      const legacy = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey)
      setWorkspace(restoreWorkspace(saved,legacy))
    } catch {
      setBlocked(true)
      setProblem('Saved farms could not be loaded. Storage is disabled to protect existing data.')
    }
    setReady(true)
  },[])

  function commit(next:Workspace,clear?:string) {
    if (!ready || blocked) return false
    try {
      if (localStorage.getItem(workspaceKey)!==snapshot.current) {
        setProblem('This workspace changed in another tab. Keep a copy of your edits and reload before saving.')
        return false
      }
      const raw = JSON.stringify(next)
      localStorage.setItem(workspaceKey,raw)
      snapshot.current = raw
    } catch {
      setProblem('Could not save to this browser. Check available space and storage permissions.')
      return false
    }
    setWorkspace(next)
    setProblem('')
    if (clear!==undefined) {
      setDrafts(prev=>{
        const copy = {...prev}
        delete copy[clear]
        return copy
      })
    }
    return true
  }
  function storeFarm(profile:Farm) {
    const exists = farms.some(f=>f.id===profile.id)
    const updated = exists ? farms.map(f=>f.id===profile.id?profile:f) : [...farms,profile]
    return commit({...workspace,current:profile.id,farms:updated},profile.id)
  }
  function removeFarm(id:string) {
    return commit({...workspace,current:current===id?'':current,farms:farms.filter(f=>f.id!==id)},id)
  }
  function reset() {
    if (farm) return commit(workspace,current)
    const ok = commit(savePlan(workspace,initial),'')
    if (ok) {
      try { localStorage.removeItem(storageKey); localStorage.removeItem(legacyStorageKey) }
      catch { setProblem('Could not clear the older copy of your plan.') }
    }
    return ok
  }
  return {
    farms,farm,ready,problem,plan,drafts,storeFarm,removeFarm,reset,
    setPlan:(value:Season)=>setDrafts(prev=>({...prev,[current]:value})),
    switchFarm:(id:string)=>commit({...workspace,current:id}),
    save:()=>commit(savePlan(workspace,plan),current)
  }
}
