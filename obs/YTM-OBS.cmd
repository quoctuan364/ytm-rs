@echo off
pushd "%~dp0"
start "" "player\ytm-rs.exe"
node bridge.mjs
if errorlevel 1 pause
popd
