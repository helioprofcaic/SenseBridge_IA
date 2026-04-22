// Caminho para a pasta onde o modelo exportado do Teachable Machine está localizado.
const URL = "../model/geral/"; // Caminho ajustado para ser relativo à página HTML

// Limite mínimo de confiança (probabilidade) para exibir uma predição. (Ex: 0.8 = 80%)
const CONFIDENCE_THRESHOLD = 0.8;

// Variáveis globais para armazenar o modelo, a webcam e os contêineres de exibição.
let model, labelContainer, maxPredictions;

// Variáveis para o CameraManager
let cameraManager;
let activeCameraElement = null;
// New global variable for camera flip setting
let shouldFlipCamera = false; // Default to no flip

// Function to update the flip setting based on UI
function updateFlipSetting() {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    shouldFlipCamera = flipCameraCheckbox ? flipCameraCheckbox.checked : false;
}

// Função para inicializar o modelo e os elementos da UI (sem iniciar a câmera).
async function initModelAndUI() {
    const startButton = document.getElementById("start-recognition-button");
    const loadingMessage = document.getElementById("loading-message");
    const webcamContainer = document.getElementById("webcam-container");

    // Inicializa o CameraManager
    if (!cameraManager) {
        cameraManager = new CameraManager(webcamContainer, loadingMessage);
    }

    loadingMessage.innerText = "Carregando modelo...";
    loadingMessage.style.display = 'block';
    startButton.disabled = true; // Disable button until model is loaded

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    try {
        // Inicializa a lista de câmeras primeiro, pois não depende do modelo
        await refreshCameraList();

        // Add event listener for the flip camera checkbox
        const flipCameraCheckbox = document.getElementById('flipCamera');
        if (flipCameraCheckbox) {
            flipCameraCheckbox.addEventListener('change', updateFlipSetting);
            updateFlipSetting(); // Set initial value
        }
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();

        labelContainer = document.getElementById("label-container");
        labelContainer.innerHTML = ''; // Limpa antes de adicionar
        for (let i = 0; i < maxPredictions; i++) {
            labelContainer.appendChild(document.createElement("div"));
        }
        loadingMessage.style.display = 'none';
        startButton.disabled = false; 
    } catch (e) {
        console.error("Erro ao carregar o modelo:", e);
        loadingMessage.innerHTML = "<b>Modelo não encontrado ou inválido.</b><br>Se você ainda não treinou seu modelo, use a <a href='/pages/capture.html'>Ferramenta de Captura</a> primeiro.";
        loadingMessage.style.display = 'block';
        loadingMessage.style.color = 'orange';
        // Habilita o botão apenas para teste de câmera se desejar, ou mantém bloqueado
        // startButton.disabled = false; 
    }
}

// Função para listar as câmeras disponíveis
async function refreshCameraList() {
    const source = document.querySelector('input[name="cameraSource"]:checked').value;
    if (source === 'local') {
        const cameraSelect = document.getElementById('camera-select');
        await CameraManager.refreshCameraList(cameraSelect);
    }
}

// Nova função para iniciar o reconhecimento com base na fonte da câmera selecionada.
async function startRecognition() {
    const startButton = document.getElementById("start-recognition-button");
    const loadingMessage = document.getElementById("loading-message");
    const countdownDisplay = document.getElementById("countdown-display");

    startButton.disabled = true;

    try {
        const source = document.querySelector('input[name="cameraSource"]:checked').value;
        const deviceId = document.getElementById('camera-select').value;
        const droidCamIp = document.getElementById('droidcam-ip').value.trim();
        updateFlipSetting(); // Garante que a configuração de espelhamento está atualizada

        activeCameraElement = await cameraManager.start({ source, deviceId, droidCamIp, flip: shouldFlipCamera }, 300, 300);
        
        startButton.style.display = 'none';
        
        await CameraManager.runCountdown(countdownDisplay, 5, 'O reconhecimento começará em {s}...');

        window.requestAnimationFrame(loop);
    } catch (e) {
        console.error("Erro ao iniciar a câmera:", e);
        alert(`Erro ao iniciar câmera: ${e.message}`);
        startButton.disabled = false;
        loadingMessage.style.display = 'none';
    }
}

// Loop principal que roda a cada frame.
async function loop() {
    if (cameraManager.webcam) { // Se for webcam local, precisa de update
        cameraManager.webcam.update();
    }
    if (activeCameraElement) {
        await predict(activeCameraElement);
    }
    window.requestAnimationFrame(loop);
}

// Função que faz a predição do gesto.
async function predict(source) {
    // source pode ser a webcam (canvas) ou o droidCamImageElement (img)
    const prediction = await model.predict(source);
    for (let i = 0; i < maxPredictions; i++) {
        const classPrediction =
            prediction[i].className + ": " + prediction[i].probability.toFixed(2);
        labelContainer.childNodes[i].innerHTML = classPrediction;
    }
}

// Chamada inicial para carregar o modelo e configurar a UI
initModelAndUI();