// 仅在独立内存库运行，脚本结束时关闭该测试进程。
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import {once} from 'node:events'
const server=spawn('java',['-jar','target/yiliao-1.0.jar','--server.port=0','--spring.profiles.active=demo','--app.images=./target/test-images'],{cwd:new URL('../../backend/',import.meta.url),stdio:['ignore','pipe','inherit']})
let base=''
server.stdout.on('data',b=>{
  const port=b.toString().match(/Tomcat started on port\(s\): (\d+)/)
  if(port)base='http://127.0.0.1:'+port[1]+'/api'
  if(!base||b.toString().includes('Exception'))process.stdout.write(b)
})
let checked=0
function session(){
  let cookie='',token=''
  async function call(path,method='GET',body,status=200){
    const headers={cookie,'X-CSRF-TOKEN':token}
    if(body&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
    const r=await fetch(base+'/'+path,{method,headers,body})
    cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie
    const data=r.headers.get('content-type')?.startsWith('image/')?Buffer.from(await r.arrayBuffer()):await r.text()
    assert.equal(r.status,status,method+' '+path+' '+r.status+' '+String(data).slice(0,300))
    checked++
    if(Buffer.isBuffer(data))return data
    const json=data?JSON.parse(data):null
    if(path==='permissions'&&json?.csrf)token=json.csrf
    return json
  }
  return call
}
async function login(username,password,n){
  const s=session()
  const user=await s('auth/login','POST',{username,password})
  assert.equal(user.menus.length,n)
  assert.ok(user.menus.some(m=>m.meta.title.startsWith('药品信息')))
  assert.ok((await s('permissions')).csrf)
  return s
}
try{
  for(let i=0;i<150&&!base&&server.exitCode===null;i++)await sleep(200)
  assert.ok(base)
  await sleep(1500)
  await session()('cities','GET',null,401)
  const a=await login('admin','Admin123!',9), d=await login('doctor','Doctor123!',7)
  const policies=await d('insurance-policies')
  assert.deepEqual(policies.items.map(r=>r.publishedOn),['2025-12-07','2021-05-10','2020-07-31'])
  assert.equal(policies.items[0].effectiveOn,'2026-01-01')
  assert.equal(policies.items[1].effectiveOn,null)
  assert.equal((await d('drugs/1')).insuranceUrl,policies.items[2].sourceUrl)
  const example={name:'测试通知',type:'通知',content:'测试内容'}
  for(const sourceUrl of ['javascript:void(0)','https://www.nhsa.gov.cn.example.org/art/2020/7/31/art_37_3387.html','https://www.nhsa.gov.cn/']){
    assert.equal((await a('insurance-policies','POST',{...example,sourceUrl},400)).field,'sourceUrl')
  }
  await a('insurance-policies','POST',{...example,publishedOn:'2026-02-30'},400)
  await d('insurance-policies','POST',example,403)
  const extra=await a('insurance-policies','POST',example,201)
  const policyPath='insurance-policies/'+extra.id
  const edited=await a(policyPath,'PUT',{...example,publisher:'发布单位',sourceUrl:policies.items[0].sourceUrl,publishedOn:'2025-12-07'})
  assert.equal(edited.sourceUrl,policies.items[0].sourceUrl)
  assert.equal((await d(policyPath)).publisher,'发布单位')
  assert.equal((await a(policyPath,'PUT',{...example,sourceUrl:''})).sourceUrl,null)
  await a(policyPath,'DELETE',null,204)
  await d('doctors','GET',null,403)
  await d('materials','POST',{},403)
  await d('dashboard','GET',null,403)
  const demoDrugs=await d('drugs?size=50')
  assert.deepEqual(demoDrugs.items.map(x=>x.name),Array.from({length:25},(_,i)=>'药品'+(i+1)))
  const demoSites=await d('sites')
  for(const request of [a,d]){
    const companies=await request('companies?includeDrugCount=true')
    assert.deepEqual(companies.items.map(c=>c.drugCount),[12,13])
    for(const company of companies.items){
      const result=await request('drugs?companyId='+company.id+'&page=2')
      assert.equal(result.total,company.drugCount)
      assert.ok(result.items.length>0&&result.items.every(x=>x.companyId===company.id))
    }
    const overview=await request('cities?includeResources=true')
    for(const c of overview.items){
      assert.equal(c.hospitalCount,(await a('hospitals?cityId='+c.id)).total)
      assert.equal(c.doctorCount,(await a('doctors?cityId='+c.id)).total)
      assert.equal(c.pharmacyCount,(await request('sites?pharmaciesOnly=true&cityId='+c.id)).total)
    }
  }
  assert.deepEqual((await a('cities?includeSiteCount=true')).items.map(c=>c.siteCount),[3,3,3])
  assert.deepEqual((await d('cities?includeSiteCount=true')).items.map(c=>c.siteCount),[3,3,3])
  for(const request of [a,d]){
    const path='cities?includeSiteCount=true&drugId=1'
    const cities=await request(path)
    assert.equal(cities.drugName,'药品1')
    assert.equal(cities.total,2)
    assert.deepEqual(cities.items.map(c=>[c.name,c.siteCount]),[['甲市',1],['丙市',2]])
    assert.equal((await request(path+'&name=乙市')).total,0)
    for(const city of cities.items){
      assert.equal((await request('sites?drugId=1&cityId='+city.id)).total,city.siteCount)
    }
  }
  assert.equal((await d('cities?includeSiteCount=true&drugId=6&name=甲市')).items[0].siteCount,2)
  assert.ok((await d('cities')).items.every(c=>!Object.hasOwn(c,'siteCount')))
  assert.equal(demoSites.total,9)
  for(const cityId of [1,2,3]){
    const citySites=demoSites.items.filter(s=>s.cityId===cityId)
    assert.deepEqual(citySites.map(s=>s.name),['惠民药店','康宁药店','仁和药店'])
    assert.ok(citySites.every(s=>s.isPharmacy))
  }
  assert.equal((await a('dashboard')).counts.pharmacies,9)
  const stock='sites/1/drugs'
  const initial=await d(stock)
  assert.equal(initial.items.length,6)
  assert.equal(initial.items[5].quantity,0)
  assert.equal((await d('sites?drugId=1')).items[0].quantity,initial.items[0].quantity)
  await a('sites/1','DELETE',null,409)
  await a('drugs/1','DELETE',null,409)
  const item=stock+'/25'
  for(const verb of ['POST','PUT','DELETE'])await d(item+'?previous=1',verb,{quantity:1,previous:1},403)
  for(const quantity of [-1,1.5,2147483648,null,'5'])await a(item,'POST',{quantity},400)
  await a(stock+'/999999','POST',{quantity:1},404)
  await a(item,'POST',{quantity:4},201)
  await a(item,'POST',{quantity:4},409)
  await a(item,'PUT',{previous:4,quantity:11},204)
  await a(item,'PUT',{previous:4,quantity:8},409)
  await a(item+'?previous=4','DELETE',null,409)
  assert.equal((await d(stock)).items.at(-1).quantity,11)
  await a(item,'PUT',{previous:11,quantity:0},204)
  assert.equal((await d(stock)).items.at(-1).quantity,0)
  await a(item+'?previous=0','DELETE',null,204)
  assert.equal((await d('drugs/25')).name,'药品25')
  assert.deepEqual((await d(stock)).items,initial.items)
  // 仅在本脚本的独立内存库准备说明书指定的分页、空城市及性能验收数据。
  for(let i=26;i<=100;i++){
    const f=drug(null)
    f.set('name','验收药品'+i)
    await a('drugs','POST',f,201)
  }
  for(const s of demoSites.items.filter(s=>s.cityId===3)){
    const path='sites/'+s.id+'/drugs'
    for(const row of (await a(path)).items)await a(path+'/'+row.id+'?previous='+row.quantity,'DELETE',null,204)
    await a('sites/'+s.id,'DELETE',null,204)
  }
  for(const [cityId,count] of [[1,23],[2,77]]){
    for(let i=4;i<=count;i++){
      await a('sites','POST',{cityId,name:'验收药店'+i,address:'验收路'+i+'号',isPharmacy:true},201)
    }
  }
  assert.equal((await d('sites')).total,100)
  const dashboard=await a('dashboard')
  assert.equal(dashboard.counts.drugs,100)
  assert.ok(!Object.hasOwn(dashboard,'news'))
  assert.equal(dashboard.byTitle.reduce((sum,x)=>sum+x.total,0),dashboard.counts.doctors)
  assert.equal((await a('sites','POST',{name:'测试',address:'测试路',cityId:999999},400)).field,'cityId')
  for(const path of ['companies','company-policies','insurance-policies','cities','drugs','materials','sites']){
    assert.ok((await d(path)).items.length)
    assert.ok((await d(path+'/1')).name)
  }
  const page=await d('sites?cityId=1&page=3')
  assert.equal(page.total,23)
  assert.equal(page.items.length,3)
  assert.equal(page.items[0].cityId,1)
  assert.equal((await d('sites?cityId=3')).total,0)
  assert.equal((await a('cities/1','DELETE',null,409)).references.sites,23)
  await a('cities/1','PUT',{name:'x'},405)
  const city=await a('cities','POST',{name:'试验市'},201)
  await d('hospitals/cities','GET',null,403)
  assert.deepEqual((await a('hospitals/cities')).items.map(c=>c.hospitalCount),[2,2,2,0])
  assert.equal((await a('cities?includeSiteCount=true&name=试验市')).items[0].siteCount,0)
  let site={name:'网点',address:'示例路',cityId:city.id,longitude:180,latitude:-90,isPharmacy:true}
  await a('sites','POST',{...site,longitude:181},400)
  const saved=await a('sites','POST',site,201)
  const otherSite=await a('sites','POST',{...site,name:'非药店网点',isPharmacy:false},201)
  const resources=(await d('cities?includeResources=true&name=试验市')).items[0]
  assert.deepEqual([resources.hospitalCount,resources.doctorCount,resources.pharmacyCount],[0,0,1])
  const only=await d('sites?pharmaciesOnly=true&cityId='+city.id)
  assert.equal(only.total,1)
  assert.equal(only.items[0].id,saved.id)
  await a('sites/'+otherSite.id,'DELETE',null,204)
  assert.equal((await a('cities?includeSiteCount=true&name=试验市')).items[0].siteCount,1)
  await a('sites/'+saved.id,'PUT',{...site,cityId:2})
  await a('cities/'+city.id,'DELETE',null,204)
  await a('companies/1','DELETE',null,409)
  await a('companies/1','PUT',{name:'新名称'})
  assert.equal((await d('company-policies/1')).companyName,'新名称')
  await a('insurance-policies/1','DELETE',null,409)
  const reg={name:'林',doctorNo:'D001',hospitalId:1,departmentId:1,title:'主治医师',cityId:1,username:'test',initialPassword:'abc123'}
  for(const entity of ['hospitals','departments']){
    await d(entity,'GET',null,403)
    await d(entity+'/1','GET',null,403)
  }
  const hospital=await a('hospitals','POST',{cityId:1,name:'新建医院'},201)
  assert.equal((await a('hospitals/cities?name=甲市')).items[0].hospitalCount,3)
  assert.equal((await a('hospitals','POST',{cityId:1,name:'新建医院'},409)).field,'name')
  const dept=await a('departments','POST',{hospitalId:hospital.id,name:'呼吸科'},201)
  assert.equal((await a('departments','POST',{hospitalId:hospital.id,name:'呼吸科'},409)).field,'name')
  await a('hospitals/'+hospital.id,'PUT',{cityId:1,name:'更名医院'})
  assert.equal((await a('departments/'+dept.id)).hospitalName,'更名医院')
  await a('departments/'+dept.id,'DELETE',null,204)
  await a('hospitals/'+hospital.id,'DELETE',null,204)
  assert.equal((await a('hospitals/cities?name=甲市')).items[0].hospitalCount,2)
  assert.equal((await a('hospitals?cityId=1')).total,2)
  assert.equal((await a('departments?hospitalId=1')).total,7)
  assert.equal((await a('doctors','POST',{...reg,cityId:2},400)).field,'hospitalId')
  assert.equal((await a('doctors','POST',{...reg,departmentId:7},400)).field,'departmentId')
  assert.equal((await a('doctors','POST',{...reg,title:'自由填写'},400)).field,'title')
  assert.equal((await a('hospitals/1','DELETE',null,409)).references.departments,7)
  assert.equal((await a('departments/1','DELETE',null,409)).references.doctors,1)
  await a('departments/1','PUT',{name:'综合内科',hospitalId:1})
  assert.equal((await a('doctors/1')).departmentName,'综合内科')
  assert.equal((await a('dashboard')).byDepartment[0].name,'综合内科')
  await a('departments/1','PUT',{name:'综合内科',hospitalId:2},400)
  await a('hospitals/1','PUT',{name:'更名',cityId:2},400)
  assert.equal((await a('doctors','POST',reg,409)).field,'doctorNo')
  assert.equal((await a('doctors','POST',{...reg,username:'admin',doctorNo:'D098'},409)).field,'username')
  const dr=await a('doctors','POST',{...reg,doctorNo:'D003'},201)
  assert.equal((await a('hospitals?size=3')).items.length,3)
  assert.equal((await a('hospitals/1')).departmentCount,7)
  assert.equal((await a('departments/1')).doctorCount,2)
  assert.equal((await a('doctors?departmentId=1&doctorNo=D003')).total,1)
  assert.equal((await a('doctors?departmentId=7')).total,0)
  const other=await a('doctors','POST',{...reg,doctorNo:'D004',username:'otherdept',departmentId:2},201)
  assert.equal((await a('hospitals/1')).doctorCount,3)
  assert.equal((await a('doctors?hospitalId=1')).total,3)
  assert.equal((await a('doctors?hospitalId=1&departmentId=1')).total,2)
  assert.equal((await a('doctors?hospitalId=2&departmentId=1')).total,0)
  assert.equal((await a('doctors?hospitalId=2')).total,0)
  assert.equal((await a('doctors?hospitalId=1&doctorNo=D004')).items[0].departmentId,2)
  await a('doctors/'+other.id,'DELETE',null,204)
  const s=await login('test','abc123',7)
  assert.equal(dr.username,reg.username)
  assert.ok(!JSON.stringify(dr).includes(reg.initialPassword))
  assert.equal(dr.hospitalName,'甲市仁和医院')
  await a('doctors/'+dr.id+'/password','POST',{newPassword:'new123'},204)
  await s('cities','GET',null,401)
  await session()('auth/login','POST',{username:'test',password:'abc123'},401)
  const s2=await login('test','new123',7)
  const me=await s2('me')
  assert.deepEqual(me,{name:reg.name,username:'test',doctorNo:'D003',cityName:'甲市',
    departmentName:(await a('departments/1')).name,hospitalName:dr.hospitalName,title:reg.title})
  assert.equal((await s2('permissions')).displayName,reg.name)
  await session()('me','GET',null,401)
  await a('me','GET',null,403)
  await a('me/password','PUT',{currentPassword:'bad',newPassword:'no'},403)
  await s2('me?userId=2','GET',null,400)
  const rename={currentPassword:'new123',username:'new-login'}
  await s2('me/username','PUT',{...rename,userId:2},400)
  await s2('me/username','PUT',{...rename,title:'主任医师'},400)
  await s2('me/username','PUT',{...rename,username:'  '},400)
  await s2('me/username','PUT',{...rename,username:'x'.repeat(65)},400)
  await s2('me/username','PUT',{...rename,currentPassword:'bad'},400)
  assert.equal((await s2('me/username','PUT',{...rename,username:'admin'},409)).field,'username')
  assert.deepEqual(await s2('me'),me)
  const second=await login('test','new123',7)
  await s2('me/username','PUT',rename,204)
  await s2('me','GET',null,401)
  await second('me','GET',null,401)
  await session()('auth/login','POST',{username:'test',password:'new123'},401)
  assert.equal((await a('doctors/'+dr.id)).username,rename.username)
  const renamed=await login(rename.username,'new123',7)
  assert.deepEqual(await renamed('me'),{...me,username:rename.username})
  const change={currentPassword:'new123',newPassword:'Changed123!'}
  await renamed('me/password','PUT',{...change,currentPassword:'bad'},400)
  await renamed('me/password','PUT',{...change,newPassword:'new123'},400)
  await renamed('me/password','PUT',{...change,newPassword:'超'.repeat(25)},400)
  await renamed('me/password','PUT',change,204)
  await renamed('me','GET',null,401)
  await session()('auth/login','POST',{username:rename.username,password:'new123'},401)
  const updated=await login(rename.username,change.newPassword,7)
  assert.deepEqual(await updated('me'),{...me,username:rename.username})
  await a('doctors/'+dr.id,'DELETE',null,204)
  await updated('drugs','GET',null,401)
  const {username,initialPassword,...profile}={...reg,doctorNo:'D002'}
  await a('doctors','POST',{...profile,userId:2},400)
  await a('doctors','POST',{...profile,username,initialPassword,userId:2},400)
  assert.equal((await a('doctors','POST',profile,400)).field,'username')
  assert.equal((await a('doctors','POST',{...profile,username},400)).field,'initialPassword')
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  function drug(bytes,policy='1'){
    const f=new FormData()
    for(const [k,v] of Object.entries({name:'样品',companyId:1,spec:'盒',insuranceId:policy}))f.append(k,v)
    if(bytes)f.append('image',new Blob([bytes]),'pic.png')
    return f
  }
  const p=await a('drugs','POST',drug(Buffer.concat([png],5242880)),201)
  assert.ok(p.imageUrl&&!p.imagePath)
  const path='drugs/'+p.id
  await a(path,'PUT',drug(Buffer.concat([png],5242881)),413)
  await a(path,'PUT',drug('text'),415)
  const multi=drug(png)
  multi.append('insuranceId','2')
  await a(path,'PUT',multi,400)
  const two=drug(png)
  two.append('image',new Blob([png]),'2.png')
  await a(path,'PUT',two,400)
  assert.equal((await d(path+'/image')).length,5242880)
  assert.equal((await a(path,'PUT',drug(null,''))).insuranceId,null)
  await a(path,'PUT',drug(png))
  assert.deepEqual(await d(path+'/image'),png)
  await a(path,'DELETE',null,204)
  assert.ok((await d('materials/1')).description)
  await a('materials','POST',{name:'  ',description:'abc'},400)
  const timings={}
  async function measure(label,fn){
    const start=performance.now()
    const result=await fn()
    timings[label]=Math.max(timings[label]||0,Math.ceil(performance.now()-start))
    return result
  }
  for(let i=0;i<20;i++){
    const user=await measure('login',()=>login('doctor','Doctor123!',7))
    await measure('filter',()=>user('drugs?name='+encodeURIComponent('药品')))
    await measure('page',()=>user('sites?page=2'))
    await measure('save',()=>a('materials/1','PUT',{name:'申请表',description:'修订'+i}))
    await user('auth/logout','POST',null,204)
  }
  const users=await Promise.all(Array.from({length:10},()=>login('doctor','Doctor123!',7)))
  await Promise.all(users.map(async user=>{
    for(let i=0;i<20;i++)await measure('concurrent',()=>user('drugs?page='+(i%10+1)))
  }))
  for(let i=0;i<10;i++){
    for(const entity of ['drugs','sites']){
      const name='修订'+i
      const form=entity==='drugs'?drug(null):{...site,cityId:1,name}
      if(entity==='drugs')form.set('name',name)
      await a(entity+'/1','PUT',form)
      await measure('visibility',async()=>{
        await sleep(100)
        assert.equal((await d(entity+'/1')).name,name)
      })
    }
  }
  console.log('max milliseconds',JSON.stringify(timings))
  await a('auth/logout','POST',null,204)
  await a('cities','GET',null,401)
  console.log('PASS',checked,'HTTP checks')
}finally{server.kill()}
