const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(process.env.USERPROFILE||'', '.cache/codex-runtimes/codex-primary-runtime/dependencies/node')]}))
process.chdir(path.resolve(__dirname,'../..'))
const {spawn}=require('child_process'),fs=require('fs')
const mock=process.argv.includes('--mock')
const jdk=path.join(process.env.USERPROFILE||'','.jdks/ms-17.0.19/bin/java.exe')
let port
const server=spawn(fs.existsSync(jdk)?jdk:'java',['-jar','backend/target/yiliao-1.0.jar','--server.address=127.0.0.1','--server.port=0','--spring.profiles.active=demo','--app.images=backend/target/test-images'],{windowsHide:true})
let browser
async function test(){
 await new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('Timeout starting app')),20000);server.stdout.on('data',x=>{const m=x.toString().match(/Tomcat started on port\(s\): (\d+)/); if(m)port=m[1]; if(port&&x.toString().includes('Started Yiliao')){clearTimeout(t);resolve()}});server.on('exit',()=>reject(Error('Java stopped')))})
 browser=await chromium.launch({channel:'chrome',headless:true})
 const url='http://127.0.0.1:'+port+'/'
 for(const role of mock?['admin','doctor']:['admin']){
 const p=await browser.newPage({viewport:{width:1366,height:810}})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>console.log('page error',e.name,e.message.replace(/[a-z0-9]{25,}/ig,'***').slice(0,90)))
 p.on('requestfailed',r=>console.log('request failed',new URL(r.url()).hostname,r.failure().errorText))
 const logs=[]
 p.on('response',r=>{
   const addr=new URL(r.url())
   if(!addr.pathname.startsWith('/api/_AMapService/'))return
   logs.push((async()=>{
     let body=''
     try{body=await r.text()}catch{}
     const code=body.match(/"infocode"\s*:\s*"?(\d{4,8})/)?.[1]
     const info=body.match(/"info"\s*:\s*"([A-Z_ ]{2,60})"/)?.[1]
     console.log(r.status(),addr.pathname,r.request().resourceType(),r.headers()['content-type'],code||'',info||'')
   })())
 })
 p.on('console',m=>{if(m.text().includes('MIME type'))console.log('浏览器拒绝地图脚本的响应类型')})
 if(mock)await p.route('https://webapi.amap.com/**',route=>route.fulfill({contentType:'application/javascript',body:"window.AMap={Map:class{constructor(el){this.el=el}on(k,f){this.el.onclick=()=>f({lnglat:{getLng:()=>123.43,getLat:()=>41.8}})}destroy(){}clearMap(){}add(m){window.n=m.length}setCity(){}setFitView(){}setZoomAndCenter(){}},Marker:class{on(){}},plugin:(name,f)=>f(),PlaceSearch:class{search(q,f){f('complete',{poiList:{pois:[{name:q+'样例',location:{lng:123.43,lat:41.8},address:'地址示例'}]}})}}}"}))
 assert.equal((await p.request.get(url+'api/_AMapService/v3/place/text')).status(),401)
 await p.goto(url)
 await p.locator('input').nth(0).fill(role);await p.locator('input').nth(1).fill(role==='admin'?'Admin123!':'Doctor123!')
 await p.locator('form button').click()
 await p.locator('aside').waitFor()
 const u=await (await p.request.get(url+'api/permissions')).json()
 assert.equal(u.data.features.mapKey.length,32)
 assert(!JSON.stringify(u).includes(fs.readFileSync('.env.amap.properties','utf8').match(/AMAP_SECURITY_CODE=(\w+)/)[1]))
 await p.locator('aside button').filter({hasText:'医疗地图'}).click()
 await p.locator('.med-canvas').waitFor()
 if(!mock){
  await p.locator('.med-results article,.map-warning,.med-results > p').first().waitFor({timeout:30000})
  await Promise.all(logs)
  if(!await p.locator('.med-results article').count()){
    console.log(await p.locator('.map-warning,.med-results > p').allTextContents())
    throw Error('高德联调未通过，未更新服务器。')
  }
  await p.locator('.med-canvas .amap-maps, .med-canvas .amap-marker').first().waitFor()
  console.log('高德地图与沈阳医院查询通过。')
  continue
 }
 await p.locator('.med-select').first().click()
 assert.equal(await p.evaluate(()=>window.n),1)
 await p.locator('.med-search button').filter({hasText:'药店'}).click()
 assert((await p.locator('.med-select').innerText()).includes('药店'))
 assert((await p.locator('.med-actions a').getAttribute('href')).startsWith('https://uri.amap.com/navigation?to=123.43,41.8'))
 await p.reload()
 await p.locator('.med-select').first().waitFor()
 for(let path of role==='admin'?['hospitals','sites']:['sites']){
 await p.goto(url+'#/'+path)
 await p.locator('.dir-card').first().click()
 await p.locator('button').filter({hasText:'高德地图'}).first().click()
 await p.locator('.med-results article').first().waitFor()
 console.log(role,path,await p.locator('.med-results article').count())
 await p.locator('.med-canvas').click()
 if(role==='admin'&&path==='sites'){
 await p.locator('.el-dialog:visible').first().waitFor()
 assert(await p.locator('input').evaluateAll(a=>a.some(e=>e.value==='123.43')))
 await p.keyboard.press('Escape');await p.waitForTimeout(500)
 }else assert.equal(await p.locator('.el-dialog:visible').count(),0)
 await p.locator('.med-actions button').filter({hasText:path==='sites'?'药品清单':'查看科室'}).first().click()
 await p.locator(path==='sites'?'.inventory':'.hospital-tabs').waitFor()
 }
 await p.close()
 }
}
test().catch(e=>{console.error(e.message.slice(0,410).replace(/[a-z0-9]{25,}/ig,'***'));process.exitCode=1}).finally(async()=>{server.kill();await browser?.close()})
