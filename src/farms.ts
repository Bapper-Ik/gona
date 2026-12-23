import { initial, restoreSeason, type Season } from './season.ts'
import { places, type Place } from './model.ts'

export type Farm = {
  id:string
  name:string
  location:Place
  locality:string
  plan:Season
}
export type Workspace = { farms:Farm[]; current:string; personal:Season }
export const workspaceKey = 'gona:farms:v1'
export const legacyWorkspaceKey = 'atn:farms:v1'
export const emptyWorkspace:Workspace = {farms:[],current:'',personal:initial}

export function restoreWorkspace(raw:string|null,legacy:string|null):Workspace {
  if (!raw) return {...emptyWorkspace,personal:restoreSeason(legacy)}
  const saved = JSON.parse(raw)
  const farms:Farm[] = saved.farms.map((farm:Farm)=>{
    if (!farm.id || typeof farm.name!=='string' || !places.includes(farm.location)) {
      throw new Error('Unreadable farm profile')
    }
    return {...farm,plan:restoreSeason(JSON.stringify(farm.plan))}
  })
  return {farms,current:farms.some(f=>f.id===saved.current)?saved.current:'',
    personal:restoreSeason(JSON.stringify(saved.personal))}
}

export function savePlan(workspace:Workspace,plan:Season):Workspace {
  if (!workspace.current) return {...workspace,personal:plan}
  return {...workspace,farms:workspace.farms.map(f=>f.id===workspace.current?{...f,plan}:f)}
}
