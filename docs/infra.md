# 🏗️ Infraestrutura Técnica - SenseBridge IA

O projeto "Mentes em Código" utiliza uma arquitetura híbrida de tecnologias web e processamento local para garantir privacidade e performance (IA offline).

## 🌍 Camada Web (Frontend)
- **HTML5/CSS3**: Interface moderna baseada em *Glassmorphism* e design responsivo.
- **JavaScript (Vanilla)**: Lógica de controle e integração entre módulos.
- **index.css**: Sistema de design centralizado com tipografia *Outfit*.

## 🤖 Inteligência Artificial (Core)
- **TensorFlow.js**: Motor de IA que executa os modelos diretamente no navegador do usuário.
- **Teachable Machine**: Biblioteca facilitadora para carregamento de modelos de imagem e predição em tempo real.
- **Modelos Locais**: Armazenados na pasta `/model/`, divididos em subpastas para cada atividade.

## 📷 Integração de Vídeo (Input)
- **MediaDevices API**: Acesso direto a webcams locais (USB/Integrada).
- **DroidCam Integration**: Suporte a streams MJPEG via IP e drivers de câmera virtual.
- **Image Element Porting**: Técnica de captura de frames via elemento `<img>` para contornar restrições de segurança (CORS) em streams IP.

## 🐍 Camada de Fallback (Python Bridge)
- **Flask**: Pequeno servidor Python usado como ponte.
- **OpenCV**: Biblioteca de visão computacional usada para capturar vídeo do DroidCam quando o navegador bloqueia o acesso direto.
- **Script**: `camera_bridge.py`.

## 📦 Servidor de Hospedagem
- **Node.js + Express**: Servidor web minimalista responsável por servir os arquivos estáticos e gerenciar as rotas da aplicação.
