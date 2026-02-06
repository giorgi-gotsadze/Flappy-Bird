const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");
const leaderboardEl = document.getElementById("leaderboard");
const scoreDisplay = document.getElementById("score-display");

let bird = { x: 50, y: 300, width: 34, height: 34, velocity: 0, rotation: 0 };
let pipes = [];
let score = 0;
let gameInterval;
let firstName = "";
let lastName = "";
let isGameOver = false;
let pipeTimeout = null;

// Fetch leaderboard from backend
async function fetchLeaderboard() {
  const res = await fetch("http://localhost:5000/leaderboard");
  const data = await res.json();
  leaderboardEl.innerHTML = "";
  data.slice(0, 10).forEach((entry) => {
    const li = document.createElement("li");
    li.innerHTML = `${entry.firstName} ${entry.lastName} <span class="rank">${entry.score}</span>`;
    leaderboardEl.appendChild(li);
  });
}

// Draw beautiful bird
function drawBird() {
  ctx.save();
  ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
  ctx.rotate(bird.rotation);
  
  const bodyGradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 17);
  bodyGradient.addColorStop(0, "#ffeb3b");
  bodyGradient.addColorStop(0.7, "#ffc107");
  bodyGradient.addColorStop(1, "#ff9800");
  
  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#ff9800";
  ctx.beginPath();
  ctx.ellipse(-2, 2, 10, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(8, -5, 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#333";
  ctx.beginPath();
  ctx.arc(10, -5, 3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(11, -7, 1.5, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#ff5722";
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(24, 2);
  ctx.lineTo(14, 6);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
}

// Draw beautiful pipes
function drawPipe(pipe) {
  const topGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
  topGradient.addColorStop(0, "#4caf50");
  topGradient.addColorStop(0.5, "#8bc34a");
  topGradient.addColorStop(1, "#4caf50");
  
  ctx.fillStyle = topGradient;
  ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
  
  ctx.fillStyle = "#388e3c";
  ctx.fillRect(pipe.x - 4, pipe.topHeight - 25, pipe.width + 8, 25);
  
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 2;
  ctx.strokeRect(pipe.x, 0, pipe.width, pipe.topHeight);
  ctx.strokeRect(pipe.x - 4, pipe.topHeight - 25, pipe.width + 8, 25);
  
  const bottomGradient = ctx.createLinearGradient(pipe.x, pipe.bottomY, pipe.x + pipe.width, pipe.bottomY);
  bottomGradient.addColorStop(0, "#4caf50");
  bottomGradient.addColorStop(0.5, "#8bc34a");
  bottomGradient.addColorStop(1, "#4caf50");
  
  ctx.fillStyle = bottomGradient;
  ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
  
  ctx.fillStyle = "#388e3c";
  ctx.fillRect(pipe.x - 4, pipe.bottomY, pipe.width + 8, 25);
  
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 2;
  ctx.strokeRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
  ctx.strokeRect(pipe.x - 4, pipe.bottomY, pipe.width + 8, 25);
}

// Draw background
function drawBackground() {
  const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGradient.addColorStop(0, "#87ceeb");
  skyGradient.addColorStop(0.5, "#b4e4ff");
  skyGradient.addColorStop(1, "#e0f7fa");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  drawCloud(50, 80, 40);
  drawCloud(200, 120, 35);
  drawCloud(320, 60, 45);
  drawCloud(150, 200, 30);
  
  const groundGradient = ctx.createLinearGradient(0, canvas.height - 60, 0, canvas.height);
  groundGradient.addColorStop(0, "#8d6e63");
  groundGradient.addColorStop(1, "#5d4037");
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, canvas.height - 60, canvas.width, 60);
  
  ctx.fillStyle = "#4caf50";
  ctx.fillRect(0, canvas.height - 65, canvas.width, 10);
  
  ctx.fillStyle = "#388e3c";
  for (let i = 0; i < canvas.width; i += 15) {
    ctx.beginPath();
    ctx.moveTo(i, canvas.height - 55);
    ctx.lineTo(i + 5, canvas.height - 65);
    ctx.lineTo(i + 10, canvas.height - 55);
    ctx.fill();
  }
}

function drawCloud(x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.arc(x + size * 0.8, y - size * 0.2, size * 0.7, 0, Math.PI * 2);
  ctx.arc(x + size * 1.5, y, size * 0.8, 0, Math.PI * 2);
  ctx.arc(x + size * 0.5, y + size * 0.3, size * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

// Start game
startBtn.addEventListener("click", () => {
  firstName = document.getElementById("firstName").value.trim();
  lastName = document.getElementById("lastName").value.trim();
  if (!firstName || !lastName) {
    alert("Enter your first and last name!");
    return;
  }
  startScreen.style.display = "none";
  canvas.style.display = "block";
  scoreDisplay.style.display = "block";
  bird = { x: 50, y: 300, width: 34, height: 34, velocity: 0, rotation: 0 };
  pipes = [];
  score = 0;
  isGameOver = false;
  scoreDisplay.textContent = "Score: 0";
  gameInterval = setInterval(gameLoop, 20);
  spawnPipe();
});

// Restart game
function restartGame() {
  bird = { x: 50, y: 300, width: 34, height: 34, velocity: 0, rotation: 0 };
  pipes = [];
  score = 0;
  isGameOver = false;
  scoreDisplay.textContent = "Score: 0";
  gameInterval = setInterval(gameLoop, 20);
  spawnPipe();
}

// Game loop
function gameLoop() {
  if (isGameOver) return;
  
  drawBackground();

  bird.velocity += 0.5;
  bird.y += bird.velocity;
  bird.rotation = Math.min(Math.max(bird.velocity * 0.05, -0.5), 0.5);
  
  drawBird();

  pipes.forEach(pipe => {
    pipe.x -= 3;
    drawPipe(pipe);

    if (
      bird.x < pipe.x + pipe.width &&
      bird.x + bird.width > pipe.x &&
      (bird.y < pipe.topHeight || bird.y + bird.height > pipe.bottomY)
    ) {
      endGame();
      return;
    }

    if (!pipe.passed && bird.x > pipe.x + pipe.width) {
      pipe.passed = true;
      score++;
      scoreDisplay.textContent = `Score: ${score}`;
    }
  });

  pipes = pipes.filter(pipe => pipe.x + pipe.width > 0);

  if (bird.y + bird.height > canvas.height - 55 || bird.y < 0) {
    endGame();
  }
}

// Spacebar to flap
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !isGameOver) {
    e.preventDefault();
    bird.velocity = -9;
  }
});

// Click to flap or restart
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  
  if (isGameOver) {
    // Check if clicked on restart button
    const btnWidth = 180;
    const btnHeight = 55;
    const btnX = canvas.width / 2 - btnWidth / 2;
    const btnY = canvas.height / 2 + 30;
    
    if (mouseX >= btnX && mouseX <= btnX + btnWidth && mouseY >= btnY && mouseY <= btnY + btnHeight) {
      restartGame();
    }
  } else {
    bird.velocity = -9;
  }
});

