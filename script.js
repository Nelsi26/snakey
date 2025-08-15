const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const overlay = document.getElementById('overlay');
const gameOverModal = document.getElementById('gameOverModal');
const gameOverMessage = document.getElementById('gameOverMessage');
const restartBtn = document.getElementById('restartBtn');

const box = 20;
let snake = [];
let direction = null;
let movementInterval = null;
let score = 0;
let foodItems = [];
const foodCount = 30;

// Colores pastel para la comida (sin rosa)
const foodColors = ['#a8dadc', '#cdb4db', '#ffb347', '#b5ead7']; // celeste, lavanda, melocotón, menta

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);

function startGame() {
  resizeCanvas();
  overlay.style.display = 'none';
  gameOverModal.style.display = 'none';
  startBtn.style.display = 'none'; // ocultar botón iniciar
  score = 0;
  direction = null;
  scoreDisplay.textContent = 'Puntaje: 0';

  const startX = Math.floor(canvas.width / 2 / box) * box;
  const startY = Math.floor(canvas.height / 2 / box) * box;
  snake = [{ x: startX, y: startY }];
  generateFoodItems();

  if (movementInterval) clearInterval(movementInterval);
  drawGame();
}

startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;

  let newDir = null;
  if (e.key === 'ArrowLeft') newDir = 'LEFT';
  else if (e.key === 'ArrowRight') newDir = 'RIGHT';
  else if (e.key === 'ArrowUp') newDir = 'UP';
  else if (e.key === 'ArrowDown') newDir = 'DOWN';

  if (direction === newDir) return; // misma dirección, no hacer nada

  // No permitir cambio a dirección opuesta
  if (
    (direction === 'LEFT' && newDir === 'RIGHT') ||
    (direction === 'RIGHT' && newDir === 'LEFT') ||
    (direction === 'UP' && newDir === 'DOWN') ||
    (direction === 'DOWN' && newDir === 'UP')
  ) {
    return;
  }

  direction = newDir;
  if (movementInterval) clearInterval(movementInterval);
  movementInterval = setInterval(() => {
    moveSnake();
    drawGame();
  }, 100);
});

document.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    direction = null;
    clearInterval(movementInterval);
  }
});

// Añadido: reiniciar con tecla Enter cuando el modal está visible
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && gameOverModal.style.display === 'flex') {
    restartBtn.click();
  }
});

restartBtn.addEventListener('click', () => {
  gameOverModal.style.display = 'none';
  overlay.style.display = 'none';
  startGame();
});

function generateFoodItems() {
  foodItems = [];
  const cols = Math.floor(canvas.width / box);
  const rows = Math.floor(canvas.height / box);

  while (foodItems.length < foodCount) {
    const newFood = {
      x: Math.floor(Math.random() * cols) * box,
      y: Math.floor(Math.random() * rows) * box,
      color: foodColors[Math.floor(Math.random() * foodColors.length)]
    };

    if (!snake.some(seg => seg.x === newFood.x && seg.y === newFood.y)) {
      foodItems.push(newFood);
    }
  }
}

function drawGame() {
  ctx.fillStyle = '#fff0f5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Dibujar comida con colores pastel y forma circular
  for (const f of foodItems) {
    ctx.fillStyle = f.color;
    drawRoundedCircle(f.x + box / 2, f.y + box / 2, box / 2.5);
  }

  // Dibujar serpiente como línea continua, gruesa y redondeada
  ctx.strokeStyle = '#ff99cc';  // color principal
  ctx.lineWidth = box;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  for (let i = 0; i < snake.length; i++) {
    const seg = snake[i];
    const x = seg.x + box / 2;
    const y = seg.y + box / 2;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Cabeza destacada
  ctx.fillStyle = '#ff66aa'; // rosa fuerte para cabeza
  const head = snake[0];
  ctx.beginPath();
  ctx.arc(head.x + box / 2, head.y + box / 2, box / 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoundedCircle(cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function moveSnake() {
  if (!direction) return;

  const head = { x: snake[0].x, y: snake[0].y };

  if (direction === 'LEFT') head.x -= box;
  else if (direction === 'RIGHT') head.x += box;
  else if (direction === 'UP') head.y -= box;
  else if (direction === 'DOWN') head.y += box;

  if (
    head.x < 0 || head.x >= canvas.width ||
    head.y < 0 || head.y >= canvas.height ||
    collision(head, snake)
  ) {
    clearInterval(movementInterval);
    gameOverMessage.textContent = `¡Juego terminado! Puntaje: ${score}`;
    gameOverModal.style.display = 'flex';
    overlay.style.display = 'flex';
    return;
  }

  let ateFood = false;
  foodItems = foodItems.filter(f => {
    if (f.x === head.x && f.y === head.y) {
      ateFood = true;
      score++;
      scoreDisplay.textContent = 'Puntaje: ' + score;
      return false;
    }
    return true;
  });

  if (ateFood && foodItems.length < foodCount) {
    generateFoodItems();
  } else if (!ateFood) {
    snake.pop();
  }

  snake.unshift(head);
}

function collision(head, array) {
  return array.some(segment => segment.x === head.x && segment.y === head.y);
}
function endGame() {
  clearInterval(movementInterval);
  gameOverMessage.textContent = `¡Juego terminado! Puntaje: ${score}`;
  gameOverModal.classList.add('show');  // Usa clase en vez de style.display
  overlay.style.display = 'flex';
}

restartBtn.addEventListener('click', () => {
  gameOverModal.classList.remove('show');
  overlay.style.display = 'none';
  startGame();
});

// Enter para reiniciar cuando el modal está visible
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && gameOverModal.classList.contains('show')) {
    restartBtn.click();
  }
});

// Controles táctiles
const upBtn = document.getElementById('upBtn');
const downBtn = document.getElementById('downBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

function setDirection(newDir) {
  if (
    (direction === 'LEFT' && newDir === 'RIGHT') ||
    (direction === 'RIGHT' && newDir === 'LEFT') ||
    (direction === 'UP' && newDir === 'DOWN') ||
    (direction === 'DOWN' && newDir === 'UP')
  ) return;

  direction = newDir;

  if (movementInterval) clearInterval(movementInterval);
  movementInterval = setInterval(() => {
    moveSnake();
    drawGame();
  }, 100);
}

upBtn.addEventListener('click', () => setDirection('UP'));
downBtn.addEventListener('click', () => setDirection('DOWN'));
leftBtn.addEventListener('click', () => setDirection('LEFT'));
rightBtn.addEventListener('click', () => setDirection('RIGHT'));




