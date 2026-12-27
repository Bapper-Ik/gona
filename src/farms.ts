import { initial, restoreSeason, type Season } from './season.ts'
import { places, type Place } from './model.ts'
import { validatePayments, type Payment } from './expenses.ts'

export type Cycle = { id:string; label:string; plan:Season; payments?:Payment[] }
export type SeasonBook = { active:string; cycles:Cycle[] }
export type Farm = {
  id:string
  name:string
  location:Place
  locality:string
  book:SeasonBook
}
export type Workspace = { farms:Farm[]; current:string; personal:SeasonBook }
export const workspaceKey = 'gona:farms:v2'
export const previousWorkspaceKey = 'gona:farms:v1'
export const legacyWorkspaceKey = 'atn:farms:v1'
export const newBook = (plan:Season,label=''):SeasonBook => ({
  active:'original',cycles:[{id:'original',label,plan}]
})
export const emptyWorkspace:Workspace = {farms:[],current:'',personal:newBook(initial)}
export const currentCycle = (book:SeasonBook) => book.cycles.find(c=>c.id===book.active)!
export const draftKey = (owner:string,cycle:string) => JSON.stringify([owner,cycle])
export const validLabel = (label:string) => typeof label==='string' && /^(Wet|Dry) (19|20|21)\d{2}$/.test(label)

function restoreBook(book:SeasonBook):SeasonBook {
  if (!book?.cycles) throw new Error('Missing seasons')
  const ids = new Set<string>()
  const labels = new Set<string>()
  const cycles = book.cycles.map(({id,label,plan,payments})=>{
    if (!id || typeof id!=='string' || ids.has(id) || labels.has(label) ||
        (label!=='' && !validLabel(label)) || !plan?.values) throw new Error('Unreadable season')
    ids.add(id)
    labels.add(label)
    if (payments!==undefined) validatePayments(payments)
    return {id,label,plan:restoreSeason(JSON.stringify(plan)),...(payments===undefined?{}:{payments})}
  })
  if (!ids.has(book.active)) throw new Error('Missing active season')
  return {active:book.active,cycles}
}

export function restoreWorkspace(raw:string|null,legacy:string|null):Workspace {
  if (!raw) return {...emptyWorkspace,personal:newBook(restoreSeason(legacy))}
  const saved = JSON.parse(raw)
  const old = !!saved.personal?.values
  const farms:Farm[] = saved.farms.map((farm:Farm & {plan?:Season})=>{
    if (!farm.id || typeof farm.id!=='string' || typeof farm.name!=='string' || !places.includes(farm.location)) {
      throw new Error('Unreadable farm profile')
    }
    const {id,name,location,locality} = farm
    return {id,name,location,locality,book:old?newBook(restoreSeason(JSON.stringify(farm.plan))):restoreBook(farm.book)}
  })
  return {farms,current:farms.some(f=>f.id===saved.current)?saved.current:'',
    personal:old?newBook(restoreSeason(JSON.stringify(saved.personal))):restoreBook(saved.personal)}
}

export function updateCycle(book:SeasonBook,changes:Partial<Omit<Cycle,'id'>>):SeasonBook {
  return {...book,cycles:book.cycles.map(c=>c.id===book.active?{...c,...changes}:c)}
}

export function saveBook(workspace:Workspace,book:SeasonBook):Workspace {
  if (!workspace.current) return {...workspace,personal:book}
  return {...workspace,farms:workspace.farms.map(f=>f.id===workspace.current?{...f,book}:f)}
}

export function savePlan(workspace:Workspace,plan:Season):Workspace {
  const book = workspace.farms.find(f=>f.id===workspace.current)?.book ?? workspace.personal
  return saveBook(workspace,updateCycle(book,{plan}))
}
