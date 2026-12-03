
/* =========================
   MARIO RUNNER GAME
========================= */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const statusText = document.getElementById("game-status");
const restartButton = document.getElementById("restart");
const jumpButton = document.getElementById("jump");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND = 175;

let running = true;
let gameOver = false;
let lastTime = 0;
let elapsed = 0;
let score = 0;
let coins = 0;
let speed = 220;
let obstacleTimer = 1.3;
let coinTimer = 1.8;
let obstacles = [];
let pickups = [];
let calculatorLocked = false;

const player = {
    x: 75,
    y: GROUND - 36,
    width: 24,
    height: 36,
    velocityY: 0,
    onGround: true
};

const gravity = 1050;
const jumpPower = -410;

function setCalculatorLocked(locked) {
    calculatorLocked = locked;

    document.querySelector(".calculator").classList.toggle(
        "locked",
        locked
    );

    if (locked) clearCalc();
}

function jump() {
    if (!running || !player.onGround) return;

    player.velocityY = jumpPower;
    player.onGround = false;
}

function endGame() {
    if (gameOver) return;

    running = false;
    gameOver = true;

    statusText.textContent = "GAME OVER";
    statusText.style.color = "#ff738e";
    restartButton.classList.remove("hidden");

    setCalculatorLocked(true);
}

function restartGame() {
    running = true;
    gameOver = false;
    lastTime = 0;
    elapsed = 0;
    score = 0;
    coins = 0;
    speed = 220;
    obstacleTimer = 1.3;
    coinTimer = 1.8;
    obstacles = [];
    pickups = [];

    player.y = GROUND - player.height;
    player.velocityY = 0;
    player.onGround = true;

    scoreText.textContent = "00000";
    coinsText.textContent = "0";

    statusText.textContent = "RUN!";
    statusText.style.color = "#ffffff";

    restartButton.classList.add("hidden");
    setCalculatorLocked(false);

    clearCalc();
    drawScene();
    requestAnimationFrame(gameLoop);
}

jumpButton.addEventListener("click", jump);
restartButton.addEventListener("click", restartGame);

/* =========================
   DRAWING
========================= */

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#75c9f5");
    sky.addColorStop(1, "#d0f0ff");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#81d5a1";
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(45, 105);
    ctx.lineTo(90, 150);
    ctx.lineTo(155, 112);
    ctx.lineTo(215, 150);
    ctx.lineTo(290, 100);
    ctx.lineTo(355, 150);
    ctx.lineTo(430, 115);
    ctx.lineTo(495, 150);
    ctx.lineTo(555, 105);
    ctx.lineTo(600, 145);
    ctx.lineTo(600, 180);
    ctx.lineTo(0, 180);
    ctx.closePath();
    ctx.fill();

    drawCloud(80, 38, 1);
    drawCloud(320, 27, 0.75);
    drawCloud(500, 60, 0.65);

    ctx.fillStyle = "#54bc68";
    ctx.fillRect(0, GROUND, WIDTH, 9);

    ctx.fillStyle = "#a36a3f";
    ctx.fillRect(0, GROUND + 9, WIDTH, HEIGHT - GROUND - 9);

    ctx.fillStyle = "#c98b55";

    for (let x = -30; x < WIDTH + 30; x += 35) {
        const offset = (elapsed * speed * 0.8) % 35;
        ctx.fillRect(x - offset, GROUND + 19, 17, 3);
        ctx.fillRect(x + 10 - offset, GROUND + 40, 13, 3);
    }
}

function drawCloud(x, y, scale) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 13 * scale, 0, Math.PI * 2);
    ctx.arc(x + 15 * scale, y - 7 * scale, 17 * scale, 0, Math.PI * 2);
    ctx.arc(x + 32 * scale, y, 13 * scale, 0, Math.PI * 2);
    ctx.fill();
}

/* MARIO — PIXEL ART */

