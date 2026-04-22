const URL = "../model/game/"; // Caminho ajustado para ser relativo à página HTML
let model, maxPredictions;
let playerScore = 0;
let aiScore = 0;
let cameraManager;
let gameLoopId;
let activeCameraElement = null;

// New global variable for camera flip setting
let shouldFlipCamera = false; // Default to no flip

// Function to update the flip setting based on UI
function updateFlipSetting() {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    shouldFlipCamera = flipCameraCheckbox ? flipCameraCheckbox.checked : false;
}

const GESTURES = {
    "Pedra": "✊",
    "Papel": "✋",
    "Tesoura": "✌️",
    "Nada": "❔"
};

async function startGame() {
    const loading = document.getElementById("loading-message");
    const webcamContainer = document.getElementById("webcam-container");
    const countdownDisplay = document.getElementById("countdown-display");

    if (!cameraManager) {
        cameraManager = new CameraManager(webcamContainer, loading);
    }

    loading.style.display = "block";
    
    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        
        const source = document.querySelector('input[name="cameraSource"]:checked').value;
        const deviceId = document.getElementById("camera-select").value;
        const droidCamIp = document.getElementById('droidcam-ip').value.trim();
        updateFlipSetting();

        activeCameraElement = await cameraManager.start({ source, deviceId, droidCamIp, flip: shouldFlipCamera }, 300, 300);

        document.getElementById("setup-area").style.display = "none";
        
        await CameraManager.runCountdown(countdownDisplay, 5, 'O jogo começará em {s}...');

        document.getElementById("game-area").style.display = "block";
        gameLoopId = window.requestAnimationFrame(loop);
        
    } catch (e) {
        console.error("Erro ao iniciar o jogo:", e); // Adicionado console.error para depuração
        alert(`Erro ao iniciar o jogo: ${e.message}. Verifique também se o modelo está treinado com 'Pedra', 'Papel' e 'Tesoura'.`);
        loading.style.display = "none";
        document.getElementById("setup-area").style.display = "block"; // Show setup again on error
    }
}

async function loop() {
    if (cameraManager.webcam) {
        cameraManager.webcam.update();
    }
     if (activeCameraElement) {
        const prediction = await model.predict(activeCameraElement);
        processPrediction(prediction);
    }
    gameLoopId = window.requestAnimationFrame(loop);
}

function processPrediction(prediction) {
    let bestProb = 0;
    let bestName = "";
    for(let i=0; i<maxPredictions; i++) {
        if(prediction[i].probability > bestProb) {
            bestProb = prediction[i].probability;
            bestName = prediction[i].className;
        }
    }

    if(bestProb > 0.85) {
        document.getElementById("player-gesture").innerText = bestName;
        window.currentGesture = bestName;
    } else {
        document.getElementById("player-gesture").innerText = "Sinal incerto...";
        window.currentGesture = null;
    }
}

async function playRound() {
    const btn = document.getElementById("round-btn");
    const countDiv = document.getElementById("countdown-display");
    const resultDiv = document.getElementById("result");
    const aiSymbolDiv = document.getElementById("ai-symbol");
    
    // Pausa o loop de predição contínua
    window.cancelAnimationFrame(gameLoopId);

    btn.disabled = true;
    resultDiv.innerText = "Prepare o sinal...";
    aiSymbolDiv.innerText = "❔";

    // Contagem regressiva
    const chant = ["Pedra", "Papel", "Tesoura"];
    for (const move of chant) {
        countDiv.innerText = move;
        await new Promise(r => setTimeout(r, 800));
    }
    countDiv.innerText = "JÁ!";
    await new Promise(r => setTimeout(r, 300)); // Pequena pausa para reação
    
    // Captura o gesto do jogador no exato momento
    const prediction = await model.predict(activeCameraElement);
    processPrediction(prediction); // Atualiza window.currentGesture
    const playerChoice = window.currentGesture;

    // Escolha da IA
    const keys = Object.keys(GESTURES);
    // Remove "Nada" das opções da IA
    const aiChoices = keys.filter(k => k !== "Nada");
    const aiChoice = aiChoices[Math.floor(Math.random() * aiChoices.length)];
    aiSymbolDiv.innerText = GESTURES[aiChoice];
    
    if(!playerChoice || !GESTURES[playerChoice]) {
        resultDiv.innerText = "Não detectei seu sinal! Tente de novo.";
    } else {
        const result = determineWinner(playerChoice, aiChoice);
        if(result === "win") {
            playerScore++;
            resultDiv.innerText = `Você ganhou! ${playerChoice} vence ${aiChoice}`;
            resultDiv.style.color = "#10b981";
        } else if(result === "lose") {
            aiScore++;
            resultDiv.innerText = `IA ganhou! ${aiChoice} vence ${playerChoice}`;
            resultDiv.style.color = "#ef4444";
        } else {
            resultDiv.innerText = "Empate!";
            resultDiv.style.color = "white";
        }
        
        document.getElementById("p-score").innerText = playerScore;
        document.getElementById("a-score").innerText = aiScore;
    }

    setTimeout(() => {
        countDiv.innerText = "";
        btn.disabled = false;
        btn.innerText = "PRÓXIMA RODADA";

        // Retoma o loop de predição contínua
        gameLoopId = window.requestAnimationFrame(loop);
    }, 2000);
}

function determineWinner(p, a) {
    if(p === a) return "tie";
    if( (p === "Pedra" && a === "Tesoura") || 
        (p === "Papel" && a === "Pedra") || 
        (p === "Tesoura" && a === "Papel") ) {
        return "win";
    }
    return "lose";
}

async function refreshCameraList() {
    const select = document.getElementById("camera-select");
    const source = document.querySelector('input[name="cameraSource"]:checked').value;
    if (source === 'local') {
        await CameraManager.refreshCameraList(select);
    }
}

refreshCameraList();

// Add event listener for the flip camera checkbox
document.addEventListener('DOMContentLoaded', () => {
    const flipCameraCheckbox = document.getElementById('flipCamera');
    if (flipCameraCheckbox) {
        flipCameraCheckbox.addEventListener('change', updateFlipSetting);
    }
});
