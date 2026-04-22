@echo off
title TensorFlow.js Converter - NumPy Fix

echo Desinstalando NumPy...
python -m venv .venv 
.venv/Scripts/activate  
pip uninstall numpy -y

echo Atualizando setuptools...
pip install --upgrade setuptools
echo Instalando/Atualizando six...
pip install --upgrade six

echo Instalando NumPy versão 1.19.5...
pip install -r requirements.txt


echo Executando tensorflowjs_converter...
tensorflowjs_converter --input_format keras b:\Dev\SeducTec_app\Mentes_em_Codigos\SenseBridge IA\traffic_sign_model.h5 b:\Dev\SeducTec_app\Mentes_em_Codigos\SenseBridge IA\model\transito

pause