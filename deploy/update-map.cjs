const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const {spawnSync,spawn}=require('node:child_process')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const target='root@example.com'
const opts=['-T','-o','BatchMode=no','-o','IdentitiesOnly=yes','-o','ConnectTimeout=15',
  '-o','PreferredAuthentications=publickey,password','-o','NumberOfPasswordPrompts=2',
  '-o','StrictHostKeyChecking=yes','-o','UserKnownHostsFile=../../.yiliao-access/host',
  '-i','../../.yiliao-access/preview',target]
async function main(){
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
  // Keep one SSH connection. OpenSSH reads passwords from the console, never from this stream.
  const props=Buffer.from(config.join('\n')+'\n')
  const sync=require('./sync-static.cjs')
  const backend=fs.readFileSync('deploy/update-map.sh','utf8').replace(/\r/g,'')
  if(!backend.includes('# SYNC_FRONTEND'))throw Error('无法确认网页同步步骤。')
  const script=Buffer.from(backend.replace('      # SYNC_FRONTEND',()=>[
    "      bash <<'SYNC_FRONTEND'",sync.renderSync(),"SYNC_FRONTEND"
  ].join('\n')))
  const payload=Buffer.concat([jar,props,script])
  const boundary=script.indexOf('# END PREFLIGHT')
  if(boundary<0)throw Error('未找到服务器检查脚本。')
  const preflight=script.subarray(0,boundary).toString()+`
dir=$(mktemp -d /root/yiliao-map.XXXXXXXX)
cd "$dir"
trap 'rm -f -- app.jar amap.properties update.sh; rmdir -- "$dir"' EXIT
echo YILIAO_READY
head -c ${jar.length} > app.jar
head -c ${props.length} > amap.properties
cat > update.sh
echo '${crypto.createHash("sha256").update(props).digest("hex")}  amap.properties' | sha256sum -c -
echo '上传结束，正在校验文件。'
echo '${crypto.createHash('sha256').update(script).digest('hex')}  update.sh' | sha256sum -c -
bash update.sh "$dir" ${hash} ${entry}
`
  // Keep binary stdin separate from the remote shell program.
  const command='bash -c "$(echo '+Buffer.from(preflight).toString('base64')+' | base64 -d)"'
  console.log('若出现 password:，请在本窗口输入服务器 root 密码并回车。输入时不显示字符。')
  await upload(command,payload)
  console.log('服务器内部检查通过，正在验证公网首页……')
  if(!await sync.check())console.warn('公网检查未通过，请查看上方提示。')

}
function upload(command,payload,run=spawn){
  return new Promise((resolve,reject)=>{
    const ssh=run('ssh.exe',[...opts,command],{stdio:['pipe','pipe','inherit']})
    let ready=false,output='',writeError
    ssh.on('error',reject)
    ssh.stdin.on('error',e=>{writeError=e.code})
    ssh.stdout.setEncoding('utf8')
    ssh.stdout.on('data',chunk=>{
      process.stdout.write(chunk)
      if(ready)return
      output+=chunk
      if(!/^YILIAO_READY\r?$/m.test(output))return
      ready=true
      console.log('服务检查通过，正在上传新版应用……')
      ssh.stdin.end(payload)
    })
    ssh.on('close',(code,signal)=>{
      if(code===0&&ready&&!writeError)return resolve()
      const phase=ready?'上传或服务器更新':'SSH 登录或服务检查'
      reject(Error(phase+'未完成，退出码 '+(signal||code)+(writeError?'，写入错误 '+writeError:'')))
    })
  })
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={upload}