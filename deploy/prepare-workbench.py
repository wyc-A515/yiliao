"""Build the private Workbench upload next to the deployment scripts, outside Git."""
from pathlib import Path
from hashlib import sha256
import base64, io, re, tarfile, zipfile

here = Path(__file__).resolve().parent
root = here.parent
output = here / 'target' / 'map.sh'
output.parent.mkdir(exist_ok=True)
jar = (root / 'backend/target/yiliao-1.0.jar').read_bytes()
credentials = (root / '.env.amap.properties').read_text(encoding='utf-8-sig').strip().splitlines()
assert len(credentials)==2
for key,line in zip(('AMAP_KEY','AMAP_SECURITY_CODE'), credentials):
    assert re.fullmatch(key+'=[A-Za-z0-9]{32}',line.strip()), 'Check local map configuration'
with zipfile.ZipFile(io.BytesIO(jar)) as z:
    assert z.testzip() is None
    html = z.read('BOOT-INF/classes/static/index.html')
    entry = re.search(rb'index-[\w-]+\.js',html)[0].decode()
    assert 'BOOT-INF/classes/static/assets/'+entry in z.namelist()
    assert b'/v3/log/init' in z.read('BOOT-INF/classes/com/yiliao/controller/AmapController.class')
files = {'app.jar':jar,'amap.properties':('\n'.join(v.strip() for v in credentials)+'\n').encode(),
         'update.sh':(here/'update-map.sh').read_text(encoding='utf8').encode()}
data=io.BytesIO()
with tarfile.open(fileobj=data,mode='w') as t:
    for name,body in files.items():
        item=tarfile.TarInfo(name)
        item.size=len(body)
        item.mode=0o600
        t.addfile(item,io.BytesIO(body))
payload=data.getvalue()
header="""#!/bin/bash
set -euo pipefail
umask 077
if [ "$(id -u)" != 0 ]; then echo '请通过 Workbench 以 root 身份执行。'; exit 1; fi
if [ "$(readlink -f "$0")" != /root/map.sh ]; then echo '请上传到 /root/map.sh'; exit 1; fi
chmod 600 /root/map.sh
if ! systemctl is-active --quiet yiliao || [ ! -f /opt/yiliao/app.jar ] || [ "$(systemctl show -p WorkingDirectory --value yiliao)" != /var/lib/yiliao ]; then
  echo '服务名称或应用路径与原部署记录不同，已停止。'
  exit 1
fi
work=$(mktemp -d /root/yiliao-map.XXXXXXXX)
cleanup(){
  rm -f -- "$work/payload.tar" "$work/update.sh" "$work/amap.properties" "$work/app.jar"
  rmdir "$work"
}
trap cleanup EXIT
echo '正在校验更新包……'
sed '1,/^#PAYLOAD$/d' /root/map.sh | base64 -d > "$work/payload.tar"
echo 'PAYLOADHASH  payload.tar' | (cd "$work" && sha256sum -c -)
tar -xf "$work/payload.tar" -C "$work"
echo '正在备份应用并重启服务，请等待……'
bash "$work/update.sh" "$work" JARHASH ASSETNAME
if curl --max-time 5 -fsS -H 'Host: example.com' http://127.0.0.1/ 2>/dev/null | grep -Fq 'ASSETNAME'; then
  echo '服务器本机的 HTTP 首页已加载新版本。'
else
  echo '应用已启动，请确认公网首页是否显示新版菜单。'
fi
echo '更新完成。刷新网页并重新登录，点击医疗地图。'
rm -f /root/map.sh
exit 0
#PAYLOAD
""".replace('PAYLOADHASH',sha256(payload).hexdigest()).replace('JARHASH',sha256(jar).hexdigest()).replace('ASSETNAME',entry)
output.write_bytes(header.encode()+base64.encodebytes(payload))
body=output.read_bytes().split(b'\n#PAYLOAD\n',1)[1]
assert base64.b64decode(body)==payload
with tarfile.open(fileobj=io.BytesIO(payload)) as t:
    assert set(t.getnames())==set(files)
    for key,v in files.items():
        assert t.extractfile(key).read()==v
print('Verified',output.name,output.stat().st_size,'bytes',entry)
