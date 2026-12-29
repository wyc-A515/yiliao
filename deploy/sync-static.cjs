const fs=require('node:fs')
const crypto=require('node:crypto')
const {spawnSync}=require('node:child_process')
process.chdir(require('node:path').resolve(__dirname,'..'))
const root='backend/src/main/resources/static/'
const files=fs.readdirSync(root+'assets').map(f=>'assets/'+f)
if(files.some(f=>!/^assets\/[\w-]+\.(js|css|ttf|woff2?)$/.test(f)))throw Error('静态资源名单异常')
const entry=files.find(f=>f.startsWith('assets/index-')&&f.endsWith('.js'))
const map=files.find(f=>f.startsWith('assets/MedicalDirectory-')&&f.endsWith('.js'))
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const sums=new Map(['index.html',...files].map(f=>[f,hash(fs.readFileSync(root+f))]))
if(!entry||!map||!fs.readFileSync(root+'index.html','utf8').includes(entry))throw Error('请检查前端构建结果')
async function check(){
  try{
    for(const f of ['index.html',entry,map]){
      const res=await fetch('http://example.com/'+(f==='index.html'?'':f)+'?v='+Date.now(),{redirect:'manual',signal:AbortSignal.timeout(9000)})
      if(!res.ok){console.log('公网返回 HTTP',res.status,f);return false}
      if(hash(Buffer.from(await res.arrayBuffer()))!==sums.get(f)){console.log('公网文件版本不同',f);return false}
    }
    console.log('公网首页、主程序和医疗地图文件均为新版。请打开 http://example.com/#/map')
    return true
  }catch(e){console.log('公网访问失败',e.cause?.code||e.name);return false}
}
function renderSync(){
  return fs.readFileSync('deploy/sync-static.sh','utf8').replace(/\r/g,'')
    .replace('@MANIFEST@',[...sums].map(([name,digest])=>digest+'  '+name).join('\n'))
    .replaceAll('@MAP@',map).replaceAll('@ENTRY@',entry)
}
async function main(){
  if(await check())return
  const script=renderSync()
  console.log('将检查服务器的网页目录。若提示 password，请输入服务器 root 密码。')
  const args=['-T','-o','StrictHostKeyChecking=yes','-o','UserKnownHostsFile=../../.yiliao-access/host',
    '-o','IdentitiesOnly=yes','-i','../../.yiliao-access/preview','-o','ConnectTimeout=15',
    'root@example.com','bash -c "$(echo '+Buffer.from(script).toString('base64')+' | base64 -d)"']
  const r=spawnSync('ssh.exe',args,{stdio:'inherit'})
  if(r.status!==0)throw Error('网页检查或同步未完成，退出码 '+(r.error?.code||r.status))
  if(!await check())console.log('请在浏览器直接检查 http://example.com/#/map')
}
module.exports={renderSync,check}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1})
