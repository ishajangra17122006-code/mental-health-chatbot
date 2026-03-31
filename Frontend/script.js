// ===============================
// GLOBAL VARIABLES
// ===============================

let breathingInterval = null;
let currentExercise = 0;
let chatHistory = [];

// ===============================
// CHAT FUNCTION
// ===============================

async function getAIReply(message) {

    let response = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message, chatHistory: chatHistory })
    });

    let data = await response.json();
    return data.reply;
}



async function sendMessage() {

    let input = document.getElementById("userInput");
    let chatArea = document.getElementById("chatArea");

    if (!input || input.value.trim() === "") return;

    let userMessage = input.value;

    let userMsg = "<p><b>You:</b> " + userMessage + "</p>";
    chatArea.innerHTML += userMsg;

    // Add user message to chat history
    chatHistory.push({ role: "user", content: userMessage });

    input.value = "";

    // Show typing dots
    let thinkingMsg = document.createElement("p");
    thinkingMsg.innerHTML = `
        <div class="typing">
            <span></span><span></span><span></span>
        </div>
    `;
    chatArea.appendChild(thinkingMsg);
    chatArea.scrollTop = chatArea.scrollHeight;

    
    let reply = await getAIReply(userMessage);

    // Add AI message to chat history
    chatHistory.push({ role: "assistant", content: reply });

    thinkingMsg.innerHTML = "<b>AI:</b> " + reply;
    chatArea.scrollTop = chatArea.scrollHeight;
}







// ===============================
// MOOD CALCULATION
// ===============================

function calculateMood() {
    let form = document.getElementById("moodForm");
    let total = 0;

    for (let i = 1; i <= 6; i++) {
        total += parseInt(form["q" + i].value);
    }

    let resultText = "";

    if (total <= 12) {
        resultText = "You seem stressed. Try breathing exercise.";
        currentExercise = 0; // Breathing
    } 
    else if (total <= 20) {
        resultText = "Your mood is moderate. Try grounding exercise.";
        currentExercise = 1; // Grounding
    } 
    else {
        resultText = "You are doing great! Try positive affirmation.";
        currentExercise = 2; // Affirmation
    }

    document.getElementById("result").innerText = resultText;


    // Save in localStorage
    let history = JSON.parse(sessionStorage.getItem("moodHistory")) || [];
    history.push(resultText);
    sessionStorage.setItem("moodHistory", JSON.stringify(history));

drawMoodCircle(total);

}


function drawMoodCircle(score) {

    let canvas = document.getElementById("moodCanvas");
    if (!canvas) return;

    let ctx = canvas.getContext("2d");
    let percentage = score / 30; // max score 30
    let endAngle = percentage * 2 * Math.PI;

    ctx.clearRect(0, 0, 150, 150);

    // background circle
    ctx.beginPath();
    ctx.arc(75, 75, 60, 0, 2 * Math.PI);
    ctx.strokeStyle = "#ffffff40";
    ctx.lineWidth = 10;
    ctx.stroke();

    // progress circle
    ctx.beginPath();
    ctx.arc(75, 75, 60, -Math.PI/2, endAngle - Math.PI/2);
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 10;
    ctx.stroke();

    // score text
    ctx.fillStyle = "#4dabf7";
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.fillText(score + "/30", 75, 80);
}

// ===============================
// LOAD HISTORY PAGE
// ===============================

window.onload = function () {
    let list = document.getElementById("historyList");

    if (list) {
        let history = JSON.parse(sessionStorage.getItem("moodHistory")) || [];

        history.forEach(item => {
  let li = document.createElement("li");
            li.innerText = item;
            list.appendChild(li);
        });
    }
};

// ===============================
// EXERCISES ARRAY
// ===============================


let exercises = [

    // 1️⃣ Breathing Exercise
    {
        title: "Breathing Exercise",
        start: function () {

            stopExercise(); // prevent multiple intervals

            let circle = document.getElementById("circle");
            let text = document.getElementById("exerciseText");
            let sound = document.getElementById("breathSound");

            if (sound) sound.play();

            let inhale = true;

            breathingInterval = setInterval(() => {
                if (inhale) {
                    circle.style.transform = "scale(1.5)";
                    text.innerText = "Inhale...";
                } else {
                    circle.style.transform = "scale(1)";
                    text.innerText = "Exhale...";
                }
                inhale = !inhale;
            }, 4000);
        }
    },

    // 2️⃣ Grounding Exercise
    {
        title: "5-4-3-2-1 Grounding",
        start: function () {
            stopExercise();
            document.getElementById("circle").style.transform = "scale(1)";
            document.getElementById("exerciseText").innerText =
                "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.";
        }
    },

    // 3️⃣ Positive Affirmation
    {
        title: "Positive Affirmation",
        start: function () {
            stopExercise();
            document.getElementById("circle").style.transform = "scale(1)";
            document.getElementById("exerciseText").innerText =
                "Repeat: I am safe. I am strong. This feeling will pass.";
        }
    }
];

// ===============================
// START EXERCISE
// ===============================

function startExercise() {
    exercises[currentExercise].start();
}

// ===============================
// NEXT EXERCISE
// ===============================

function nextExercise() {
    stopExercise();

    currentExercise = (currentExercise + 1) % exercises.length;

    document.getElementById("exerciseTitle").innerText =
        exercises[currentExercise].title;

    document.getElementById("exerciseText").innerText = "Click Start";
}

// ===============================
// STOP EXERCISE
// ===============================

function stopExercise() {

    let sound = document.getElementById("breathSound");
    let circle = document.getElementById("circle");
    let text = document.getElementById("exerciseText");

    if (breathingInterval) {
        clearInterval(breathingInterval);
        breathingInterval = null;
    }

    if (sound) {
        sound.pause();
        sound.currentTime = 0;
    }

    if (circle) circle.style.transform = "scale(1)";
    if (text) text.innerText = "GET READY ";
}

