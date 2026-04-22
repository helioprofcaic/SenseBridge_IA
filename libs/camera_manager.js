/**
 * @license
 * Copyright 2024 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */

/**
 * Classe para gerenciar a seleção e inicialização da câmera.
 */
class CameraManager {
    /**
     * @param {HTMLElement} webcamContainer - O contêiner onde o vídeo será exibido.
     * @param {HTMLElement} loadingMessage - O elemento para exibir mensagens de carregamento.
     */
    constructor(webcamContainer, loadingMessage) {
        this.webcamContainer = webcamContainer;
        this.loadingMessage = loadingMessage;
        this.webcam = null;
        this.droidCamImageElement = null;
        this.activeCameraElement = null;
        this.isDroidCamActive = false;
    }

    /**
     * Limpa qualquer stream de câmera anterior.
     */
    async cleanup() {
        if (this.webcam) {
            await this.webcam.stop();
            this.webcam = null;
        }
        if (this.droidCamImageElement) {
            this.droidCamImageElement.src = "";
            this.droidCamImageElement.remove();
            this.droidCamImageElement = null;
        }
        this.webcamContainer.innerHTML = '';
        this.activeCameraElement = null;
    }

    /**
     * Inicia a câmera com base na seleção do usuário.
     * @param {object} options - Opções de configuração.
     * @param {string} options.source - 'local', 'droidcam', ou 'bridge'.
     * @param {string} options.deviceId - ID do dispositivo para webcam local.
     * @param {string} options.droidCamIp - Endereço IP para DroidCam.
     * @param {boolean} options.flip - Se deve espelhar a câmera.
     * @param {number} width - Largura do vídeo.
     * @param {number} height - Altura do vídeo.
     * @returns {Promise<HTMLElement>} O elemento da câmera (canvas ou img).
     */
    async start(options, width = 300, height = 300) {
        await this.cleanup();

        this.loadingMessage.style.display = 'block';
        this.loadingMessage.innerText = "Iniciando câmera...";

        const { source, deviceId, droidCamIp, flip } = options;

        if (source === 'bridge' || source === 'droidcam') {
            return this._startDroidCam(source, droidCamIp, flip, width, height);
        } else {
            return this._startLocalWebcam(deviceId, flip, width, height);
        }
    }

    /**
     * Inicia o stream do DroidCam ou da Ponte.
     * @private
     */
    _startDroidCam(source, ip, flip, width, height) {
        return new Promise((resolve, reject) => {
            this.isDroidCamActive = true;
            let finalIp = ip;
            if (source === 'bridge') {
                finalIp = "localhost:5000";
            }

            if (!finalIp) {
                this.loadingMessage.style.display = 'none';
                reject(new Error('Por favor, insira o IP do DroidCam.'));
                return;
            }

            this.droidCamImageElement = new Image();
            this.droidCamImageElement.crossOrigin = "anonymous";
            this.droidCamImageElement.width = width;
            this.droidCamImageElement.height = height;
            if (flip) {
                this.droidCamImageElement.style.transform = 'scaleX(-1)';
            }
            this.webcamContainer.appendChild(this.droidCamImageElement);

            let streamUrl = `http://${finalIp}/video`;
            if (finalIp.includes('localhost:5000') || finalIp.includes('127.0.0.1:5000')) {
                streamUrl = `http://${finalIp}/video_feed`;
            }
            this.droidCamImageElement.src = streamUrl + "?t=" + new Date().getTime();

            this.droidCamImageElement.onload = () => {
                this.loadingMessage.style.display = 'none';
                this.activeCameraElement = this.droidCamImageElement;
                resolve(this.activeCameraElement);
            };

            this.droidCamImageElement.onerror = () => {
                this.loadingMessage.style.display = 'none';
                reject(new Error("Não foi possível conectar ao DroidCam. Verifique o IP e a conexão de rede."));
            };
        });
    }

    /**
     * Inicia a webcam local.
     * @private
     */
    async _startLocalWebcam(deviceId, flip, width, height) {
        this.isDroidCamActive = false;
        if (!deviceId) {
            this.loadingMessage.style.display = 'none';
            throw new Error('Por favor, selecione uma câmera.');
        }

        try {
            this.webcam = new tmImage.Webcam(width, height, flip);
            await this.webcam.setup({ deviceId });
            await this.webcam.play();
            this.webcamContainer.appendChild(this.webcam.canvas);
            this.loadingMessage.style.display = 'none';
            this.activeCameraElement = this.webcam.canvas;
            return this.activeCameraElement;
        } catch (e) {
            this.loadingMessage.style.display = 'none';
            console.error("Erro ao iniciar a webcam local:", e);
            throw new Error("Erro ao acessar a câmera. Verifique se ela não está em uso e se as permissões foram concedidas.");
        }
    }

    /**
     * Exibe uma contagem regressiva na tela.
     * @param {HTMLElement} countdownElement - O elemento para exibir a contagem.
     * @param {number} seconds - Duração da contagem em segundos.
     * @param {string} messageTemplate - Template da mensagem (ex: "Começando em {s}...").
     */
    static async runCountdown(countdownElement, seconds, messageTemplate) {
        countdownElement.style.display = 'block';
        for (let i = seconds; i > 0; i--) {
            countdownElement.innerText = messageTemplate.replace('{s}', i);
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        countdownElement.innerText = "VAI!";
        await new Promise(resolve => setTimeout(resolve, 1000));
        countdownElement.style.display = 'none';
    }

    /**
     * Preenche a lista de câmeras disponíveis.
     * @param {HTMLSelectElement} selectElement - O elemento <select> para preencher.
     */
    static async refreshCameraList(selectElement) {
        if (!selectElement) return;

        try {
            await navigator.mediaDevices.getUserMedia({ video: true });
            const devices = await navigator.mediaDevices.enumerateDevices();
            selectElement.innerHTML = '';
            const videoDevices = devices.filter(device => device.kind === 'videoinput');

            videoDevices.forEach(device => {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.text = device.label || `Câmera ${selectElement.length + 1}`;
                selectElement.appendChild(option);
            });

            if (videoDevices.length === 0) {
                const option = document.createElement('option');
                option.text = 'Nenhuma câmera encontrada';
                selectElement.appendChild(option);
            }
        } catch (err) {
            console.error("Erro ao listar câmeras:", err);
            alert("Erro ao listar câmeras: " + err.name + ". Verifique se a câmera está conectada e não está em uso por outro aplicativo.");
        }
    }
}