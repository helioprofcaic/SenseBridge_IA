# SenseBridge IA: Inclusão que Inova

![SenseBridge IA Hero](C:/Users/Helio/.gemini/antigravity/brain/8ea11d13-6471-42ce-89b2-3342acd5cac8/mentes_em_codigo_hero_1776805418705.png)

Plataforma de Inteligência Artificial para reconhecimento de gestos offline, focada em inclusão pedagógica, educação e entretenimento. Desenvolvido para a **Mês da Inclusão 2026** pela Escola Professor Raldir Cavalcante Bastos.

## 🚀 Sobre o Projeto
O "SenseBridge IA" utiliza a potência do **TensorFlow.js** para processar gestos diretamente no navegador, eliminando a necessidade de internet constante ou servidores potentes. A plataforma é modular e atende desde adolescentes autistas até o ensino de normas de trânsito.

## 📱 Módulos Inclusos
*   **🔍 Reconhecimento Genérico**: Interface base para detecção de gestos variados.
*   **🎮 Jogo Pedra, Papel, Tesoura**: Desafios interativos contra a IA.
*   **🧩 Espaço Inclusivo**: Atividades com design calmo e reforço positivo para autismo.
*   **🚦 Educação no Trânsito**: Quiz prático de sinais viários.
*   **⚙️ Painel de Captura**: Ferramenta para criar seus próprios datasets de gestos.

## 🛠️ Tecnologias Utilizadas
*   **Frontend**: HTML5, CSS3 (Glassmorphism), JavaScript Vanilla.
*   **IA**: TensorFlow.js, Teachable Machine Image.
*   **Infra**: Node.js, Express.

## 📂 Estrutura de Arquivos
```
/SenseBridge IA
├── index.html
├── index.css
├── libs/
│   ├── tf.min.js
│   └── teachablemachine-image.min.js
├── model/
│   ├── geral/
│   │   ├── model.json
│   │   ├── metadata.json
│   │   └── model.weights.bin
│   ├── game/
│   │   ├── model.json
│   │   ├── metadata.json
│   │   └── model.weights.bin
│   ├── pedagogia/
│   │   ├── model.json
│   │   ├── metadata.json
│   │   └── model.weights.bin
│   └── transito/
│       ├── model.json
│       ├── metadata.json
│       └── model.weights.bin
├── pages/
│   ├── capture.html
│   ├── game.html
│   ├── pedagogia.html
│   ├── reconhecimento.html
│   ├── transito.html
│   └── js/
│       ├── capture.js
│       ├── game.js
│       ├── pedagogia.js
│       ├── script.js
│       └── transito.js
├── docs/
│   ├── apps.md
│   ├── infra.md
│   ├── proposta_aee.md
│   ├── tutorial.md
│   └── tutoriais.md
├── run.bat
├── server.js
├── package.json
├── package-lock.json
└── README.md
```
*   **Hardware**: Integração nativa com Webcams e DroidCam (IP/Virtual).
*   **Fallback**: Ponte Python com Flask e OpenCV.

### 🚀 Inicialização Rápida (Recomendado)
Para rodar todo o sistema com um clique:
1. Clique duas vezes no arquivo `run.bat` na raiz do projeto.
2. O sistema iniciará o servidor, a ponte de câmera e abrirá seu navegador automaticamente.

### 💻 Inicialização Manual
Se preferir rodar manualmente:
1. Instale o [Node.js](https://nodejs.org/).
2. Clone este repositório.
3. No terminal, dentro da pasta do projeto, execute:
   ```bash
   npm install
   npm start
   ```
4. Acesse `http://localhost:8000` no seu navegador.

## 📂 Organização de Modelos
Os modelos de IA são organizados em subpastas dentro de `model/`:
- `model/geral/`
- `model/game/`
- `model/pedagogia/`
- `model/transito/`

## 📄 Documentação
Para guias detalhados (visualização local), acesse através do sistema ou abra os links abaixo:
- [**Proposta Pedagógica AEE (Projeto Ndiverge)**](./docs/viewer.html?file=proposta_aee.md)
- [Estrutura de Infraestrutura](./docs/viewer.html?file=infra.md)
- [Catálogo de Aplicações](./docs/viewer.html?file=apps.md)
- [Tutorial de Treinamento e Uso](./docs/viewer.html?file=tutoriais.md)

## ⚖️ Licença
Este projeto está sob a licença [MIT](./LICENSE).