// Spawn pipes every 2 seconds
function spawnPipe() {
  if (isGameOver) return;
  
  const pipeGap = 140;
  const topHeight = Math.floor(Math.random() * 180) + 60;
  pipes.push({
    x: canvas.width,
    width: 55,
    topHeight,
    bottomY: topHeight + pipeGap,
    passed: false
  });
  pipeTimeout = setTimeout(spawnPipe, 2000);
}

// Draw restart button
function drawRestartButton() {
  const btnWidth = 180;
  const btnHeight = 55;
  const btnX = canvas.width / 2 - btnWidth / 2;
  const btnY = canvas.height / 2 + 30;
  
  const gradient = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnHeight);
  gradient.addColorStop(0, "#8bc34a");
  gradient.addColorStop(1, "#4caf50");
  
  ctx.fillStyle = gradient;
  ctx.fillRect(btnX, btnY, btnWidth, btnHeight);
  
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 3;
  ctx.strokeRect(btnX, btnY, btnWidth, btnHeight);
  
  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Play Again", btnX + btnWidth / 2, btnY + btnHeight / 2);
}

// End game
async function endGame() {
  isGameOver = true;
  clearInterval(gameInterval);
  if (pipeTimeout) clearTimeout(pipeTimeout);
  
  // Draw game over overlay
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = "#fff";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2 - 80);
  
  ctx.font = "bold 36px Arial";
  ctx.fillText("Score: " + score, canvas.width / 2, canvas.height / 2 - 30);
  
  // Draw restart button
  drawRestartButton();
  
  // Send score to backend
  await fetch("http://localhost:5000/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstName, lastName, score })
  });
}

fetchLeaderboard();
