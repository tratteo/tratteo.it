@echo off
rem Thin wrapper: the deploy logic lives in scripts\deploy.mjs (AGENTS.md, Deployment).
where bun >nul 2>nul
if errorlevel 1 goto useNode
bun "%~dp0scripts\deploy.mjs" %*
exit /b %errorlevel%
:useNode
node "%~dp0scripts\deploy.mjs" %*
exit /b %errorlevel%
