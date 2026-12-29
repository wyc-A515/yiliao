import {resource} from './resource'
import {api} from '../api'
const requests=resource('/sites')
export function inventory(siteId){
  const path='/sites/'+siteId+'/drugs'
  return {
    list:()=>api.get(path),
    add:(drugId,quantity)=>api.post(path+'/'+drugId,{quantity}),
    change:(drugId,quantity,previous)=>api.put(path+'/'+drugId,{quantity,previous}),
    remove:row=>api.delete(path+'/'+row.id,{params:{previous:row.quantity}})
  }
}

export async function drugOptions(){
  const all=[]
  for(let page=1;;page++){
    const res=await api.get('/drugs',{params:{page,size:50}})
    all.push(...res.items)
    if(all.length>=res.total||!res.items.length)return all
  }
}
export default requests
