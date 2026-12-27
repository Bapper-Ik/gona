import { restoreWorkspace, type Workspace } from './farms.ts'
import { validationError } from './season.ts'

export const backupLimit = 10*1024*1024

function ordered(value:unknown):unknown {
  if (Array.isArray(value)) return value.map(ordered)
  if (!value || typeof value!=='object') return value
  return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,ordered(v)]))
}

export function readBackup(text:string):Workspace {
  const data = JSON.parse(text)
  if (data.format!=='gona-backup-v1' || !data.workspace?.personal?.cycles) throw Error('Unknown format')
  const workspace = restoreWorkspace(JSON.stringify(data.workspace),null)
  // Migration repairs incomplete legacy plans. Imports must instead be lossless.
  if (JSON.stringify(ordered(workspace))!==JSON.stringify(ordered(data.workspace))) throw Error('Incomplete records')
  const ids = new Set<string>()
  for (const farm of workspace.farms) {
    if (ids.has(farm.id) || !farm.name.trim() || farm.name.length>60 ||
        typeof farm.locality!=='string' || farm.locality.length>80) throw Error('Invalid farm')
    ids.add(farm.id)
  }
  for (const book of [workspace.personal,...workspace.farms.map(f=>f.book)]) {
    for (const {plan} of book.cycles) {
      if (validationError(plan)) throw Error('Invalid plan')
    }
  }
  return workspace
}

export function makeBackup(workspace:Workspace) {
  const text = JSON.stringify({format:'gona-backup-v1',workspace})
  if (new Blob([text]).size>backupLimit) throw Error('Backup too large')
  readBackup(text)
  return text
}
