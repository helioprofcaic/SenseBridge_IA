const URL = "../model/transito/"; // Caminho ajustado para ser relativo à página HTML
let model, maxPredictions;
let currentStep = 0;
let cameraManager, activeCameraElement;

// New global variable for camera flip setting
let shouldFlipCamera = false; // Default to no flip

// Function to update the flip setting based on UI
function updateFlipSetting() {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    shouldFlipCamera = flipCameraCheckbox ? flipCameraCheckbox.checked : false;
}

const QUESTIONS = [
    { icon: "🛑", text: "Qual sinal o guarda faz para PARAR?", label: "Parar" },
    { icon: "➡️", text: "Qual sinal indica para SEGUIR ADIANTE?", label: "Siga" },
    { icon: "⚠️", text: "Mostre que você entendeu o sinal de ATENÇÃO!", label: "Atencao" },
    { icon: "🚲", text: "Sinal de mão para dobrar à ESQUERDA?", label: "Esquerda" }
];

async function startTrafficQuiz() {
    document.getElementById("loading").style.display = "block";
    document.getElementById("setup").style.display = "none";
    const webcamContainer = document.getElementById("webcam-container");
    const countdownDisplay = document.getElementById("countdown-display");

    if (!cameraManager) {
        cameraManager = new CameraManager(webcamContainer, document.getElementById("loading"));
    }

    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";
        model = await tmImage.load(modelURL, metadataURL);
        
        const source = document.querySelector('input[name="cameraSource"]:checked').value;
        const deviceId = document.getElementById("camera-select").value;
        const droidCamIp = document.getElementById('droidcam-ip').value.trim();
        updateFlipSetting();

        activeCameraElement = await cameraManager.start({ source, deviceId, droidCamIp, flip: shouldFlipCamera }, 300, 300);

        await CameraManager.runCountdown(countdownDisplay, 5, 'O quiz começará em {s}...');

        document.getElementById("quiz-area").style.display = "flex";
        nextQuestion();
        window.requestAnimationFrame(loop);
        
    } catch (e) { // Adicionado console.error para depuração
        console.error("Erro ao iniciar o módulo de trânsito:", e);
        alert(`Erro ao iniciar o módulo de trânsito: ${e.message}.`);
        location.reload();
    }
}

function nextQuestion() {
    if (currentStep >= QUESTIONS.length) {
        finishQuiz();
        return;
    }
    const q = QUESTIONS[currentStep];
    document.getElementById("sign-icon").innerText = q.icon;
    document.getElementById("question-text").innerText = q.text;
    document.getElementById("progress-fill").style.width = `${(currentStep / QUESTIONS.length) * 100}%`;
    document.getElementById("status-msg").innerText = "Mostre o sinal...";
    document.getElementById("status-msg").style.color = "#facc15";
}

async function loop() {
    if (currentStep >= QUESTIONS.length) return;

    const targetLabel = QUESTIONS[currentStep].label;
    let prob = 0;

    if (activeCameraElement) {
        if (cameraManager.webcam) cameraManager.webcam.update();
        const prediction = await model.predict(activeCameraElement);
        prob = getTargetProb(prediction, targetLabel);
    }

    if (prob > 0.9) {
        document.getElementById("status-msg").innerText = "CORRETO! 🚦";
        document.getElementById("status-msg").style.color = "#22c55e";
        
        // Espera um pouco antes da próxima pergunta
        if (!window.isNexting) {
            window.isNexting = true;
            setTimeout(() => {
                currentStep++;
                nextQuestion();
                window.isNexting = false;
            }, 2000);
        }
    }

    window.requestAnimationFrame(loop);
}

function getTargetProb(prediction, targetLabel) {
    for (let i = 0; i < prediction.length; i++) {
        if (prediction[i].className === targetLabel) {
            return prediction[i].probability;
        }
    }
    return 0;
}

function finishQuiz() {
    document.getElementById("progress-fill").style.width = "100%";
    document.getElementById("quiz-area").innerHTML = `
        <div class="sign-image" style="border-color: #22c55e;">✅</div>
        <h2>PARABÉNS, MOTORISTA!</h2>
        <p>Você conhece bem os sinais de trânsito.</p>
        <button onclick="location.href='/'" style="margin-top: 20px;">Voltar ao Dashboard</button>
    `;
}

// Add event listener for the flip camera checkbox
document.addEventListener('DOMContentLoaded', () => {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    if (flipCameraCheckbox) {
        flipCameraCheckbox.addEventListener('change', updateFlipSetting);
    }
});
