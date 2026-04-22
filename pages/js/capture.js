let WEBCAM_WIDTH = 400;
let WEBCAM_HEIGHT = 400;
let FRAMES_PER_SECOND = 10; // Captura 10 frames por segundo
 
let isCapturing = false;
let captureInterval;
let dataset = {}; // Estrutura: { className: [imageData, imageData, ...] }
let isDroidCamActive = false;

// New global variable for camera flip setting
let shouldFlipCamera = false; // Default to no flip
const webcamContainer = document.getElementById('webcam-container');
const classNameInput = document.getElementById('className');
const startCaptureBtn = document.getElementById('startCapture');
const stopCaptureBtn = document.getElementById('stopCapture');
const downloadBtn = document.getElementById('download');
const logDiv = document.getElementById('log');
const cameraSelect = document.getElementById('camera-select');
const initCameraBtn = document.getElementById('initCamera');
const loadingMessage = document.getElementById('loading-message');
const countdownDisplay = document.getElementById('loading-message'); // Reutilizando o elemento

const thumbnailsContainer = document.getElementById('thumbnails-container');
const cameraManager = new CameraManager(webcamContainer, loadingMessage);
let activeCameraElement = null;

async function refreshCameraList() {
    const source = document.querySelector('input[name="cameraSource"]:checked').value;
    if (source === 'droidcam' || source === 'bridge') {
        return;
    }
    await CameraManager.refreshCameraList(cameraSelect);
}

async function initCamera() {
    // Atualiza as configurações com os valores da UI
    WEBCAM_WIDTH = parseInt(document.getElementById('width-input').value, 10);
    WEBCAM_HEIGHT = parseInt(document.getElementById('height-input').value, 10);
    FRAMES_PER_SECOND = parseInt(document.getElementById('fps-input').value, 10);

    initCameraBtn.disabled = true;
    try {
        const source = document.querySelector('input[name="cameraSource"]:checked').value;
        const deviceId = cameraSelect.value;
        const droidCamIp = document.getElementById('droidcam-ip').value.trim();
        const flip = false; // A captura não deve ser espelhada para consistência do dataset

        activeCameraElement = await cameraManager.start({ source, deviceId, droidCamIp, flip }, WEBCAM_WIDTH, WEBCAM_HEIGHT);
        isDroidCamActive = cameraManager.isDroidCamActive;
        
        log('Câmera iniciada. Digite o nome do gesto e inicie a captura.');
        startCaptureBtn.disabled = false;
    } catch (e) {
        log(`Erro ao iniciar câmera: ${e.message}`);
        alert(`Erro ao iniciar câmera: ${e.message}`);
        initCameraBtn.disabled = false;
        loadingMessage.style.display = 'none';
    }
}

function log(message) {
    logDiv.innerText = message;
    console.log(message);
}

async function startCapture() {
    const className = classNameInput.value.trim();
    if (!className) {
        alert('Por favor, digite um nome para o gesto.');
        return;
    }

    if (!dataset[className]) {
        dataset[className] = [];
        createThumbnailGroup(className);
    }

    isCapturing = true;
    startCaptureBtn.disabled = true;
    stopCaptureBtn.disabled = false;
    classNameInput.disabled = true;
    downloadBtn.disabled = true;
    initCameraBtn.disabled = true;

    // Countdown before starting capture
    await CameraManager.runCountdown(countdownDisplay, 5, 'A captura começará em {s} segundos...');

    log(`Capturando frames para a classe: "${className}"...`);

    captureInterval = setInterval(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = WEBCAM_WIDTH;
        canvas.height = WEBCAM_HEIGHT;
        const context = canvas.getContext('2d');

        const source = activeCameraElement;
        context.drawImage(source, 0, 0, WEBCAM_WIDTH, WEBCAM_HEIGHT);

        try {
            // Usando Promise para poder usar async/await com toBlob
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            if (blob) {
                 dataset[className].push(blob);
                 addThumbnail(className, blob);
            } else {
                // Se o blob for nulo, é um erro de CORS
                throw new Error('SecurityError: The operation is insecure.');
            }
        } catch (e) {
            console.error("Erro de segurança (CORS) ao capturar frame:", e);
            log("ERRO: O navegador bloqueou a captura de frames por segurança (CORS).");
            stopCapture();
            alert("Erro de Segurança (CORS): O navegador não permite salvar frames de um stream de IP direto. \n\nSolução: Use a opção 'Smart Connect / Ponte'.");
        }

    }, 1000 / FRAMES_PER_SECOND);
}

function stopCapture() {
    isCapturing = false;
    clearInterval(captureInterval);

    const className = classNameInput.value.trim();
    const frameCount = dataset[className] ? dataset[className].length : 0; // Recalcula para garantir

    log(`Captura para "${className}" finalizada. Total: ${frameCount} frames.`);

    startCaptureBtn.disabled = false;
    stopCaptureBtn.disabled = true;
    classNameInput.disabled = false;
    downloadBtn.disabled = false;
    initCameraBtn.disabled = false;
}

function createThumbnailGroup(className) {
    const groupDiv = document.createElement('div');
    groupDiv.className = 'thumbnail-group';
    groupDiv.id = `thumbnail-group-${className}`;

    const title = document.createElement('h5');
    title.innerText = `Gesto: ${className}`;
    const counter = document.createElement('span');
    counter.id = `counter-${className}`;
    counter.innerText = ' (0 frames)';
    title.appendChild(counter);

    const listDiv = document.createElement('div');
    listDiv.className = 'thumbnail-list';
    listDiv.id = `thumbnail-list-${className}`;

    groupDiv.appendChild(title);
    groupDiv.appendChild(listDiv);
    thumbnailsContainer.appendChild(groupDiv);
}

function addThumbnail(className, blob) {
    const listDiv = document.getElementById(`thumbnail-list-${className}`);
    const img = document.createElement('img');
    img.src = URL.createObjectURL(blob);
    img.style.width = '50px';
    listDiv.appendChild(img);
    document.getElementById(`counter-${className}`).innerText = ` (${dataset[className].length} frames)`;
}

async function downloadDataset() {
    log('Preparando o arquivo .zip para download...');
    const zip = new JSZip();

    Object.keys(dataset).forEach(className => {
        const classFolder = zip.folder(className);
        const frames = dataset[className];

        frames.forEach((frameData, index) => {
            const frameName = `frame_${String(index + 1).padStart(3, '0')}.png`;
            classFolder.file(frameName, frameData);
        });
    });

    zip.generateAsync({ type: 'blob' }).then((content) => {
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gesture_dataset.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        log('Download iniciado!');
    });
}

// Event Listeners
startCaptureBtn.addEventListener('click', startCapture);
stopCaptureBtn.addEventListener('click', stopCapture);
downloadBtn.addEventListener('click', downloadDataset);
initCameraBtn.addEventListener('click', initCamera);

// Inicia lista de câmeras
refreshCameraList();