// Check for restart console log on load
window.onload = () => {
    if(sessionStorage.getItem('restarted')) {
        console.log("%c Aww u had to start again but don't give up! You got this! 💖", "color: #ff4757; font-size: 16px; font-weight: bold; background: #fff0f5; padding: 10px; border-radius: 5px;");
        sessionStorage.removeItem('restarted');
    }
};

// DOM Elements
const introContainer = document.getElementById('intro-container');
const introMsg = document.getElementById('intro-msg');
const introBtn = document.getElementById('intro-btn');
const gameContainer = document.getElementById('game-container');
const interactionArea = document.getElementById('interaction-area');
const gift = document.getElementById('gift');
const linkingText = document.getElementById('linking-text');
const timerContainer = document.getElementById('timer-container');
const timeDisplay = document.getElementById('time-display');
const aprilFool = document.getElementById('april-fool');
const rageContainer = document.getElementById('rage-container');
const rageTarget = document.getElementById('rage-target');
const smoochEmoji = document.getElementById('smooch-emoji');

// Game State
let currentStage = 0;
let scale = 1.0;
let timerInterval;
let timeLeft = 150; // 2.5 mins total
let gameActive = false;
let rageInterval;
let introStep = 0;
let stages = [];

// --- Expanded Question Pools ---
const neetPool = [
    { q: "In human females, meiosis-II is not completed until?", options: ["Uterine implantation", "Birth", "Puberty", "Fertilization"], answer: "Fertilization" },
    { q: "The QRS complex in a standard ECG represents:", options: ["Repolarisation of auricles", "Depolarisation of auricles", "Depolarisation of ventricles", "Repolarisation of ventricles"], answer: "Depolarisation of ventricles" },
    { q: "Which of the following is a naturally occurring growth inhibitor?", options: ["IAA", "ABA", "NAA", "GA3"], answer: "ABA" },
    { q: "The water potential of pure water is:", options: ["Less than zero", "More than zero but less than one", "More than one", "Zero"], answer: "Zero" }
];

const fluidPool = [
    { q: "Water flows through a pipe that tapers from a diameter of 200mm to 100mm . If the velocity at the 200mm section is 2 m/s , what is the velocity at the 100mm section?", options: ["1", "4", "8", "16"], answer: "8" },
    { q: "A hydraulic press has a small piston of 2 cm² and a large one of 10 cm². If 10N is applied to the small one, what force is exerted by the large one?", options: ["20 N", "50 N", "100 N", "5 N"], answer: "50 N" },
    { q: "A car, initially at rest, accelerates uniformly and covers a distance d in seconds. If the car covers a distance of 4d in the same amount of time in a second trial, what is the ratio of its acceleration in the second trial to the first trial?", options: ["2 : 1", "4 : 1", "8 : 1", "16 : 1"], answer: "4 : 1" }
];

const mathPool = [
    { q: "If you have 3 different shirts and 4 different pairs of jeans, how many unique outfits can you make?", options: ["7", "12", "64", "81"], answer: "12" },
    { q: "If you flip a coin 5 times, how many different outcomes (sequences of heads and tails) are possible?", options: ["10", "5", "32", "16"], answer: "32" },
    { q: "One card is drawn from a standard deck of 52 cards. What is the probability of drawing a face card (Jack, Queen, King)??", options: ["1/52", "1/13", "4/52", "3/13"], answer: "3/13" }
];

const vetPool = [
    { q: "What is the anatomical term for the 'true stomach' of a ruminant?", options: ["Rumen", "Reticulum", "Omasum", "Abomasum"], answer: "Abomasum" },
    { q: "Which bone is equivalent to the human heel bone in a dog?", options: ["Talus", "Calcaneus", "Navicular", "Cuboid"], answer: "Calcaneus" },
    { q: "In the avian digestive system, what organ is responsible for mechanically grinding food?", options: ["Crop", "Proventriculus", "Gizzard", "Cloaca"], answer: "Gizzard" },
    { q: "What is the approximate gestation period of a domestic dog?", options: ["45 days", "63 days", "80 days", "115 days"], answer: "63 days" }
];

function getRandomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateStages() {
    return [
        { type: 'clicker', required: 15, msg: "Tear off the wrapping paper! (Tap fast!)", link: "Let's see how much you want this gift..." },
        { type: 'quiz', data: getRandomItem(neetPool), link: "Good job! But the inner box is locked..." },
        { type: 'quiz', data: getRandomItem(fluidPool), link: "Oof, survived biology. Now do some physics!" },
        { type: 'quiz', data: getRandomItem(mathPool), link: "Physics done. Can you even count though?" },
        { type: 'quiz', data: getRandomItem(vetPool), link: "Okay, smartypants. Let's test your current degree." },
        { type: 'cute', q: "What am I to u? ✨", answer: "My bbg", link: "Almost there! Time for the most important question..." },
        { type: 'ragebait', required: 5, msg: "The core is squirming! Catch it 5 times!", link: "The final layer! Don't let it escape!" }
    ];
}

