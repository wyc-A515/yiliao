#!/bin/bash
set -euo pipefail
umask 077
systemctl is-active --quiet yiliao || { echo 'yiliao 服务未运行。'; exit 21; }
property(){ systemctl show -p "$1" yiliao | cut -d= -f2-; }
work=$(property WorkingDirectory)
case "$work" in
  /srv/yiliao|/var/lib/yiliao) ;;
  *) echo '无法确认服务工作目录。'; exit 23 ;;
esac
pid=$(property MainPID)
[[ "$pid" =~ ^[1-9][0-9]*$ ]] || exit 24
cwd=$(readlink -f "/proc/$pid/cwd")
[[ "$cwd" == "$(readlink -f "$work")" ]] || { echo '运行目录与服务配置不同。'; exit 24; }
# Only read the path following -jar. Do not log service arguments or environment.
app=
previous=
while IFS= read -r -d '' arg; do
  if [[ "$previous" == -jar ]]; then
    if [[ "$arg" != /* ]]; then arg="$work/$arg"; fi
    app=$(readlink -f "$arg")
    break
  fi
  previous=$arg
done < "/proc/$pid/cmdline"
if [[ ! "$app" =~ ^/(srv|opt|var/lib)/yiliao/[A-Za-z0-9_.-]+[.]jar$ || ! -f "$app" ]]; then
  echo '未能确认运行中的医疗服务 JAR 路径，停止更新。'
  exit 22
fi
config="$work/.env.amap.properties"
[[ ! -L "$config" && ( ! -e "$config" || -f "$config" ) ]] || { echo '地图配置路径异常。'; exit 25; }
owner=$(stat -c %u "/proc/$pid")
echo "已确认应用 $app，工作目录 $work"
# END PREFLIGHT
cd "$1"
test "$(sha256sum app.jar | cut -d' ' -f1)" = "$2"
test "$(grep -Ec '^AMAP_(KEY|SECURITY_CODE)=[A-Za-z0-9]{32}$' amap.properties)" = 2
for temp in "$app.next" "$app.restore" "$config.next"; do
  [[ ! -e "$temp" && ! -L "$temp" ]] || { echo '发现上次未清理的更新文件，停止更新。'; exit 26; }
done
mkdir -p /var/backups/yiliao
backup=$(mktemp -d /var/backups/yiliao/map.XXXXXXXX)
cp -p "$app" "$backup/app.jar"
if test -f "$config"; then cp -p "$config" "$backup/map.properties"; fi
echo "Backup: $backup"
rollback(){
  trap - ERR
  echo 'Health check failed, restoring the previous release.' >&2
  cp -p "$backup/app.jar" "$app.restore"
  mv -f "$app.restore" "$app"
  if test -f "$backup/map.properties"; then
    cp -p "$backup/map.properties" "$config"
  else
    rm -f "$config"
  fi
  systemctl restart yiliao
  exit 1
}
trap rollback ERR
cp -p "$app" "$app.next"
cat app.jar > "$app.next"
install -m 600 -o "$owner" amap.properties "$config.next"
mv -f "$config.next" "$config"
mv -f "$app.next" "$app"
systemctl restart yiliao
echo "已重启服务，正在检查新版首页和登录保护。"
for i in {1..45}; do
  for base in http://127.0.0.1:8080 http://127.0.0.1:18080; do
    if curl --max-time 3 -fsS "$base/" 2>/dev/null | grep -Fq "$3" &&
       test "$(curl --max-time 3 -s -o /dev/null -w '%{http_code}' "$base/api/permissions")" = 401; then
      trap - ERR
      echo "Application health check passed. $base"
      # SYNC_FRONTEND
      exit 0
    fi
  done
  sleep 2
done
rollback
