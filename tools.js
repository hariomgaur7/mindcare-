let quizState = {
    currentQuestion: 0,
    score: 0,
    answers: []
};

let breathingState = {
    isRunning: false,
    cycleDuration: 4000 // 4 seconds per breath cycle
};

document.addEventListener('DOMContentLoaded', () => {
    console.log("Wellness Tools page loaded.");
    
    // Quiz button
    const quizBtn = document.getElementById('start-quiz-btn');
    if (quizBtn) {
        quizBtn.addEventListener('click', startQuiz);
    }
    
    // Breathing exercise button
    const breathingBtn = document.getElementById('start-breathing-btn');
    if (breathingBtn) {
        breathingBtn.addEventListener('click', startBreathingExercise);
    }
    
    // Affirmation button
    const affirmBtn = document.getElementById('new-affirmation-btn');
    if (affirmBtn) {
        affirmBtn.addEventListener('click', generateAffirmation);
        generateAffirmation(); // Show one on load
    }

    // Grounding button
    const groundingBtn = document.getElementById('start-grounding-btn');
    if (groundingBtn) groundingBtn.addEventListener('click', startGrounding);

    // CBT button
    const cbtBtn = document.getElementById('start-cbt-btn');
    if (cbtBtn) cbtBtn.addEventListener('click', startCBT);

    // Init Audio Library
    try { initAudioLibrary(); } catch (e) { console.warn('Audio library init failed', e); }
});

// --------- Audio Library (generated sounds) ---------
let audioCtx = null;
const audioState = {
    playing: {}, // key -> {type, source, gain, filter}
    filePlayers: [] // Track file-based audio elements
};

// File-based presets (place files in the `audio/` folder)
const audioFilePresets = [
    { id: 'ocean', name: 'Ocean Waves', file: 'audio/ocean.mp3' },
    { id: 'forest', name: 'Forest Birds', file: 'audio/forest_birds.mp3' },
    { id: 'river', name: 'River / Stream', file: 'audio/river.mp3' },
    { id: 'wind', name: 'Gentle Wind', file: 'audio/wind.mp3' }
];

function ensureAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function createNoiseBuffer(durationSec = 2) {
    const ctx = ensureAudioContext();
    const sampleRate = ctx.sampleRate;
    const frameCount = durationSec * sampleRate;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
}

function startPreset(id, loop = true, volume = 0.5) {
    const ctx = ensureAudioContext();
    if (audioState.playing[id]) stopPreset(id);

    // create new source
    const buffer = createNoiseBuffer(4);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    if (id === 'white') {
        // white noise -> direct
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        audioState.playing[id] = { type: 'white', source: src, gain };
    } else if (id === 'rain') {
        // filtered noise + gentle AM to simulate rain
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 800; // emphasize mid-high
        filter.Q.value = 0.8;

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        // gentle amplitude modulation (LFO)
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 0.2 + Math.random() * 0.3; // slow variation
        lfoGain.gain.value = 0.25;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();

        src.start();
        audioState.playing[id] = { type: 'rain', source: src, gain, filter, lfo, lfoGain };
    }
}

function stopPreset(id) {
    const entry = audioState.playing[id];
    if (!entry) return;
    try { entry.source.stop(); } catch (e) { }
    if (entry.lfo) try { entry.lfo.stop(); } catch (e) { }
    delete audioState.playing[id];
}

function stopAllAudio() {
    Object.keys(audioState.playing).forEach(k => stopPreset(k));
    // Stop file-based audio
    if (audioState.filePlayers) {
        audioState.filePlayers.forEach(p => { try { p.pause(); p.currentTime = 0; } catch(e){} });
    }
}