function drawPlayer() {
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    const frame = running ? Math.floor(elapsed * 12) % 2 : 0;

    // Shoes
    ctx.fillStyle = "#5b3022";

    if (player.onGround && frame === 1) {
        ctx.fillRect(x + 1, y + 32, 10, 4);
        ctx.fillRect(x + 14, y + 29, 10, 4);
    } else {
        ctx.fillRect(x + 1, y + 32, 10, 4);
        ctx.fillRect(x + 14, y + 32, 10, 4);
    }

    // Legs
    ctx.fillStyle = "#3158b8";
    ctx.fillRect(x + 3, y + 24, 7, 9);
    ctx.fillRect(x + 14, y + 24, 7, 9);

    // Red shirt
    ctx.fillStyle = "#e53c42";
    ctx.fillRect(x + 3, y + 15, 18, 12);

    // Blue overalls
    ctx.fillStyle = "#2864d9";
    ctx.fillRect(x + 5, y + 20, 14, 8);
    ctx.fillRect(x + 8, y + 19, 3, 4);
    ctx.fillRect(x + 14, y + 19, 3, 4);

    // Hands
    ctx.fillStyle = "#ffcf9f";
    ctx.fillRect(x, y + 17, 4, 6);
    ctx.fillRect(x + 20, y + 17, 4, 6);

    // Face
    ctx.fillStyle = "#ffcf9f";
    ctx.fillRect(x + 5, y + 4, 16, 13);
    ctx.fillRect(x + 2, y + 8, 4, 6);

    // Hair
    ctx.fillStyle = "#693a23";
    ctx.fillRect(x + 3, y + 8, 4, 7);
    ctx.fillRect(x + 5, y + 4, 4, 3);

    // Red cap
    ctx.fillStyle = "#d92f43";
    ctx.fillRect(x + 3, y, 19, 6);
    ctx.fillRect(x + 7, y - 3, 13, 5);
    ctx.fillRect(x + 17, y + 3, 8, 3);

    // Eye and moustache
    ctx.fillStyle = "#20243a";
    ctx.fillRect(x + 16, y + 8, 2, 4);

    ctx.fillStyle = "#693a23";
    ctx.fillRect(x + 11, y + 13, 8, 3);
}

function drawObstacle(obstacle) {
    if (obstacle.type === "pipe") {
        ctx.fillStyle = "#16894b";
        ctx.fillRect(
            obstacle.x + 4,
            obstacle.y,
            obstacle.width - 8,
            obstacle.height
        );
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, 10);

        ctx.fillStyle = "#40d66e";
        ctx.fillRect(
            obstacle.x + 3,
            obstacle.y + 2,
            5,
            obstacle.height - 2
        );

        ctx.fillStyle = "#116337";
        ctx.fillRect(
            obstacle.x + obstacle.width - 6,
            obstacle.y + 4,
            3,
            obstacle.height - 4
        );
    } else {
        ctx.fillStyle = "#5a3c50";
        ctx.beginPath();
        ctx.moveTo(obstacle.x, GROUND);
        ctx.lineTo(
            obstacle.x + obstacle.width / 2,
            GROUND - obstacle.height
        );
        ctx.lineTo(obstacle.x + obstacle.width, GROUND);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ff738e";
        ctx.beginPath();
        ctx.moveTo(
            obstacle.x + obstacle.width / 2,
            GROUND - obstacle.height
        );
        ctx.lineTo(
            obstacle.x + obstacle.width / 2 + 3,
            GROUND - 8
        );
        ctx.lineTo(
            obstacle.x + obstacle.width / 2 - 3,
            GROUND - 8
        );
        ctx.closePath();
        ctx.fill();
    }
}

function drawCoin(coin) {
    ctx.fillStyle = "#d99819";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe66a";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff6b0";
    ctx.fillRect(coin.x - 1, coin.y - 3, 2, 6);
}

function drawScene() {
    drawBackground();

    for (const coin of pickups) drawCoin(coin);
    for (const obstacle of obstacles) drawObstacle(obstacle);

    drawPlayer();
}

/* =========================
   GAME LOGIC
========================= */

