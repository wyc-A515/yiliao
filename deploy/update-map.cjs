const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const {spawnSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const target='root@example.com'
const opts=['-o','BatchMode=yes','-o','IdentitiesOnly=yes','-o','ConnectTimeout=10',
  '-o','StrictHostKeyChecking=yes','-o','UserKnownHostsFile=../../.yiliao-access/host',
  '-i','../../.yiliao-access/preview',target]
function ssh(cmd,input){
  const r=spawnSync('ssh.exe',[...opts,cmd],{input,stdio:['pipe','pipe','inherit'],encoding:'utf8'})
  if(r.status!==0)throw Error('SSH 或服务器检查失败，请查看上方提示。')
  return r.stdout.trim()
}
function main(){
  const config=fs.readFileSync('.env.amap.properties','utf8').trim().split(/\r?\n/).map(v=>v.trim())
  if(config.length!==2||!/^AMAP_KEY=[A-Za-z0-9]{32}$/.test(config[0])||!/^AMAP_SECURITY_CODE=[A-Za-z0-9]{32}$/.test(config[1]))throw Error('请核对本地地图配置的两行内容。')
  const jar=fs.readFileSync('backend/target/yiliao-1.0.jar')
  const entry=fs.readFileSync('backend/src/main/resources/static/index.html','utf8').match(/index-[\w-]+\.js/)[0]
  if(!jar.includes(Buffer.from('BOOT-INF/classes/static/assets/'+entry))||!jar.includes(Buffer.from('/AmapController.class')))throw Error('请先重新打包。')
  const hash=crypto.createHash('sha256').update(jar).digest('hex')
  console.log('已检查 JAR 和高德配置，准备检查地图服务……')
  console.log('先在本机运行独立演示库，检查高德是否能查到真实地点……')
  const check=spawnSync(process.execPath,['docs/test/map.cjs'],{stdio:'inherit'})
  if(check.status!==0)throw Error('本地地图检查未通过，服务器未变更。')
  const dir=ssh("set -eu; systemctl is-active --quiet yiliao; test -f /opt/yiliao/app.jar; test \"$(systemctl show -p WorkingDirectory --value yiliao)\" = /var/lib/yiliao; umask 077; mktemp -d /root/yiliao-map.XXXXXXXX")
  if(!/^\/root\/yiliao-map\.[a-zA-Z0-9]{8}$/.test(dir))throw Error('无法确认暂存目录，已停止。')
  try{
    console.log('正在传输应用包，不修改数据库……')
    ssh('umask 077; cat > '+dir+'/app.jar',jar)
    ssh('umask 077; cat > '+dir+'/amap.properties',config.join('\n')+'\n')
    console.log('正在备份、重启服务并检查首页和登录保护……')
    console.log(ssh('bash -s -- '+dir+' '+hash+' '+entry,fs.readFileSync('deploy/update-map.sh','utf8').replace(/\r/g,'')))
    console.log('更新完成。浏览器刷新 http://example.com/ 后重新登录，选择“医疗地图”。')
  }finally{
    ssh('cd '+dir+' && rm -f app.jar amap.properties && rmdir '+dir)
  }
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
