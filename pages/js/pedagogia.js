const URL = "../model/pedagogia/"; // Caminho ajustado para ser relativo à página HTML
let model, maxPredictions;
let currentTaskIndex = 0;
let successCount = 0;
let cameraManager, activeCameraElement;

// New global variable for camera flip setting
let shouldFlipCamera = false; // Default to no flip

// Function to update the flip setting based on UI
function updateFlipSetting() {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    shouldFlipCamera = flipCameraCheckbox ? flipCameraCheckbox.checked : false;
}

const TASKS = [
    { label: "OK", text: "Muito bem! Faça um sinal de OK 👍" },
    { label: "Coracao", text: "Que lindo! Faça um coração com as mãos 🫶" },
    { label: "Tchau", text: "Dê um tchauzinho 👋" },
    { label: "Paz", text: "Sinal de paz e amor ✌️" },
    { label: "Joinha", text: "Tudo certo? Faça um joinha! 👍" },
    { label: "Silencio", text: "Como pedimos silêncio? 🤫" },
    { label: "Comer", text: "Mostre o sinal para 'comer' 😋" },
    { label: "Dormir", text: "Qual o sinal para 'dormir'? 😴" }
];

async function startActivity() {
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

        await CameraManager.runCountdown(countdownDisplay, 5, 'A atividade começará em {s}...');

        document.getElementById("activity-area").style.display = "block";
        updateTask();
        window.requestAnimationFrame(loop);
        
    } catch (e) { // Adicionado console.error para depuração
        console.error("Erro ao iniciar a atividade pedagógica:", e);
        alert(`Erro ao iniciar a atividade: ${e.message}.`);
        location.reload();
    }
}

function updateTask() {
    if (currentTaskIndex >= TASKS.length) {
        showFinalCelebration();
        return;
    }
    const task = TASKS[currentTaskIndex];
    document.getElementById("instruction").innerText = task.text;
    document.getElementById("feedback").innerHTML = "";
    
    // Atualiza pontos de progresso
    const dots = document.querySelectorAll(".dot");
    dots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx < currentTaskIndex);
    });
}

async function loop() {
    if (currentTaskIndex >= TASKS.length) return;

    const targetLabel = TASKS[currentTaskIndex].label;
    let targetProb = 0;

    if (activeCameraElement) {
        if (cameraManager.webcam) cameraManager.webcam.update();
        const prediction = await model.predict(activeCameraElement);
        targetProb = getTargetProbability(prediction, targetLabel);
    }

    if (targetProb > 0.9) {
        handleSuccess();
    }

    window.requestAnimationFrame(loop);
}

function getTargetProbability(prediction, targetLabel) {
    for (let i = 0; i < prediction.length; i++) {
        if (prediction[i].className === targetLabel) {
            return prediction[i].probability;
        }
    }
    return 0;
}

let isProcessingSuccess = false;
async function handleSuccess() {
    if (isProcessingSuccess) return;
    isProcessingSuccess = true;

    const feedback = document.getElementById("feedback");
    feedback.innerHTML = '<div class="success-animation">🌟 PARABÉNS! 🌟</div>';
    
    // Pequeno delay para o aluno curtir a vitória
    await new Promise(r => setTimeout(r, 3000));
    
    currentTaskIndex++;
    isProcessingSuccess = false;
    updateTask();
}

function showFinalCelebration() {
    document.getElementById("activity-area").innerHTML = `
        <div class="instruction-box" style="background: #dcfce7; color: #166534;">🎉 VOCÊ TERMINOU TUDO! 🎉</div>
        <div style="font-size: 8rem;">🏆</div>
        <button onclick="location.href='/'" style="margin-top: 30px;">Voltar para o Menu</button>
    `;
}

// Add event listener for the flip camera checkbox
document.addEventListener('DOMContentLoaded', () => {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    if (flipCameraCheckbox) {
        flipCameraCheckbox.addEventListener('change', updateFlipSetting);
    }
});
