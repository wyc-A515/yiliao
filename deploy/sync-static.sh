#!/bin/bash
set -euo pipefail
umask 077
systemctl is-active --quiet yiliao
tmp=$(mktemp -d /root/yiliao-web.XXXXXXXX)
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
mkdir assets
cat > checks <<'SUMS'
@MANIFEST@
SUMS
web(){ curl -fsS --max-time 6 -H 'Host: example.com' "http://127.0.0.1/$1"; }
verify(){
  web '' > page && cmp -s page index.html &&
  web '@ENTRY@' > main && cmp -s main '@ENTRY@' &&
  web '@MAP@' > map && cmp -s map '@MAP@'
}
echo '正在核对 8080 端口提供的前端资源……'
while read -r digest name; do
  path="$name"
  if [[ "$path" == index.html ]]; then path=''; fi
  curl -fsS --max-time 8 "http://127.0.0.1:8080/$path" -o "$name"
done < checks
sha256sum --quiet -c checks
if verify; then echo '服务器 80 端口已经是新版，无需修改。'; exit 0; fi
web '' > page || { echo '服务器 80 端口无法访问，未改动网页。'; exit 31; }
grep -Fq '智慧数字医疗信息管理系统' page || { echo '首页与智慧医疗不匹配，未修改。'; exit 32; }
roots=(/srv/yiliao/static /srv/yiliao/dist /var/www/yiliao /var/www/html /usr/share/nginx/html)
if command -v nginx >/dev/null; then
  while read -r candidate; do
    [[ "$candidate" =~ ^/(srv|var/www|opt|usr/share/nginx)/[a-zA-Z0-9_./-]+$ ]] && roots+=("$candidate")
  done < <(nginx -T 2>/dev/null | awk '$1=="root"{sub(/;$/,"",$2);print $2}')
fi
root=''
for d in "${roots[@]}"; do
  [[ -f "$d/index.html" && ! -L "$d/index.html" && -d "$d/assets" && ! -L "$d/assets" ]] || continue
  cmp -s page "$d/index.html" || continue
  d=$(readlink -f "$d")
  if [[ -n "$root" && "$root" != "$d" ]]; then echo '多个目录匹配，未修改。'; exit 33; fi
  root="$d"
done
if [[ -z "$root" ]]; then echo '无法匹配 80 端口首页目录，未修改。'; exit 34; fi
echo "确认网页目录 $root"
for f in assets/*; do
  if [[ -L "$root/$f" ]] || { [[ -e "$root/$f" ]] && ! cmp -s "$f" "$root/$f"; }; then
    echo "资源同名冲突，已停止 $f"; exit 35
  fi
done
mkdir -p /var/backups/yiliao
backup=$(mktemp -d /var/backups/yiliao/web.XXXXXXXX)
cp -p "$root/index.html" "$backup/index.html"
echo "首页备份 $backup"
for f in assets/*; do
  if [[ ! -e "$root/$f" ]]; then
    stage=$(mktemp "$root/assets/.sync.XXXXXXXX")
    install -m 644 "$f" "$stage"
    mv -T "$stage" "$root/$f"
  fi
done
stage=$(mktemp "$root/.index.XXXXXXXX")
cp -p "$root/index.html" "$stage"
cat index.html > "$stage"
cmp -s "$root/index.html" "$backup/index.html" || exit 36
mv -T "$stage" "$root/index.html"
if ! verify; then
  stage=$(mktemp "$root/.restore.XXXXXXXX")
  cp -p "$backup/index.html" "$stage"
  mv -T "$stage" "$root/index.html"
  echo '检查失败，已恢复旧首页。'; exit 37
fi
echo '服务器 80 端口首页和地图资源已同步。'
