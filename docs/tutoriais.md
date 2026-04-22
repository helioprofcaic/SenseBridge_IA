# 📖 Tutoriais de Uso - SenseBridge IA

Este guia ensina como operar a plataforma, desde a criação de novos gestos até o uso das aplicações pedagógicas.

## 1. Como Capturar Dados para Novos Gestos

Para ensinar a IA, precisamos de muitos exemplos em foto (frames).

1. No Dashboard, clique em **"Painel de Captura"**.
2. Escolha sua câmera e clique em **"Ativar Captura de Vídeo"**.
3. No campo **"Nome do Gesto"**, digite a classe (ex: `mao_aberta`).
4. Clique em **"▶ Gravar"** e mova sua mão em diferentes ângulos por cerca de 10-20 segundos.
5. Clique em **"■ Parar"**.
6. Repita para outros gestos.
7. Ao final, clique em **"Baixar Dataset Completo (.ZIP)"**.

## 2. Como Treinar o Modelo

O treinamento é feito no [Teachable Machine](https://teachablemachine.withgoogle.com/train/image).

1. Selecione **"Image Project"** -> **"Standard Image Model"**.
2. Para cada classe que você criou, clique em **"Upload"** e arraste as imagens da pasta correspondente no seu computador.
3. Clique em **"Train Model"** e aguarde.
4. Clique em **"Export Model"**, escolha a aba **"Tensorflow.js"** e clique em **"Download my model"**.

## 3. Como Instalar o Novo Modelo

1. Extraia o ZIP baixado.
2. Você terá 3 arquivos: `model.json`, `metadata.json` e `weights.bin`.
3. Mova esses 3 arquivos para a subpasta correta em `model/` no seu projeto:
   - Se for o jogo PPT, coloque em `model/game/`.
   - Se for o Espaço Inclusivo, coloque em `model/pedagogia/`.
   - Se for o genérico, coloque em `model/geral/`.

## 4. Como Usar o DroidCam (Câmera Virtual)

Para melhor qualidade e facilidade no auditório:

1. Instale o app DroidCam no celular e o Client no Windows.
2. Conecte via USB ou Wi-Fi.
3. No navegador, selecione **"Webcam Local / Virtual"**.
4. Procure por **"DroidCam Source"** na lista de câmeras.
5. Este método é o mais estável para capturar frames e treinar.
