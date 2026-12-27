import { useLanguage } from '../language'
import { useEffect, useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { backupLimit, makeBackup, readBackup } from '../../backup'
import { useSeason } from '../Shell'

const dateKey = 'gona:last-export'

export function Backup() {
  const { t } = useLanguage()
  const {workspace,drafts,blocked,saving,restoreBackup,canExport} = useSeason()
  const input = useRef<HTMLInputElement>(null)
  const [date,setDate] = useState('')
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)
  const dirty = Object.keys(drafts).length>0
  const disabled = blocked || saving || busy || dirty
  useEffect(()=>{
    try {setDate(localStorage.getItem(dateKey) || '')} catch { /* optional metadata */ }
  },[])
  function remember(value:string) {
    setDate(value)
    try {localStorage.setItem(dateKey,value)} catch { /* download still works */ }
  }
  async function download() {
    setBusy(true)
    setMessage('')
    try {
      if (!await canExport()) {
        setMessage(t('Export stopped. Check the storage message above.','An dakatar da saukewa. Duba saƙon ajiya a sama.'))
        return
      }
      const file = new Blob([makeBackup(workspace)],{type:'application/json'})
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      const now = new Date()
      link.download = `gona-${now.toISOString().slice(0,10)}.json`
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),60000)
      remember(now.toISOString())
      setMessage(t("Download requested. Check your downloads before replacing records.","An nemi sauke kwafi. Duba fayilolin da ka sauke kafin sauya bayanai."))
    } catch {
      setMessage(t("Cannot create a restorable backup. Check your saved budgets and the 10 MB size limit.","An kasa ƙirƙirar kwafi. Duba kasafin da aka ajiye da iyakar 10 MB."))
    } finally {setBusy(false)}
  }
  async function restore(file:File) {
    setBusy(true)
    setMessage('')
    try {
      if (file.size>backupLimit) throw Error()
      const next = readBackup(await file.text())
      const count = next.personal.cycles.length + next.farms.reduce((n,f)=>n+f.book.cycles.length,0)
      if (!confirm(t(`Replace all saved farms and personal plans on this device with ${next.farms.length} named farm(s) and ${count} plan(s)? Download a backup first to keep the current records.`,`A maye gurbin duk bayanan yanzu da gonaki ${next.farms.length} da tsare-tsare ${count}? Sauke kwafi tukuna don kiyaye bayanan yanzu.`))) return
      if (await restoreBackup(next)) {
        remember('')
        setMessage(t("Backup restored on this device.","An dawo da kwafi a wannan na’ura."))
      } else setMessage(t("Restore failed. Check the storage message above.","An kasa dawo da kwafi. Duba saƙon ajiya a sama."))
    } catch {
      setMessage(t("Invalid Gona backup or file over 10 MB. No records changed.","Kwafin Gona bai dace ba ko ya wuce 10 MB. Ba a sauya bayanai ba."))
    } finally { setBusy(false) }
  }
  return <Card className="panel mt-5 gap-3">
    <h2>{t("Backup and restore","Ajiye kwafi da dawo da bayanai")}</h2>
    <p>{t("Keep a copy of all farms and seasons or move them to another device. The JSON file contains private financial details and is not encrypted. Store it securely.","Ajiye kwafin duk gonaki da kakanni ko canja su zuwa wata na’ura. Fayil ɗin JSON yana ɗauke da bayanan kuɗi na sirri kuma ba a ɓoye su ba. Ajiye shi a wuri mai tsaro.")}</p>
    {date && <p>{t("Last export requested:","Lokacin sauke kwafi na ƙarshe:")} {new Date(date).toLocaleString()}</p>}
    {dirty && <p>{t("Save or discard outstanding edits in the planner before using backups.","Ajiye ko soke gyare-gyaren tsarin noma kafin amfani da kwafi.")}</p>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={disabled} onClick={download}><Download/>{t("Download backup","Sauke kwafi")}</Button>
      <Button disabled={disabled} variant="outline" onClick={()=>input.current?.click()}><Upload/>{t("Restore backup","Dawo da kwafi")}</Button>
      <input hidden ref={input} type="file" accept=".json,application/json" aria-label={t("Gona backup file","Fayil ɗin kwafin Gona")} onChange={e=>{
        const file = e.target.files?.[0]
        e.target.value=''
        if (file && !disabled) void restore(file)
      }}/>
    </div>
    <p role="status">{message}</p>
  </Card>
}