function initAudioLibrary() {
    const list = document.getElementById('audio-list');
    if (!list) return;
    list.innerHTML = '';

    // Reset tracker
    audioState.filePlayers = [];

    // file-based presets (play static audio files placed in project/audio/)
    audioFilePresets.forEach(p => {
        const item = document.createElement('div');
        item.className = 'audio-item';

        const title = document.createElement('div');
        title.className = 'audio-item-title';
        title.textContent = p.name;

        const controls = document.createElement('div');
        controls.className = 'audio-item-controls';

        const playBtn = document.createElement('button');
        playBtn.textContent = 'Play';
        playBtn.className = 'audio-play-btn';

        const loopLabel = document.createElement('label');
        loopLabel.className = 'audio-loop-label';
        
        const loopChk = document.createElement('input');
        loopChk.type = 'checkbox';
        loopChk.className = 'audio-loop-checkbox';
        loopChk.checked = true;
        loopChk.title = 'Loop';
        
        loopLabel.appendChild(loopChk);
        loopLabel.appendChild(document.createTextNode('Loop'));

        const volumeContainer = document.createElement('div');
        volumeContainer.className = 'audio-volume-container';
        
        const volIcon = document.createElement('span');
        volIcon.className = 'audio-volume-icon';
        volIcon.textContent = '🔊';

        const volume = document.createElement('input');
        volume.type = 'range';
        volume.className = 'audio-volume-slider';
        volume.min = 0; volume.max = 1; volume.step = 0.01; volume.value = 0.5;
        volume.title = 'Volume';

        volumeContainer.appendChild(volIcon);
        volumeContainer.appendChild(volume);

        // audio element for file playback
        const audioEl = document.createElement('audio');
        audioEl.src = p.file;
        audioEl.loop = loopChk.checked;
        audioEl.preload = 'auto';
        audioEl.volume = volume.valueAsNumber;

        // Track for global stop
        audioState.filePlayers.push(audioEl);

        const status = document.createElement('div');
        status.className = 'audio-status';
        status.textContent = '';

        loopChk.onchange = () => { audioEl.loop = loopChk.checked; };
        volume.oninput = () => { audioEl.volume = volume.valueAsNumber; };

        audioEl.addEventListener('error', () => {
            playBtn.disabled = true;
            status.textContent = '⚠️ Audio file not found — place files in /audio and serve over HTTP';
        });

        audioEl.addEventListener('play', () => { playBtn.textContent = 'Pause'; });
        audioEl.addEventListener('pause', () => { playBtn.textContent = 'Play'; });
        audioEl.addEventListener('ended', () => { playBtn.textContent = 'Play'; });

        playBtn.onclick = () => {
            if (!audioEl) return;
            if (!audioEl.paused) {
                audioEl.pause();
                playBtn.textContent = 'Play';
            } else {
                audioEl.volume = volume.valueAsNumber;
                audioEl.loop = loopChk.checked;
                audioEl.play().catch(e => {
                    console.warn('Play failed', e);
                    status.textContent = '⚠️ Playback blocked — ensure audio files are served over HTTP';
                });
            }
        };

        controls.appendChild(playBtn);
        controls.appendChild(loopLabel);
        controls.appendChild(volumeContainer);

        item.appendChild(title);
        item.appendChild(controls);
        item.appendChild(status);
        list.appendChild(item);
    });
}

// Wellness Quiz
const quizQuestions = [
    {
        question: "On a scale of 1-5, how would you rate your mental well-being?",
        options: ["1 - Very Poor", "2 - Poor", "3 - Fair", "4 - Good", "5 - Excellent"],
        scores: [1, 2, 3, 4, 5]
    },
    {
        question: "How often do you practice self-care activities?",
        options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
        scores: [1, 2, 3, 4, 5]
    },
    {
        question: "How well do you manage stress in your daily life?",
        options: ["Very Poorly", "Poorly", "Adequately", "Well", "Very Well"],
        scores: [1, 2, 3, 4, 5]
    },
    {
        question: "How satisfied are you with your sleep quality?",
        options: ["Very Unsatisfied", "Unsatisfied", "Neutral", "Satisfied", "Very Satisfied"],
        scores: [1, 2, 3, 4, 5]
    },
    {
        question: "How connected do you feel to others?",
        options: ["Very Isolated", "Isolated", "Somewhat Connected", "Connected", "Very Connected"],
        scores: [1, 2, 3, 4, 5]
    }
];

function startQuiz() {
    quizState = {
        currentQuestion: 0,
        score: 0,
        answers: []
    };
    displayQuiz();
}

function displayQuiz() {
    const quizContent = document.getElementById('quiz-content');
    if (!quizContent) return;
    
    if (quizState.currentQuestion >= quizQuestions.length) {
        showQuizResults();
        return;
    }
    
    const question = quizQuestions[quizState.currentQuestion];
    let html = `
        <div style="text-align: center; padding: 20px;">
            <h4>Question ${quizState.currentQuestion + 1} of ${quizQuestions.length}</h4>
            <p style="font-size: 1.1rem; margin: 20px 0;"><strong>${question.question}</strong></p>
            <div style="display: flex; flex-direction: column; gap: 10px; align-items: center;">
    `;
    
    question.options.forEach((option, index) => {
        html += `
            <button class="quiz-option-btn" onclick="selectQuizAnswer(${index})" style="width: 100%; max-width: 400px; padding: 12px; background-color: #f0f0f0; border: 2px solid #ddd; border-radius: 8px; cursor: pointer; transition: all 0.3s ease;">
                ${option}
            </button>
        `;
    });
    
    html += '</div></div>';
    quizContent.innerHTML = html;
}

