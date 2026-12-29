// The security code is appended only by the authenticated Spring proxy.
let pending
export function loadMap(key){
  if(window.AMap?.Map)return Promise.resolve(window.AMap)
  if(!pending)pending=new Promise((resolve,reject)=>{
    window._AMapSecurityConfig={serviceHost:location.origin+'/api/_AMapService'}
    const script=document.createElement('script')
    const fail=()=>{
      clearTimeout(timer)
      script.remove()
      pending=null
      reject(new Error('地图加载失败'))
    }
    const timer=setTimeout(fail,12000)
    script.src='https://webapi.amap.com/maps?v=2.0&plugin=AMap.PlaceSearch&key='+encodeURIComponent(key)
    script.onload=()=>{
      if(!window.AMap?.Map)return fail()
      clearTimeout(timer)
      resolve(window.AMap)
    }
    script.onerror=fail
    document.head.appendChild(script)
  })
  return pending
}
export const demoCity=name=>['甲市','乙市','丙市'].includes(name)
export function point(row){
  if(demoCity(row.cityName))return null
  if(row.longitude==null||row.latitude==null||row.longitude===''||row.latitude==='')return null
  const x=Number(row.longitude),y=Number(row.latitude)
  return Math.abs(x)<=180&&Math.abs(y)<=90?[x,y]:null
}
export function navigation(row){
  const pos=point(row)
  return pos?'https://uri.amap.com/navigation?to='+pos.join(',')+','+encodeURIComponent(row.name)+'&mode=car&coordinate=gaode&callnative=1':''
}
