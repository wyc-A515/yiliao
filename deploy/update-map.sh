#!/bin/bash
set -euo pipefail
umask 077
cd "$1"
app=/opt/yiliao/app.jar
config=/var/lib/yiliao/.env.amap.properties
systemctl is-active --quiet yiliao
test "$(systemctl show -p WorkingDirectory --value yiliao)" = /var/lib/yiliao
test -f "$app"
test ! -L "$config"
test "$(sha256sum app.jar | cut -d' ' -f1)" = "$2"
test "$(grep -Ec '^AMAP_(KEY|SECURITY_CODE)=[A-Za-z0-9]{32}$' amap.properties)" = 2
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
install -m 644 app.jar "$app.next"
install -m 640 -o root -g yiliao amap.properties "$config.next"
mv -f "$config.next" "$config"
mv -f "$app.next" "$app"
systemctl restart yiliao
for i in {1..45}; do
  for base in http://127.0.0.1:18080 http://127.0.0.1; do
    if curl --max-time 3 -fsS "$base/" 2>/dev/null | grep -Fq "$3" &&
       test "$(curl --max-time 3 -s -o /dev/null -w '%{http_code}' "$base/api/permissions")" = 401; then
      trap - ERR
      echo 'Application health check passed.'
      exit 0
    fi
  done
  sleep 2
done
rollback
