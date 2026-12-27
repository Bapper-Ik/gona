import { useLanguage } from './language'
import { useEffect, useState } from 'react'
import { WifiOff, Download } from 'lucide-react'

type InstallEvent = Event & {prompt:()=>Promise<void>}

export function OfflineStatus() {
  const { t } = useLanguage()
  const [online,setOnline] = useState(true)
  const messages = {
    idle:'',
    preparing:t("Preparing offline access…","Ana shirin amfani ba tare da intanet ba…"),
    failed:t("Offline setup failed. Reload online to retry.","An kasa kammala shiri. Haɗa intanet sannan ka sake loda shafin."),
    waiting:t("Update ready · Save and close all Gona tabs to apply","Sabuntawa ya shirya · Ajiye sannan ka rufe duk shafukan Gona"),
    ready:t("Ready offline","A shirye ba tare da intanet ba")
  }
  const [status,setStatus] = useState<keyof typeof messages>('idle')
  const [install,setInstall] = useState<InstallEvent>()
  useEffect(()=>{
    const update = ()=>setOnline(navigator.onLine)
    const offer = (event:Event)=>{event.preventDefault();setInstall(event as InstallEvent)}
    const installed = ()=>setInstall(undefined)
    update()
    window.addEventListener('online',update)
    window.addEventListener('offline',update)
    window.addEventListener('beforeinstallprompt',offer)
    window.addEventListener('appinstalled',installed)
    if (process.env.NODE_ENV==='production' && 'serviceWorker' in navigator) {
      setStatus('preparing')
      const failed = ()=>setStatus('failed')
      navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_OFFLINE_VERSION}`,{updateViaCache:'none'}).then(reg=>{
        function check() {
          if (reg.waiting) setStatus('waiting')
          else if (reg.active?.state==='activated') setStatus('ready')
          else if (!reg.installing) failed()
        }
        const watch = ()=>reg.installing?.addEventListener('statechange',check)
        reg.addEventListener('updatefound',watch)
        watch()
        check()
        navigator.serviceWorker.ready.then(check)
        if (navigator.onLine && reg.active && !reg.waiting && !reg.installing) {
          void reg.update().catch(()=>{/* Keep the last working release. */})
        }
      }).catch(failed)
    }
    return ()=>{
      window.removeEventListener('online',update)
      window.removeEventListener('offline',update)
      window.removeEventListener('beforeinstallprompt',offer)
      window.removeEventListener('appinstalled',installed)
    }
  },[])
  return <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
    <span role="status" className="flex items-center gap-1 text-xs text-muted-foreground">
      {online?messages[status]:<><WifiOff className="size-4"/>{t("Offline · Local guide","Babu intanet · Jagorar na’ura")}</>}
    </span>
    {install && <button className="flex items-center gap-1 text-xs font-bold text-primary" onClick={()=>{
      void install.prompt()
      setInstall(undefined)
    }}><Download className="size-4"/>{t("Install Gona","Saka Gona")}</button>}
  </div>
}