function selectQuizAnswer(index) {
    const question = quizQuestions[quizState.currentQuestion];
    quizState.score += question.scores[index];
    quizState.answers.push({
        question: question.question,
        answer: question.options[index],
        score: question.scores[index]
    });
    
    quizState.currentQuestion++;
    displayQuiz();
}

function showQuizResults() {
    const quizContent = document.getElementById('quiz-content');
    if (!quizContent) return;
    
    const averageScore = quizState.score / quizQuestions.length;
    let resultText = '';
    let resultColor = '#2A5C82';
    
    if (averageScore <= 1.5) {
        resultText = "Your wellness score suggests you may benefit from additional support. Consider reaching out to a mental health professional.";
        resultColor = '#FF6B6B';
    } else if (averageScore <= 2.5) {
        resultText = "Your wellness score indicates room for improvement. Try incorporating more self-care activities into your routine.";
        resultColor = '#FFA500';
    } else if (averageScore <= 3.5) {
        resultText = "Your wellness score is fair. Keep working on maintaining and improving your mental well-being.";
        resultColor = '#FFD700';
    } else if (averageScore <= 4.5) {
        resultText = "Your wellness score is good! Keep up the positive practices that support your mental health.";
        resultColor = '#90EE90';
    } else {
        resultText = "Your wellness score is excellent! You're doing a great job taking care of your mental health.";
        resultColor = '#2ECC71';
    }
    
    let html = `
        <div style="text-align: center; padding: 30px; background-color: ${resultColor}; border-radius: 12px; color: white;">
            <h4>Quiz Complete!</h4>
            <p style="font-size: 2rem; font-weight: bold; margin: 20px 0;">${quizState.score}/${quizQuestions.length * 5}</p>
            <p style="font-size: 1.1rem; margin: 20px 0;">${resultText}</p>
            <button onclick="startQuiz()" style="background-color: white; color: #333; padding: 10px 25px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 20px; transition: all 0.3s ease;">
                Take Quiz Again
            </button>
        </div>
    `;
    
    quizContent.innerHTML = html;
}

// Breathing Exercise
function startBreathingExercise() {
    const breathingContent = document.getElementById('breathing-content');
    if (!breathingContent) return;
    
    if (breathingState.isRunning) {
        stopBreathingExercise();
        return;
    }
    
    breathingState.isRunning = true;
    let html = `
        <div style="text-align: center; padding: 30px;">
            <h4>4-7-8 Breathing Exercise</h4>
            <p style="margin: 20px 0; color: #666;">This calming breathing technique can help reduce anxiety and stress.</p>
            
            <div style="display: flex; flex-direction: column; gap: 20px; align-items: center;">
                <div id="breathing-circle" style="
                    width: 150px;
                    height: 150px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #2A5C82, #7FB3D5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 1.5rem;
                    font-weight: bold;
                    animation: breathe 8s infinite;
                    text-align: center;
                    box-shadow: 0 0 25px rgba(127, 179, 213, 0.6);
                ">
                    INHALE
                </div>
                
                <div style="font-size: 1.1rem; color: #666;">
                    <p id="breathing-instruction">Inhale slowly for 4 seconds...</p>
                    <p id="breathing-cycle">Cycle 1 of 5</p>
                </div>
                
                <button id="stop-breathing-btn" onclick="stopBreathingExercise()" style="
                    background-color: #FF6B6B;
                    color: white;
                    padding: 12px 30px;
                    border: none;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">
                    Stop Exercise
                </button>
            </div>
            
            <style>
                @keyframes breathe {
                    0% { transform: scale(1); }
                    33% { transform: scale(1.3); }
                    66% { transform: scale(1); }
                    100% { transform: scale(1); }
                }
            </style>
        </div>
    `;
    
    breathingContent.innerHTML = html;
    runBreathingCycle();
}

let breathingCycleCount = 0;