// --- Intro Logic ---
function nextIntro() {
    if (introStep === 0) {
        introMsg.innerHTML = "But... to unwrap something so precious, you need to put in a little effort!😈";
        introBtn.innerText = "Bring it on.";
        introStep++;
    } else {
        introContainer.style.display = 'none';
        gameContainer.style.display = 'block';
        stages = generateStages();
        startTimer();
        loadStage();
    }
}

// --- Timer Logic ---
function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function startTimer() {
    gameActive = true;
    timerContainer.style.display = 'block';
    timerInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.innerText = formatTime(timeLeft);
        
        // Timer Warning Trigger
        if (timeLeft === 30) {
            timerContainer.classList.add('timer-warning');
            linkingText.innerText = "HURRY! If time runs out, you start from the beginning!";
            linkingText.style.color = "#ff4757";
            linkingText.style.fontWeight = "bold";
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            sessionStorage.setItem('restarted', 'true');
            alert("Time's up! You took too long. Back to the start!");
            location.reload(); 
        }
    }, 1000);
}

// --- Stage Engine ---
function loadStage() {
    if (currentStage >= stages.length) {
        showAprilFool();
        return;
    }

    const stage = stages[currentStage];
    interactionArea.innerHTML = '';
    interactionArea.className = ''; 
    rageContainer.style.display = 'none';
    gift.style.display = 'inline-block';
    gift.style.transform = `scale(${scale})`;
    
    // Don't override the urgent warning if time is low
    if(timeLeft > 30) {
        linkingText.innerText = stage.link;
    }

    if (stage.type === 'clicker') {
        let clicks = 0;
        interactionArea.innerHTML = `<div class="question-text">${stage.msg}</div><div id="counter" style="font-weight:bold; font-size: 20px;">0 / ${stage.required}</div>`;
        
        const clickHandler = (e) => {
            e.preventDefault();
            clicks++;
            document.getElementById('counter').innerText = `${clicks} / ${stage.required}`;
            gift.classList.remove('shake'); void gift.offsetWidth; gift.classList.add('shake');
            if (clicks >= stage.required) {
                gift.removeEventListener('touchstart', clickHandler);
                gift.removeEventListener('mousedown', clickHandler);
                advanceStage();
            }
        };
        gift.addEventListener('touchstart', clickHandler, {passive: false});
        gift.addEventListener('mousedown', clickHandler);

    } else if (stage.type === 'quiz') {
        let html = `<div class="question-text">${stage.data.q}</div><div class="options-grid">`;
        stage.data.options.forEach(opt => {
            html += `<button class="option-btn" onclick="checkAnswer(this, '${opt}', '${stage.data.answer}')">${opt}</button>`;
        });
        html += `</div>`;
        interactionArea.innerHTML = html;

    } else if (stage.type === 'cute') {
        interactionArea.classList.add('cute-stage');
        interactionArea.innerHTML = `
            <div class="question-text cute-q">${stage.q}</div>
            <input type="text" id="text-input" class="cute-input" placeholder="Type here..." autocomplete="off">
            <button id="submit-btn" class="cute-btn" onclick="checkCuteAnswer('${stage.answer}')">Tell me 🥺</button>
        `;
    } else if (stage.type === 'ragebait') {
        interactionArea.innerHTML = `
            <div class="question-text">${stage.msg}</div>
            <div id="rage-score" style="font-weight:bold; font-size: 18px; color: #ff4757;">Caught: 0 / ${stage.required}</div>
            <button class="give-up-btn" onclick="triggerGiveUp()">I give up 🏳️</button>
        `;
        gift.style.display = 'none';
        rageContainer.style.display = 'block';
        startRagebait(stage.required);
    }
}

function advanceStage() {
    currentStage++;
    scale = Math.max(0.3, scale - 0.12);
    loadStage();
}

function showAprilFool() {
    clearInterval(timerInterval);
    gameContainer.style.display = 'none';
    timerContainer.style.display = 'none';
    aprilFool.style.display = 'block';
}

// --- Validation Logic ---
window.checkAnswer = function(btn, selected, correct) {
    if (selected === correct) {
        btn.classList.add('correct');
        setTimeout(advanceStage, 400);
    } else {
        btn.classList.add('wrong');
        btn.innerText = "Wrong! Focus!";
        setTimeout(() => {
            btn.classList.remove('wrong');
            btn.innerText = selected;
        }, 1000);
    }
};

