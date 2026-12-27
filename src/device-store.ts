import { legacyWorkspaceKey, previousWorkspaceKey, restoreWorkspace, workspaceKey } from './farms'
import { legacyStorageKey, storageKey } from './season'

const store = 'workspaces'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const request = indexedDB.open('gona',1)
    request.onupgradeneeded = ()=>request.result.createObjectStore(store)
    request.onerror = ()=>reject(request.error)
    request.onsuccess = ()=>resolve(request.result)
  })
}

export async function currentSnapshot() {
  const db = await openDatabase()
  try {
    return await new Promise<string|undefined>((resolve,reject)=>{
      const tx = db.transaction(store,'readonly')
      const read = tx.objectStore(store).get(workspaceKey)
      tx.oncomplete = ()=>resolve(read.result)
      tx.onabort = ()=>reject(tx.error)
    })
  } finally {
    db.close()
  }
}

// Read and compare inside a single transaction so two tabs cannot overwrite each other.
export async function deviceWorkspace(change?:{expected:string; next:string}) {
  const db = await openDatabase()
  try {
    return await new Promise<string>((resolve,reject)=>{
      const tx = db.transaction(store,'readwrite')
      const records = tx.objectStore(store)
      const request = records.get(workspaceKey)
      let raw:string
      tx.oncomplete = ()=>resolve(raw)
      tx.onabort = ()=>reject(tx.error)
      request.onsuccess = ()=>{
        raw = request.result
        if (change) {
          if (raw!==change.expected) return
          raw = change.next
        } else if (raw===undefined) {
          const saved = localStorage.getItem(workspaceKey) ?? localStorage.getItem(previousWorkspaceKey) ?? localStorage.getItem(legacyWorkspaceKey)
          const legacy = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey)
          raw = JSON.stringify(restoreWorkspace(saved,legacy))
        } else return
        records.put(raw,workspaceKey)
      }
    })
  } finally {
    db.close()
  }
}
