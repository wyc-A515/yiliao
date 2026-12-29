import {api} from '../api'
export function resource(path){
  return {
    list:params=>api.get(path,{params}),
    detail:id=>api.get(path+'/'+id),
    remove:id=>api.delete(path+'/'+id),
    save:(id,data)=>api({formRequest:true,url:id?path+'/'+id:path,method:id?'put':'post',data})
  }
}
