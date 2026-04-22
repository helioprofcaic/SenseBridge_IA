// Caminho para a pasta onde o modelo exportado do Teachable Machine está localizado.
const URL = "../model/geral/";

// Limite mínimo de confiança (probabilidade) para exibir uma predição. (Ex: 0.8 = 80%)
const CONFIDENCE_THRESHOLD = 0.8;

// Variáveis globais para armazenar o modelo, a webcam e os contêineres de exibição.
let model, labelContainer, maxPredictions;

// New global variables for camera handling
let webcam; // tmImage.Webcam instance for local camera
let droidCamImageElement = null; // HTML image element for DroidCam stream
let predictionCanvas = null; // Canvas to draw frames from DroidCam for prediction
let isDroidCamActive = false; // Flag to indicate if DroidCam is in use
let currentDeviceId = null;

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
        loadingMessage.innerHTML = "<b>Modelo não encontrado ou inválido.</b><br>Se você ainda não treinou seu modelo, use a <a href='/capture'>Ferramenta de Captura</a> primeiro.";
        loadingMessage.style.display = 'block';
        loadingMessage.style.color = 'orange';
        // Habilita o botão apenas para teste de câmera se desejar, ou mantém bloqueado
        // startButton.disabled = false; 
    }
}

// Função para listar as câmeras disponíveis
async function refreshCameraList() {
    const cameraSelect = document.getElementById('camera-select');
    if (!cameraSelect) return;

    try {
        // Solicita permissão básica para obter os nomes (labels)
        await navigator.mediaDevices.getUserMedia({ video: true });
        const devices = await navigator.mediaDevices.enumerateDevices();
        
        cameraSelect.innerHTML = '';
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        videoDevices.forEach(device => {
            const option = document.createElement('option');
            option.value = device.deviceId;
            option.text = device.label || `Câmera ${cameraSelect.length + 1}`;
            cameraSelect.appendChild(option);
        });

        if (videoDevices.length === 0) {
            const option = document.createElement('option');
            option.text = 'Nenhuma câmera encontrada';
            cameraSelect.appendChild(option);
        }
    } catch (err) {
        console.error("Erro ao listar câmeras:", err);
    }
}

// Nova função para iniciar o reconhecimento com base na fonte da câmera selecionada.
async function startRecognition() {
    const startButton = document.getElementById("start-recognition-button");
    const loadingMessage = document.getElementById("loading-message");
    const webcamContainer = document.getElementById("webcam-container");
    const cameraSelect = document.getElementById('camera-select');

    startButton.disabled = true;
    loadingMessage.innerText = "Iniciando câmera...";
    loadingMessage.style.display = 'block';

    // Get the current flip setting
    updateFlipSetting();

    const cameraSource = document.querySelector('input[name="cameraSource"]:checked').value;

    // Limpa estados anteriores
    if (webcam) {
        await webcam.stop();
        webcam = null;
    }
    if (droidCamImageElement) {
        droidCamImageElement.src = "";
        droidCamImageElement.remove();
        droidCamImageElement = null;
    }
    webcamContainer.innerHTML = '';

    if (cameraSource === 'droidcam') {
        isDroidCamActive = true;
        const droidCamIp = document.getElementById('droidcam-ip').value.trim();
        if (!droidCamIp) {
            alert('Por favor, insira o IP do DroidCam.');
            startButton.disabled = false;
            loadingMessage.style.display = 'none';
            return;
        }

        // Para MJPEG (DroidCam IP), uma <img> funciona melhor que <video> em muitos browsers
        droidCamImageElement = new Image();
        droidCamImageElement.width = 300;
        droidCamImageElement.height = 300;
        if (shouldFlipCamera) {
            droidCamImageElement.style.transform = 'scaleX(-1)'; // Apply flip if enabled
        }
        
        // Adiciona ao container
        webcamContainer.appendChild(droidCamImageElement);

        // Define a URL do stream
        const streamUrl = `http://${droidCamIp}/video`;
        droidCamImageElement.src = streamUrl;

        droidCamImageElement.onload = () => {
            loadingMessage.style.display = 'none';
            startButton.style.display = 'none';
            window.requestAnimationFrame(loop);
        };

        droidCamImageElement.onerror = () => {
            console.error("Erro ao carregar stream do DroidCam IP.");
            alert("Não foi possível conectar ao DroidCam via IP. Verifique o endereço e se o app está aberto no celular.");
            startButton.disabled = false;
            loadingMessage.style.display = 'none';
            isDroidCamActive = false;
        };

    } else {
        // Check if a camera is selected
        if (!cameraSelect.value) {
            alert('Por favor, selecione uma câmera.');
            startButton.disabled = false;
            loadingMessage.style.display = 'none';
            return;
        }

        // Request camera permission if not already granted
        await navigator.mediaDevices.getUserMedia({ video: true });

        isDroidCamActive = false;
        const selectedDeviceId = cameraSelect.value;
        
        try {
            loadingMessage.style.display = 'block'; // Ensure loading message is visible during setup
            // Use the shouldFlipCamera variable
            webcam = new tmImage.Webcam(300, 300, shouldFlipCamera);
            
            // Passamos o deviceId selecionado
            await webcam.setup({ deviceId: selectedDeviceId }); 
            await webcam.play();

            loadingMessage.style.display = 'none'; // Hide loading after setup
            webcamContainer.appendChild(webcam.canvas);
            startButton.style.display = 'none';

            // Countdown before starting the recognition loop
            const countdownDisplay = document.getElementById("countdown-display"); // Assuming this element exists in HTML
            countdownDisplay.style.display = "block";
            for (let i = 5; i > 0; i--) {
                countdownDisplay.innerText = `O reconhecimento começará em ${i}...`;
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            countdownDisplay.innerText = "VAI!";
            await new Promise(resolve => setTimeout(resolve, 1000)); // Show "VAI!" for 1 second
            countdownDisplay.style.display = "none";

            // The webcamContainer is already visible, no need to show it again.

            window.requestAnimationFrame(loop);
        } catch (e) {
            console.error("Erro ao iniciar a webcam:", e);
            alert("Erro ao acessar a câmera selecionada. Verifique as permissões.");
            startButton.disabled = false;
            loadingMessage.style.display = 'none';
        }
        startButton.style.display = 'block'; // Show start button again if there was an error
    }
}

// Loop principal que roda a cada frame.
async function loop() {
    if (webcam) {
        webcam.update();
        await predict(webcam.canvas);
    } else if (isDroidCamActive && droidCamImageElement) {
        await predict(droidCamImageElement);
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