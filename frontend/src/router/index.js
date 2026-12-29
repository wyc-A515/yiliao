import Vue from 'vue'
import Router from 'vue-router'
import {store} from '../store'
import {catalog} from '../catalog'
import Home from '../views/home/index.vue'
Vue.use(Router)
const pages={
  HospitalList:()=>import('../views/hospital/HospitalList.vue'),
  DoctorList:()=>import('../views/doctor/DoctorList.vue'),
  CompanyList:()=>import('../views/company/CompanyList.vue'),
  PolicyList:()=>import('../views/policy/PolicyList.vue'),
  CityList:()=>import('../views/city/CityList.vue'),
  InsuranceList:()=>import('../views/insurance/InsuranceList.vue'),
  DrugList:()=>import('../views/drug/DrugList.vue'),
  MaterialList:()=>import('../views/material/MaterialList.vue'),
  SiteList:()=>import('../views/site/SiteList.vue')
}
const StatusPage={
  props:['code','title','description'],
  template:`<section class="status-page">
    <strong>{{code}}</strong><h2>{{title}}</h2><p>{{description}}</p>
    <el-button type="primary" @click="$router.replace('/home')">返回工作台</el-button>
  </section>`
}
const routes=[
  {path:'/map',component:()=>import('../views/SiteMap.vue')},
  {path:'/departments',redirect:'/hospitals'},
  {path:'/403',component:StatusPage,props:{code:403,title:'无权限访问',description:'当前账号没有此页面的访问权限，请从左侧菜单选择可用功能。'}},
  {path:'/404',component:StatusPage,props:{code:404,title:'页面不存在',description:'请检查访问地址，或从左侧菜单重新进入。'}},
  {path:'/home',component:Home},{path:'/login',component:{template:'<div/>'}}]
export const router=new Router({routes})
router.beforeEach((to,from,next)=>{
  const u=store.getters.user
  if(!u)return next()
  if((to.path==='/map'&&store.getters.features.mapKey)||['/home','/403','/404'].includes(to.path)||u.data.permissions.some(m=>m.path===to.path))return next()
  if(['/', '/login'].includes(to.path))return next('/home')
  next({path:Object.hasOwn(catalog,to.path)?'/403':'/404',replace:true})
})

export function resetRoutes(){
  router.matcher=new Router({routes}).matcher
}
export function register(allowed){
  if(!allowed.length||allowed.some(m=>catalog[m.path]?.component!==m.component||!Object.hasOwn(pages,m.component)))
    throw Error('菜单配置错误')
  resetRoutes()
  allowed.forEach(m=>router.addRoute({name:m.name,path:m.path,component:pages[m.component]}))
}
export function restoreRoute(target,allowed){
  const path=router.resolve(target||'/home').route.path
  const known=(path==='/map'&&store.getters.features.mapKey)||path==='/departments'||allowed.some(m=>m.path===path)||['/403','/404'].includes(path)
  const dest=known?target:['/','/login','/home'].includes(path)?'/home':Object.hasOwn(catalog,path)?'/403':'/404'
  return router.replace(dest).catch(e=>{if(e.name!=='NavigationDuplicated')throw e})
}