function overlaps(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function spawnObstacle() {
    if (Math.random() > 0.4) {
        const height = 28 + Math.random() * 10;

        obstacles.push({
            type: "pipe",
            x: WIDTH + 10,
            y: GROUND - height,
            width: 27,
            height
        });
    } else {
        obstacles.push({
            type: "spike",
            x: WIDTH + 10,
            y: GROUND - 24,
            width: 25,
            height: 24
        });
    }
}

function spawnCoins() {
    const baseY = 105 + Math.random() * 18;

    for (let i = 0; i < 3; i++) {
        pickups.push({
            x: WIDTH + 15 + i * 27,
            y: baseY - Math.sin(i * 0.8) * 8,
            width: 16,
            height: 16,
            collected: false
        });
    }
}

function gameLoop(timestamp) {
    if (!running) {
        drawScene();
        return;
    }

    if (!lastTime) lastTime = timestamp;

    const delta = Math.min((timestamp - lastTime) / 1000, 0.04);
    lastTime = timestamp;

    elapsed += delta;
    score += delta * 10;
    speed = Math.min(220 + elapsed * 3, 390);

    // Jump physics
    player.velocityY += 1050 * delta;
    player.y += player.velocityY * delta;

    if (player.y >= GROUND - player.height) {
        player.y = GROUND - player.height;
        player.velocityY = 0;
        player.onGround = true;
    }

    // Spawn obstacles
    obstacleTimer -= delta;

    if (obstacleTimer <= 0) {
        spawnObstacle();
        obstacleTimer = 1.15 + Math.random() * 1.05;
        obstacleTimer *= Math.max(0.72, 1 - elapsed / 180);
    }

    for (const obstacle of obstacles) {
        obstacle.x -= speed * delta;

        const playerHitbox = {
            x: player.x + 4,
            y: player.y + 3,
            width: player.width - 7,
            height: player.height - 4
        };

        const obstacleHitbox = {
            x: obstacle.x + 3,
            y: obstacle.y + 3,
            width: obstacle.width - 6,
            height: obstacle.height - 3
        };

        if (overlaps(playerHitbox, obstacleHitbox)) {
            endGame();
            drawScene();
            return;
        }
    }

    obstacles = obstacles.filter(
        obstacle => obstacle.x + obstacle.width > -10
    );

    // Spawn coins
    coinTimer -= delta;

    if (coinTimer <= 0) {
        spawnCoins();
        coinTimer = 2.2 + Math.random() * 1.4;
    }

    for (const coin of pickups) {
        coin.x -= speed * delta;

        const playerHitbox = {
            x: player.x,
            y: player.y,
            width: player.width,
            height: player.height
        };

        const coinHitbox = {
            x: coin.x - 6,
            y: coin.y - 6,
            width: 12,
            height: 12
        };

        if (!coin.collected && overlaps(playerHitbox, coinHitbox)) {
            coin.collected = true;
            coins++;
            score += 25;
            coinsText.textContent = coins;
        }
    }

    pickups = pickups.filter(
        coin => !coin.collected && coin.x > -20
    );

    scoreText.textContent = String(Math.floor(score)).padStart(5, "0");

    drawScene();
    requestAnimationFrame(gameLoop);
}

/* =========================
   MARIO CONTROLS
   SPACE IS EXCLUSIVE TO GAME
========================= */

window.addEventListener("keydown", event => {
    if (
        event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "KeyW"
    ) {
        // Prevent page scrolling and never pass these keys to calculator.
        event.preventDefault();
        jump();
    }
});

/* =========================
   CALCULATOR
========================= */

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

let expression = "";
let rootOpen = false;
let justCalculated = false;

function formatNumber(number) {
    if (!Number.isFinite(number)) return "Error";
    if (Object.is(number, -0)) number = 0;

    return String(Number(number.toPrecision(12)));
}

function calculateExpression(value) {
    if (!value) return 0;

    // Convert square-root notation into Math.sqrt.
    const safeExpression = value.replace(
        /√\(([^()]*)\)/g,
        "Math.sqrt($1)"
    );

    // Only numeric expressions and calculator operators are allowed.
    if (!/^[0-9+\-*/().\sMathsqrt]+$/.test(safeExpression)) {
        return null;
    }

    if (/Math(?!\.sqrt)|sqrt(?!\()/.test(safeExpression)) {
        return null;
    }

    try {
        const result = Function(
            '"use strict"; return (' + safeExpression + ');'
        )();

        if (typeof result !== "number" || !Number.isFinite(result)) {
            return null;
        }

        return result;
    } catch {
        return null;
    }
}

function renderCalc() {
    expressionDisplay.textContent = expression || "0";

    if (!expression) {
        resultDisplay.textContent = "0";
        return;
    }

    const value = calculateExpression(expression);

    resultDisplay.textContent =
        value === null ? " " : formatNumber(value);
}

function clearCalc() {
    expression = "";
    rootOpen = false;
    justCalculated = false;
    renderCalc();
}

function addDigit(value) {
    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    if (rootOpen) {
        expression = expression.slice(0, -1) + value + ")";
    } else {
        expression += value;
    }

    renderCalc();
}

function addDecimal() {
    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    if (rootOpen) {
        const inside = expression.match(/√\(([^()]*)\)$/);

        if (inside && !inside[1].includes(".")) {
            expression = expression.slice(0, -1) + ".)";
        }
    } else {
        const lastNumber = expression.match(/(\d+\.?\d*)$/);

        if (!lastNumber || !lastNumber[1].includes(".")) {
            expression += ".";
        }
    }

    renderCalc();
}

function addOperator(operator) {
    if (rootOpen) rootOpen = false;

    if (!expression) {
        if (operator === "-") expression = "-";
        renderCalc();
        return;
    }

    if (/[+\-*/.]$/.test(expression)) {
        expression = expression.slice(0, -1) + operator;
    } else {
        expression += operator;
    }

    justCalculated = false;
    renderCalc();
}

function squareRoot() {
    if (rootOpen) return;

    justCalculated = false;

    const lastNumber = expression.match(/(\d+\.?\d*|\.\d+)$/);

    if (lastNumber) {
        const number = Number(lastNumber[0]);

        if (number < 0) {
            resultDisplay.textContent = "Error";
            return;
        }

        expression =
            expression.slice(0, -lastNumber[0].length) +
            formatNumber(Math.sqrt(number));
    } else if (!expression || /[+\-*/]$/.test(expression)) {
        expression += "√(";
        rootOpen = true;
    } else {
        const value = calculateExpression(expression);

        if (value === null || value < 0) {
            resultDisplay.textContent = "Error";
            return;
        }

        expression = formatNumber(Math.sqrt(value));
    }

    renderCalc();
}

function squareValue() {
    if (!expression || /[+\-*/.]$/.test(expression)) return;

    rootOpen = false;

    const lastNumber = expression.match(/(\d+\.?\d*|\.\d+)$/);

    if (lastNumber) {
        const number = Number(lastNumber[0]);

        expression =
            expression.slice(0, -lastNumber[0].length) +
            formatNumber(number * number);
    } else {
        const value = calculateExpression(expression);

        if (value === null) {
            resultDisplay.textContent = "Error";
            return;
        }

        expression = formatNumber(value * value);
    }

    justCalculated = false;
    renderCalc();
}

function backspace() {
    if (rootOpen) {
        expression = expression.slice(0, -2) + ")";
        rootOpen = false;
    } else {
        expression = expression.slice(0, -1);
    }

    justCalculated = false;
    renderCalc();
}

function calculateResult() {
    rootOpen = false;
    expression = expression.replace(/[+\-*/.]$/, "");

    if (!expression) {
        renderCalc();
        return;
    }

    const value = calculateExpression(expression);

    if (value === null) {
        resultDisplay.textContent = "Error";
        return;
    }

    expression = formatNumber(value);
    justCalculated = true;
    renderCalc();
}

document.querySelector(".keys").addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button || calculatorLocked) return;

    if (button.dataset.value !== undefined) {
        const value = button.dataset.value;

        if (/^\d$/.test(value)) {
            addDigit(value);
        } else if (value === ".") {
            addDecimal();
        } else {
            addOperator(value);
        }

        return;
    }

    switch (button.dataset.action) {
        case "clear":
            clearCalc();
            break;
        case "backspace":
            backspace();
            break;
        case "sqrt":
            squareRoot();
            break;
        case "square":
            squareValue();
            break;
        case "equals":
            calculateResult();
            break;
    }
});

/* =========================
   CALCULATOR KEYBOARD
   SPACE IS IGNORED HERE
========================= */

window.addEventListener("keydown", event => {
    // These keys belong only to Mario.
    if (
        event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "KeyW"
    ) {
        return;
    }

    if (calculatorLocked) return;

    if (/^\d$/.test(event.key)) {
        addDigit(event.key);
    } else if (event.key === ".") {
        addDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        addOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculateResult();
    } else if (event.key === "Backspace") {
        backspace();
    } else if (event.key === "Escape") {
        clearCalc();
    }
});

/* =========================
   START GAME
========================= */

setCalculatorLocked(false);
renderCalc();
drawScene();
requestAnimationFrame(gameLoop);
