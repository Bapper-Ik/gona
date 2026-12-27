import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, PageSizes, rgb, type PDFPage, type PDFFont } from 'pdf-lib'

const [width,height] = PageSizes.A4
const left = 38
const span = width-2*left
const bottom = height-58
const forest = rgb(.07,.24,.2)
const green = rgb(.09,.38,.27)
const lime = rgb(.84,.93,.56)
const muted = rgb(.29,.39,.35)
const pale = rgb(.91,.95,.9)
const mist = rgb(.966,.977,.963)
const white = rgb(1,1,1)
const rust = rgb(.68,.25,.13)

async function asset(path:string) {
  const response = await fetch(path)
  if (!response.ok) throw Error('Report asset unavailable')
  return response.arrayBuffer()
}

type Row = {cells:string[];strong?:boolean;warning?:number[]}

export async function documentLayout(title:string,date:string,footer:string,language:string) {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  doc.setTitle(title)
  doc.setAuthor('Gona')
  doc.setLanguage(language)
  const [regular,bold,logo] = await Promise.all([
    // The bundled fonts are already subset. Subsetting again in fontkit can drop glyphs.
    asset('/report-Regular.ttf').then(bytes=>doc.embedFont(bytes)),
    asset('/report-Bold.ttf').then(bytes=>doc.embedFont(bytes)),
    asset('/gona-192.png').then(bytes=>doc.embedPng(bytes))
  ])
  let page:PDFPage
  let y = 0
  let section = ''
  function box(x:number,top:number,w:number,h:number,color=mist) {
    page.drawRectangle({x,y:height-top-h,width:w,height:h,color})
  }
  function text(value:string,x:number,top:number,size=10,font=regular,color=forest,right=false) {
    page.drawText(value,{x:right?x-font.widthOfTextAtSize(value,size):x,y:height-top-size,font,size,color})
  }
  function wrap(value:string,limit:number,font:PDFFont,size:number) {
    const lines:string[] = []
    let line = ''
    for (const word of value.trim().split(/\s+/)) {
      const next = line?`${line} ${word}`:word
      if (font.widthOfTextAtSize(next,size)<=limit) {line=next;continue}
      if (line) lines.push(line)
      line=''
      for (const char of word) {
        if (font.widthOfTextAtSize(line+char,size)>limit) {lines.push(line);line=''}
        line+=char
      }
    }
    return [...lines,line]
  }
  function start(label:string) {
    section=label
    page=doc.addPage(PageSizes.A4)
    box(0,0,width,65,forest)
    box(0,65,width,3,lime)
    page.drawImage(logo,{x:left,y:height-49,width:33,height:33})
    text('Gona',left+39,16,21,bold,white)
    text(label,width-left,15,11,bold,lime,true)
    text(date,width-left,34,9,regular,white,true)
    y=85
  }
  function room(h:number) {
    if (y+h>bottom) start(section)
  }
  function heading(label:string) {
    room(90)
    text(label,left,y+7,13,bold)
    y+=31
  }
  function paragraph(value:string,style:'body'|'title'|'highlight'='body') {
    const size = style==='title'?18:style==='highlight'?11:9.5
    const font = style==='body'?regular:bold
    const lines = wrap(value,span-2,font,size)
    const lineHeight = size+4
    room(lines.length*lineHeight+6)
    for (const line of lines) {
      text(line,left,y,size,font,style==='body'?muted:green)
      y+=lineHeight
    }
    y+=6
  }
  function metrics(values:[string,string,boolean?][]) {
    room(69)
    const w=(span-16)/3
    values.forEach(([label,value,warning],i)=>{
      const x=left+i*(w+8)
      box(x,y+4,w,57,i===0?forest:pale)
      text(label,x+10,y+13,8.5,bold,i===0?lime:muted)
      const size = Math.min(15,(w-20)/bold.widthOfTextAtSize(value,1))
      text(value,x+10,y+29,size,bold,i===0?white:warning?rust:forest)
    })
    y+=69
  }
  // Column widths are proportions. Keep currency on one line and wrap long notes.
  function table(headers:string[],widths:number[],rows:Row[],leftColumns=[0]) {
    const total = widths.reduce((a,b)=>a+b,0)
    const columns=widths.map(w=>span*w/total)
    function line(row:Row,background=white,header=false) {
      const font = header||row.strong?bold:regular
      const cells = row.cells.map((value,i)=>{
        const available=columns[i]-12
        const size = header?8.2:leftColumns.includes(i)?9:Math.min(9,available/font.widthOfTextAtSize(value,1))
        return {size,lines:wrap(value,available+.01,font,size)}
      })
      const h = 10+12*Math.max(...cells.map(c=>c.lines.length))
      if (!header && y+h>bottom) {start(section);line({cells:headers},forest,true)}
      box(left,y,span,h,background)
      let x=left
      cells.forEach(({lines,size},i)=>{
        const alignRight=!leftColumns.includes(i)
        const color=header?white:row.warning?.includes(i)?rust:forest
        lines.forEach((value,j)=>text(value,alignRight?x+columns[i]-6:x+6,y+5+j*12,size,font,color,alignRight))
        x+=columns[i]
      })
      y+=h
    }
    room(70)
    line({cells:headers},forest,true)
    rows.forEach((row,index)=>line(row,row.strong?pale:index%2?white:mist))
    y+=8
  }
  async function finish() {
    const pages=doc.getPages()
    pages.forEach((p,i)=>{
      page=p
      box(left,height-43,span,1,pale)
      text(footer,left,height-33,8,regular,muted)
      text(`${i+1} / ${pages.length}`,width-left,height-34,9,bold,green,true)
    })
    return doc.save()
  }
  return {start,paragraph,heading,metrics,table,finish}
}
