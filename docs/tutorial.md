# Tutorial: IA de Gestos Offline com Teachable Machine

Este projeto demonstra como usar um modelo de Inteligência Artificial treinado no **Teachable Machine** para reconhecer gestos com as mãos em tempo real, diretamente no navegador e de forma offline.

## 🚀 Pré-requisitos

*   Um navegador de internet moderno (como Chrome, Firefox, etc.).
*   Uma webcam conectada ao seu computador.

## 1. Treinando seu Modelo no Teachable Machine

O primeiro passo é criar e treinar seu próprio modelo de reconhecimento de gestos.

1.  Acesse o site [Teachable Machine](https://teachablemachine.withgoogle.com/).
2.  Clique em **"Get Started"** e escolha um **"Image Project"**.
3.  Crie as classes para cada gesto que você quer reconhecer. Por exemplo:
    *   `Joinha` (👍)
    *   `Mão Aberta` (✋)
    *   `Fundo` (quando não há nenhum gesto)
4.  Para cada classe, use a opção **"Webcam"** para capturar várias imagens do seu gesto. Quanto mais imagens e variações (ângulos, iluminação), melhor será o resultado.
5.  Após capturar as imagens para todas as classes, clique em **"Train Model"**. Aguarde o treinamento ser concluído.
6.  Teste o modelo na própria página para ver se ele está funcionando como esperado.

## 2. Exportando o Modelo para Tensorflow.js

Com o modelo treinado, você precisa exportá-lo no formato correto para este projeto.

1.  Clique no botão **"Export Model"**.
2.  Na janela que abrir, selecione a aba **"Tensorflow.js"**.
3.  Clique em **"Download"** e aguarde o processo.
4.  Um arquivo `.zip` será baixado.

## 3. Configurando o Projeto

1.  Descompacte o arquivo `.zip` que você baixou. Dentro dele, você encontrará três arquivos:
    *   `model.json`
    *   `metadata.json`
    *   `model.weights.bin`
2.  **Copie esses três arquivos** para a pasta `model/` que está dentro do diretório deste projeto. Se a pasta não existir, crie-a.

A estrutura de pastas deve ficar assim:

```
/projeto-ia-gestos-offline
├── index.html
├── script.js
├── tutorial.md
├── libs/
│   ├── tf.min.js
│   └── teachablemachine-image.min.js
└── model/
    ├── model.json
    ├── metadata.json
    └── model.weights.bin
```

## 4. Executando o Projeto

Devido às políticas de segurança dos navegadores (CORS), você não pode simplesmente abrir o arquivo `index.html` diretamente do seu sistema de arquivos. Você precisa servi-lo a partir de um servidor web local.

### Usando Python (Recomendado)

1.  Abra um terminal ou prompt de comando na pasta raiz do projeto.
2.  Execute o comando: `python3 -m http.server` (ou `python -m SimpleHTTPServer` para Python 2).
3.  Abra seu navegador e acesse **`http://localhost:8000`**.

### Usando Node.js (se você tiver o `server.js`)

1.  Instale as dependências: `npm install express`
2.  Inicie o servidor: `node server.js`
3.  Abra seu navegador e acesse **`http://localhost:8000`**.

### Usando a extensão "Live Server" do VS Code

1.  Abra um terminal ou prompt de comando na pasta raiz do projeto.
2.  Execute o comando: `python3 -m http.server` (ou `python -m SimpleHTTPServer` para Python 2).
3.  Abra seu navegador e acesse **`http://localhost:8000`**.

### Usando a extensão "Live Server" do VS Code

1.  Instale a extensão "Live Server" no VS Code.
2.  Clique com o botão direito no arquivo `index.html` e selecione "Open with Live Server".

### Após iniciar o servidor:

1.  Permita o acesso à webcam quando o navegador solicitar.
2.  Clique no botão **"Iniciar"**.
3.  Uma mensagem de "Carregando..." aparecerá. Após alguns segundos, o vídeo da sua webcam e as predições de gestos aparecerão na tela.

Pronto! Agora você pode fazer os gestos que treinou e ver a IA reconhecendo-os em tempo real.