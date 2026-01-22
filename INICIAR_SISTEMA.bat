@echo off
title Sistema de Gestao - Auto Pecas
color 0A
cls

echo ================================================
echo    SISTEMA DE GESTAO - AUTO PECAS
echo ================================================
echo.
echo Iniciando sistema...
echo.

REM Tentar abrir com o Chrome primeiro
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo Abrindo com Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --new-window "%~dp0index.html"
    goto :fim
)

if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    echo Abrindo com Google Chrome...
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" --new-window "%~dp0index.html"
    goto :fim
)

REM Se não tiver Chrome, tentar Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo Abrindo com Microsoft Edge...
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --new-window "%~dp0index.html"
    goto :fim
)

REM Se não tiver nenhum dos dois, usar o navegador padrão
echo Abrindo com navegador padrao...
start "" "%~dp0index.html"

:fim
echo.
echo ================================================
echo Sistema aberto com sucesso!
echo ================================================
echo.
echo Voce pode fechar esta janela agora.
echo.
pause
