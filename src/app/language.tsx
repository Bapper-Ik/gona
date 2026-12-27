'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { cropNames } from '../model'

const Language = createContext({hausa:false,toggle:()=>{}})
const key = 'gona:language'

export function LanguageProvider({children}:{children:ReactNode}) {
  const [hausa,setHausa] = useState(false)
  useEffect(()=>{
    try { setHausa(localStorage.getItem(key)==='ha') } catch { /* session only */ }
  },[])
  useEffect(()=>{document.documentElement.lang = hausa?'ha':'en'},[hausa])
  function toggle() {
    setHausa(!hausa)
    try {localStorage.setItem(key,hausa?'en':'ha')} catch { /* session only */ }
  }
  return <Language.Provider value={{hausa,toggle}}>{children}</Language.Provider>
}

export const haCrops:typeof cropNames = {
  maize:'Farar masara',cowpea:'Farin wake',rice:'Shinkafa mai ɓawo',soya:'Waken soya'
}

const terms:Record<string,string> = {
  Expenses:'Kuɗin da aka biya',
  Reports:'Rahotanni',
  Overview:'Taƙaitawa','My farms':'Gonakina','Season planner':'Tsara noma',Recommendations:'Shawarwari',
  'Crop map':'Taswirar amfanin gona','Market intelligence':'Bayanan kasuwa','Season assistant':'Mai taimakon noma',
  'Covers costs under stress':'Ya rufe kuɗi bayan canji','Affordable, but loses money':'Kuɗi sun isa amma da asara','Needs more cash':'Ana buƙatar ƙarin kuɗi',
  'Land (ha)':'Faɗin gona (ha)','Available cash (₦)':'Kuɗin da ake da su (₦)',
  'Protected reserve (₦)':'Kuɗin da aka ware (₦)','Cash costs (₦)':'Kuɗin noma (₦)',
  'Saleable kg':'Abin sayarwa (kg)','Offer per bag (₦)':'Farashin buhu (₦)',
  'Bag weight (kg)':'Nauyin buhu (kg)','Selling fees (₦/kg)':'Kuɗin sayarwa (₦/kg)',
  'Net selling price':'Farashi bayan cire kuɗin sayarwa','Saleable harvest':'Girbin da za a sayar','Cash costs':'Kuɗin noma',
  'Net selling price (%)':'Farashin sayarwa (%)','Saleable harvest (%)':'Girbin sayarwa (%)','Cash costs (%)':'Kuɗin noma (%)',
  'Base margin':'Ragowar farko','Scenario margin':'Ragowa bayan canji',
  'Land preparation':'Gyaran ƙasa',Seeds:'Iri',Fertilizer:'Taki','Crop protection':'Kariyar amfanin gona',
  Labour:'Aikin ƙwadago',Irrigation:'Ban ruwa',Harvesting:'Girbi',Transport:'Sufuri','Land rent':'Hayar gona','Other costs':'Sauran kuɗaɗe',
  'White maize':haCrops.maize,'White cowpea':haCrops.cowpea,'Paddy rice':haCrops.rice,'Soya beans':haCrops.soya,
  Maize:'Masara',Cowpea:'Wake',Rice:'Shinkafa',Soya:'Waken soya',
  'That farm name is already in use.':'An riga an yi amfani da sunan gonar.',
  'Reselect this crop and fill in the missing input.':'Sake zaɓar wannan shuka sannan ka cika gurbin da aka bari.',
  'Plan saved in this browser.':'An ajiye tsarin a wannan burauzar.',
  'Saved farms could not be loaded. Storage is disabled to protect existing data.':'An kasa buɗe gonakin da aka ajiye. An dakatar da ajiya don kare bayanai.',
  'Saved records could not be verified. Reopen Gona before exporting.':'An kasa tabbatar da bayanan da aka ajiye. Sake buɗe Gona kafin saukewa.',
  'This workspace changed in another tab. Keep a copy of your edits and reload before saving.':'An yi canji a wani shafi. Kwafi gyaranka sannan ka sake buɗe shafin kafin ajiya.',
  'Could not save to this browser. Check available space and storage permissions.':'An kasa ajiya. Duba sararin ajiya da izinin burauzar.',
}

export function useLanguage() {
  const {hausa,toggle} = useContext(Language)
  const t = (english:string,ha:string)=>hausa?ha:english
  const term = (text:string)=>hausa ? terms[text] ?? text.replace('June to October','Yuni zuwa Oktoba').replace('2023 to 2024','2023 zuwa 2024') : text
  function feedback(text:string) {
    if (!hausa || !text) return text
    const [first,second] = text.split(' · ')
    const [field,detail] = (second || first).split(': ')
    if (!detail) return second?`${term(first)} · ${term(second)}`:term(text)
    const translated = detail.replace(/^enter a value from (.+) to (.+)\.$/,'shigar da adadi daga $1 zuwa $2.')
      .replace(/^use increments of (.+)\.$/,'ƙara ko rage adadin da $1.')
      .replace('Fees exceed the offer. Check the bag weight and price.','Kuɗin sayarwa sun fi farashin buhu. Duba nauyi da farashi.')
    return `${second?term(first)+' · ':''}${term(field)}: ${translated}`
  }
  const seasonName = (label:string)=>hausa?label.replace(/^Wet /,'Damina ').replace(/^Dry /,'Rani '):label
  return {hausa,toggle,t,term,feedback,seasonName,crops:hausa?haCrops:cropNames}
}