function runBreathingCycle() {
    const circle = document.getElementById('breathing-circle');
    const instruction = document.getElementById('breathing-instruction');
    const cycleText = document.getElementById('breathing-cycle');
    
    if (!circle || !instruction || !cycleText || !breathingState.isRunning) return;
    
    breathingCycleCount++;
    
    if (breathingCycleCount > 5) {
        stopBreathingExercise();
        return;
    }
    
    cycleText.textContent = `Cycle ${breathingCycleCount} of 5`;
    
    // Inhale for 4 seconds
    circle.style.animation = 'none';
    circle.textContent = 'INHALE';
    instruction.textContent = 'Inhale slowly for 4 seconds...';
    
    setTimeout(() => {
        if (!breathingState.isRunning) return;
        circle.style.animation = 'breathe 8s infinite';
        
        // Hold for 7 seconds
        circle.textContent = 'HOLD';
        instruction.textContent = 'Hold your breath for 7 seconds...';
        
        setTimeout(() => {
            if (!breathingState.isRunning) return;
            
            // Exhale for 8 seconds
            circle.textContent = 'EXHALE';
            instruction.textContent = 'Exhale slowly for 8 seconds...';
            
            setTimeout(() => {
                if (breathingState.isRunning) {
                    runBreathingCycle();
                }
            }, 8000);
        }, 7000);
    }, 4000);
}

function stopBreathingExercise() {
    breathingState.isRunning = false;
    breathingCycleCount = 0;
    const breathingContent = document.getElementById('breathing-content');
    if (breathingContent) {
        let html = `
            <div style="text-align: center; padding: 30px; background-color: #f0f0f0; border-radius: 12px;">
                <h4>Exercise Complete!</h4>
                <p style="font-size: 1.1rem; margin: 20px 0;">Great job! You've completed the breathing exercise.</p>
                <p style="color: #666;">Regular practice of breathing exercises can help reduce stress and anxiety.</p>
                <button onclick="startBreathingExercise()" style="
                    background-color: #2A5C82;
                    color: white;
                    padding: 10px 25px;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    margin-top: 20px;
                    transition: all 0.3s ease;
                ">
                    Start Again
                </button>
            </div>
        `;
        breathingContent.innerHTML = html;
    }
}

// --- Daily Affirmations ---
const affirmations = [
    "You are enough just as you are.",
    "Your feelings are valid, and you are allowed to feel them.",
    "You have survived 100% of your bad days so far.",
    "One day at a time. One step at a time.",
    "You are stronger than you think.",
    "It is okay to rest. It is okay to take a break.",
    "You deserve happiness and peace.",
    "Small progress is still progress.",
    "Breathe. You've got this.",
    "You are capable of handling whatever comes your way."
];

function generateAffirmation() {
    const display = document.getElementById('affirmation-display');
    if (!display) return;
    
    // Fade out
    display.style.opacity = '0';
    
    setTimeout(() => {
        const random = affirmations[Math.floor(Math.random() * affirmations.length)];
        display.textContent = `"${random}"`;
        // Fade in
        display.style.opacity = '1';
    }, 300);
}

// --- 5-4-3-2-1 Grounding Technique ---
const groundingSteps = [
    { count: 5, text: "Acknowledge 5 things you see around you.", icon: "👀", sub: "Name them out loud or in your head." },
    { count: 4, text: "Acknowledge 4 things you can touch.", icon: "✋", sub: "Notice the texture of your clothes, the chair, or an object." },
    { count: 3, text: "Acknowledge 3 things you hear.", icon: "👂", sub: "Listen for birds, traffic, or the hum of a computer." },
    { count: 2, text: "Acknowledge 2 things you can smell.", icon: "👃", sub: "If you can't smell anything, imagine your favorite scent." },
    { count: 1, text: "Acknowledge 1 thing you can taste.", icon: "👅", sub: "Take a sip of water, or notice the taste in your mouth." }
];

let currentGroundingStep = 0;

function startGrounding() {
    currentGroundingStep = 0;
    renderGroundingStep();
}

