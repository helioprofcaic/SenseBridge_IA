@echo off
title SenseBridge IA - Sistema de Inclusao
echo ======================================================
echo          INICIALIZANDO SENSEBRIDGE IA
echo ======================================================
echo.

echo [1/4] Instalando dependencias (Python)...
pip install -r requirements.txt

echo [2/4] Limpando processos antigos e preparando ambiente...
taskkill /F /IM node.exe /T > nul 2>&1
taskkill /F /IM python.exe /T > nul 2>&1
set FLASK_SKIP_DOTENV=1

echo [3/4] Iniciando Servidor Web (Node.js)...
start /b node server.js

echo [4/4] Iniciando Ponte de Camera (Python/OpenCV)...
start /b python camera_bridge.py

echo [4/4] Aguardando inicializacao e abrindo navegador...
timeout /t 3 /nobreak > nul

start http://localhost:8000

echo.
echo ======================================================
echo    SISTEMA PRONTO! MANTENHA ESTA JANELA ABERTA.
echo    Pressione qualquer tecla para encerrar.
echo ======================================================
pause > nul
taskkill /F /IM node.exe > nul 2>&1
taskkill /F /IM python.exe > nul 2>&1
exit