window.checkCuteAnswer = function(correct) {
    const inputVal = document.getElementById('text-input').value.trim().toLowerCase();
    const btn = document.getElementById('submit-btn');
    
    if (inputVal === correct.toLowerCase()) {
        smoochEmoji.classList.add('kiss-anim');
        setTimeout(() => {
            smoochEmoji.classList.remove('kiss-anim');
            advanceStage();
        }, 1600);
    } else {
        btn.style.background = "#ff4757";
        btn.innerText = "Wow. Really? Try again .. huhh 🔪";
        setTimeout(() => {
            btn.style.background = "linear-gradient(45deg, #ff9ff3, #feca57)";
            btn.innerText = "Tell me 🥰";
        }, 1500);
    }
};

// --- Ultra Hardcore Ragebait ---
function startRagebait(requiredCatches) {
    let catches = 0;
    let caughtLock = false; 
    let currentSpeed = 450; // Starting speed in ms
    let currentScale = 1.0; // Starting size
    let lastCatchTime = 0;  // For fixing the double-tap bug
    
    const moveTarget = () => {
        const maxX = rageContainer.clientWidth - 50; 
        const maxY = rageContainer.clientHeight - 50;
        const randomX = Math.max(0, Math.floor(Math.random() * maxX));
        const randomY = Math.max(0, Math.floor(Math.random() * maxY));
        
        rageTarget.style.left = `${randomX}px`;
        rageTarget.style.top = `${randomY}px`;
        
        // Apply the shrinking scale
        rageTarget.style.transform = `scale(${currentScale})`;
        
        caughtLock = false; 
    };

    rageInterval = setInterval(moveTarget, currentSpeed);
    moveTarget();

    const catchHandler = (e) => {
        e.preventDefault(); 
        e.stopPropagation();
        
        const now = Date.now();
        // Ignore if locked, or if less than 100ms has passed (blocks the ghost click)
        if (caughtLock || (now - lastCatchTime < 100)) return; 
        
        caughtLock = true;
        lastCatchTime = now;
        
        catches++;
        document.getElementById('rage-score').innerText = `Caught: ${catches} / ${requiredCatches}`;
        
        if (catches >= requiredCatches) {
            clearInterval(rageInterval);
            advanceStage();
        } else {
            // --- INCREASE DIFFICULTY ---
            currentSpeed = Math.max(150, currentSpeed - 60); // Speeds up (caps at 150ms)
            currentScale = Math.max(0.4, currentScale - 0.15); // Shrinks (caps at 40% size)

            clearInterval(rageInterval);
            moveTarget();
            rageInterval = setInterval(moveTarget, currentSpeed);
        }
    };

    // Attach the unified handler to both events
    rageTarget.ontouchstart = catchHandler;
    rageTarget.onmousedown = catchHandler;
}

// --- Give Up Flow ---
window.triggerGiveUp = function() {
    clearInterval(rageInterval);
    rageContainer.style.display = 'none';
    interactionArea.classList.add('cute-stage');
    
    interactionArea.innerHTML = `
        <div class="question-text cute-q" style="font-size: 16px;">Wow. Giving up? Fine. Enter the unlock code:</div>
        <input type="text" id="unlock-code" class="cute-input" autocomplete="off" placeholder="6-digit code">
        <button class="cute-btn" onclick="verifyCode()">Unlock</button>
    `;
};

window.verifyCode = function() {
    const code = document.getElementById('unlock-code').value.trim();
    if(code === '265726') {
        interactionArea.innerHTML = `
            <div class="question-text cute-q" style="font-size: 15px; color: #333; text-shadow: none;">
                Code accepted. To unlock your gift, you MUST type exactly:<br><br>
                <span style="color: #ff4757; font-weight: bold; font-family: 'Segoe UI', sans-serif;">"Jay is my one and only cutie-pie honey-bun sugar-plum bbg..."</span>
            </div>
            <textarea id="final-phrase" class="cute-input" rows="3" placeholder="Type here..." style="width: 90%; font-size: 14px; border-radius: 10px; resize: none;"></textarea>
            <button class="cute-btn" onclick="verifyPhrase()">Submit</button>
        `;
    } else {
        const btn = interactionArea.querySelector('.cute-btn');
        btn.style.background = "#ff4757";
        btn.innerText = "Wrong Code!";
        setTimeout(() => {
            btn.style.background = "linear-gradient(45deg, #ff9ff3, #feca57)";
            btn.innerText = "Unlock";
        }, 1000);
    }
};

window.verifyPhrase = function() {
    const val = document.getElementById('final-phrase').value.trim().toLowerCase();
    const target = "Jay is my one and only cutie-pie honey-bun sugar-plum bbg...".toLowerCase();
    const btn = interactionArea.querySelector('.cute-btn');
    
    if(val === target) {
        btn.innerText = "Good girl.";
        setTimeout(showAprilFool, 800);
    } else {
        btn.style.background = "#ff4757";
        btn.innerText = "Read it carefully! Try again.";
        setTimeout(() => {
            btn.style.background = "linear-gradient(45deg, #ff9ff3, #feca57)";
            btn.innerText = "Submit";
        }, 1500);
    }
};