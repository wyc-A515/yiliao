import {resource} from './resource'
import {api} from '../api'
const requests=resource('/doctors')
requests.reset=(id,data)=>api.post('/doctors/'+id+'/password',data,{formRequest:true})
export default requests
