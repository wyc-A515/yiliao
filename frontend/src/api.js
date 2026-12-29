import axios from 'axios'
import {Message,MessageBox} from 'element-ui'
import {store} from './store'
export const api=axios.create({baseURL:'/api',timeout:20000})
api.interceptors.request.use(c=>{
  c.epoch=store.state.app.epoch
  if(store.state.app.user)c.headers['X-CSRF-TOKEN']=store.state.app.user.csrf
  return c
})
api.interceptors.response.use(r=>{
  if(r.config.epoch!==store.state.app.epoch)throw Error('会话已切换')
  return r.data
},e=>{
  if(e.config?.epoch!==store.state.app.epoch)throw e
  const d=e.response?.data||{}
  if(e.response?.status===401&&e.config.url!='/auth/login'){
    store.commit('session',null)
    location.hash='/login'
  }else if(d.references){
    const labels={hospitals:'医院',departments:'科室',doctors:'医师',sites:'销售地点',policies:'公司政策',drugs:'药品',siteDrugs:'网点药品','site_drug.drug_id':'关联销售地点'}
    MessageBox.alert(Object.entries(d.references).map(([k,v])=>(labels[k]||'其他关联记录')+'　'+v+' 条').join('　 /　 '),d.message)
  }else if(e.config?.formRequest && (d.field || [413,415].includes(e.response?.status))){
    // 表单在相应控件旁显示错误。
  }else Message.error(d.message||'请求失败，请检查服务状态')
  throw e
})