function renderGroundingStep() {
    const container = document.getElementById('grounding-content');
    if (!container) return;

    if (currentGroundingStep >= groundingSteps.length) {
        container.innerHTML = `
            <div style="text-align:center; animation: fadeIn 0.5s;">
                <div style="font-size:3rem;">✨</div>
                <h4>Exercise Complete</h4>
                <p>Take a deep breath. You are here, in this moment.</p>
                <button onclick="startGrounding()" class="btn">Start Again</button>
            </div>
        `;
        return;
    }

    const step = groundingSteps[currentGroundingStep];
    
    container.innerHTML = `
        <div style="text-align:center; animation: slideUp 0.4s ease-out;">
            <div style="font-size: 1.2rem; color: #64748B; margin-bottom: 10px;">Step ${currentGroundingStep + 1} of 5</div>
            <div style="font-size: 4rem; margin: 10px 0;">${step.icon}</div>
            <h3 style="color: var(--primary-blue); margin: 10px 0;">Find ${step.count} Things</h3>
            <p style="font-size: 1.2rem; font-weight: 600; margin-bottom: 5px;">${step.text}</p>
            <p style="color: #666; margin-bottom: 25px;">${step.sub}</p>
            <button id="next-grounding-btn" class="btn">I've found them &rarr;</button>
        </div>
    `;

    document.getElementById('next-grounding-btn').addEventListener('click', () => {
        currentGroundingStep++;
        renderGroundingStep();
    });
}

// --- CBT Thought Challenger ---
let cbtState = {
    step: 0,
    thought: '',
    evidence: '',
    reframe: ''
};

function startCBT() {
    cbtState = { step: 0, thought: '', evidence: '', reframe: '' };
    renderCBT();
}

function renderCBT() {
    const container = document.getElementById('cbt-content');
    if (!container) return;

    let html = '';

    if (cbtState.step === 0) {
        html = `
            <div style="animation: fadeIn 0.4s;">
                <p style="color:#64748B; margin-bottom:15px;">What is the negative thought bothering you right now?</p>
                <textarea id="cbt-thought" placeholder="e.g., 'I am going to fail this project.'" style="width:100%; padding:12px; border:2px solid #e2e8f0; border-radius:8px; min-height:80px; margin-bottom:15px;"></textarea>
                <button class="btn" onclick="nextCBTStep(1)">Next: Challenge It &rarr;</button>
            </div>
        `;
    } else if (cbtState.step === 1) {
        html = `
            <div style="animation: slideUp 0.4s;">
                <p style="color:#64748B; margin-bottom:10px;"><strong>Thought:</strong> "${cbtState.thought}"</p>
                <p style="color:#2A5C82; font-weight:600; margin-bottom:15px;">What is the evidence <em>against</em> this thought? Is it 100% true?</p>
                <textarea id="cbt-evidence" placeholder="e.g., 'I have succeeded in the past. I have prepared well.'" style="width:100%; padding:12px; border:2px solid #e2e8f0; border-radius:8px; min-height:80px; margin-bottom:15px;"></textarea>
                <button class="btn outline" onclick="startCBT()">Back</button>
                <button class="btn" onclick="nextCBTStep(2)">Next: Reframe &rarr;</button>
            </div>
        `;
    } else if (cbtState.step === 2) {
        html = `
            <div style="animation: slideUp 0.4s;">
                <p style="color:#64748B; margin-bottom:15px;">Based on the evidence, what is a more balanced, realistic thought?</p>
                <textarea id="cbt-reframe" placeholder="e.g., 'This is difficult, but I can handle it one step at a time.'" style="width:100%; padding:12px; border:2px solid #e2e8f0; border-radius:8px; min-height:80px; margin-bottom:15px;"></textarea>
                <button class="btn outline" onclick="nextCBTStep(1)">Back</button>
                <button class="btn" onclick="nextCBTStep(3)">Finish</button>
            </div>
        `;
    } else {
        html = `
            <div style="text-align:center; animation: fadeIn 0.5s; background:#F0FFF4; padding:20px; border-radius:12px; border:1px solid #C6F6D5;">
                <h4 style="color:#2F855A; margin-top:0;">Thought Reframed!</h4>
                <div style="text-align:left; margin:15px 0;">
                    <p style="font-size:0.9rem; color:#666; text-decoration:line-through;">${cbtState.thought}</p>
                    <p style="font-size:1.1rem; color:#2A5C82; font-weight:bold;">✨ ${cbtState.reframe}</p>
                </div>
                <p style="font-size:0.9rem;">Great job challenging your negative thinking.</p>
                <button class="btn" onclick="startCBT()">Start New Session</button>
            </div>
        `;
    }

    container.innerHTML = html;
}

window.nextCBTStep = function(step) {
    if (step === 1) {
        const val = document.getElementById('cbt-thought').value;
        if (!val.trim()) return alert('Please enter a thought.');
        cbtState.thought = val;
    } else if (step === 2) {
        cbtState.evidence = document.getElementById('cbt-evidence').value;
    } else if (step === 3) {
        cbtState.reframe = document.getElementById('cbt-reframe').value;
    }
    cbtState.step = step;
    renderCBT();
};