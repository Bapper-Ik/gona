import type { MetadataRoute } from 'next'

export default function manifest():MetadataRoute.Manifest {
  return {
    name:'Gona Season Planner', short_name:'Gona', start_url:'/', scope:'/',
    display:'standalone', background_color:'#f5f6ee', theme_color:'#143e33',
    icons:[192,512].map(size=>({src:`/gona-${size}.png`,sizes:`${size}x${size}`,type:'image/png'}))
  }
}
