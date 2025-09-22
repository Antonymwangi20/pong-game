const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const paddleWidth = 12, paddleHeight = 90;
const ballSize = 16;
const playerX = 20;
const aiX = canvas.width - paddleWidth - 20;
let playerY = (canvas.height - paddleHeight) / 2;
let aiY = (canvas.height - paddleHeight) / 2;
const paddleSpeed = 5;

let ballX = canvas.width / 2 - ballSize / 2;
let ballY = canvas.height / 2 - ballSize / 2;
let ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 4 * (Math.random() > 0.5 ? 1 : -1);

let playerScore = 0, aiScore = 0;

// Mouse controls
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - paddleHeight / 2;
    // Clamp paddle within canvas
    if (playerY < 0) playerY = 0;
    if (playerY + paddleHeight > canvas.height) playerY = canvas.height - paddleHeight;
});

// Draw everything
function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Middle line
    ctx.strokeStyle = "#444";
    ctx.beginPath();
    ctx.setLineDash([10, 10]);
    ctx.moveTo(canvas.width/2, 0);
    ctx.lineTo(canvas.width/2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Player paddle
    ctx.fillStyle = "#4fd5fa";
    ctx.fillRect(playerX, playerY, paddleWidth, paddleHeight);

    // AI paddle
    ctx.fillStyle = "#fa4f4f";
    ctx.fillRect(aiX, aiY, paddleWidth, paddleHeight);

    // Ball
    ctx.fillStyle = "#faff4f";
    ctx.fillRect(ballX, ballY, ballSize, ballSize);

    // Scores
    ctx.font = "32px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(playerScore, canvas.width / 2 - 60, 50);
    ctx.fillText(aiScore, canvas.width / 2 + 40, 50);
}

// Ball and paddle collision detection
function rectCollision(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// AI paddle movement
function moveAI() {
    // Simple AI: follow the ball with a bit of smoothing
    const aiCenter = aiY + paddleHeight / 2;
    if (aiCenter < ballY + ballSize / 2 - 10) {
        aiY += paddleSpeed * 0.85;
    } else if (aiCenter > ballY + ballSize / 2 + 10) {
        aiY -= paddleSpeed * 0.85;
    }
    // Clamp
    if (aiY < 0) aiY = 0;
    if (aiY + paddleHeight > canvas.height) aiY = canvas.height - paddleHeight;
}

function resetBall(direction = 1) {
    ballX = canvas.width / 2 - ballSize / 2;
    ballY = canvas.height / 2 - ballSize / 2;
    // Randomize Y direction a bit
    ballSpeedY = (Math.random() * 4 + 3) * (Math.random() > 0.5 ? 1 : -1);
    ballSpeedX = 5 * direction;
}

function update() {
    // Move ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Ball collision: top & bottom
    if (ballY <= 0) {
        ballY = 0;
        ballSpeedY *= -1;
    }
    if (ballY + ballSize >= canvas.height) {
        ballY = canvas.height - ballSize;
        ballSpeedY *= -1;
    }

    // Player paddle collision
    if (rectCollision(ballX, ballY, ballSize, ballSize, playerX, playerY, paddleWidth, paddleHeight)) {
        ballX = playerX + paddleWidth; // push out
        ballSpeedX *= -1;
        // Add effect based on hit position
        let collidePoint = (ballY + ballSize / 2) - (playerY + paddleHeight / 2);
        collidePoint = collidePoint / (paddleHeight / 2);
        ballSpeedY = collidePoint * 5;
    }

    // AI paddle collision
    if (rectCollision(ballX, ballY, ballSize, ballSize, aiX, aiY, paddleWidth, paddleHeight)) {
        ballX = aiX - ballSize; // push out
        ballSpeedX *= -1;
        // Add effect based on hit position
        let collidePoint = (ballY + ballSize / 2) - (aiY + paddleHeight / 2);
        collidePoint = collidePoint / (paddleHeight / 2);
        ballSpeedY = collidePoint * 5;
    }

    // Score
    if (ballX < 0) {
        aiScore++;
        resetBall(1);
    }
    if (ballX + ballSize > canvas.width) {
        playerScore++;
        resetBall(-1);
    }

    moveAI();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();