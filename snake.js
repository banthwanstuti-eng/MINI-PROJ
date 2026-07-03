// ----- Setup -----
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE; // 20x20 grid

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const finalScoreEl = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

let snake, direction, nextDirection, food, score, highScore, gameLoopId, gameSpeed;

highScore = Number(localStorage.getItem('snakeHighScore')) || 0;
highScoreEl.textContent = highScore;

// ----- Game State -----
function resetState() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  gameSpeed = 120; // ms per tick
  scoreEl.textContent = score;
  placeFood();
  gameOverScreen.classList.remove('active');
}

function placeFood() {
  let validSpot = false;
  while (!validSpot) {
    food = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT)
    };
    validSpot = !snake.some(segment => segment.x === food.x && segment.y === food.y);
  }
}

// ----- Drawing -----
function drawCell(x, y, color, glow = false) {
  ctx.fillStyle = color;
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  } else {
    ctx.shadowBlur = 0;
  }
  ctx.fillRect(x * GRID_SIZE + 1, y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
  ctx.shadowBlur = 0;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Food
  drawCell(food.x, food.y, '#ff5555', true);

  // Snake
  snake.forEach((segment, index) => {
    const color = index === 0 ? '#98ff33' : '#7cfc00';
    drawCell(segment.x, segment.y, color, index === 0);
  });
}

// ----- Game Logic -----
function update() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Wall collision
  if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
    endGame();
    return;
  }

  // Self collision
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  // Food collision
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
    if (gameSpeed > 60) {
      gameSpeed -= 2; // speed up slightly as score increases
    }
  } else {
    snake.pop();
  }
}

function gameTick() {
  update();
  if (!gameOverScreen.classList.contains('active')) {
    draw();
    gameLoopId = setTimeout(gameTick, gameSpeed);
  }
}

function endGame() {
  clearTimeout(gameLoopId);
  gameOverScreen.classList.add('active');
  finalScoreEl.textContent = score;

  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('snakeHighScore', highScore);
  }
}

function startGame() {
  resetState();
  startBtn.style.display = 'none';
  draw();
  clearTimeout(gameLoopId);
  gameLoopId = setTimeout(gameTick, gameSpeed);
}

// ----- Input Handling -----
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      if (direction.y === 0) nextDirection = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      if (direction.y === 0) nextDirection = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      if (direction.x === 0) nextDirection = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      if (direction.x === 0) nextDirection = { x: 1, y: 0 };
      break;
  }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Draw an initial empty-ish board before the game starts
resetState();
draw();