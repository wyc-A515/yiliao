@echo off
setlocal
cd /d "%~dp0"
set "JAVA=%USERPROFILE%\.jdks\ms-17.0.19\bin\java.exe"
if not exist "%JAVA%" set "JAVA=java"
start "" /b powershell.exe -NoProfile -Command "for($i=0;$i -lt 45;$i++){Start-Sleep -Seconds 1;try{$r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 'http://127.0.0.1:8081/';if($r.Content.Contains('/assets/index-')){Start-Process 'http://127.0.0.1:8081/#/map';exit}}catch{}}"
"%JAVA%" -jar backend\target\yiliao-1.0.jar --server.address=127.0.0.1 --server.port=8081 --spring.profiles.active=demo --app.images=backend/target/test-images
pause
