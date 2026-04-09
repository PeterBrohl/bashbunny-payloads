const canvas = document.getElementById('life-canvas');
const ctx = canvas.getContext('2d');

const runButton = document.getElementById('toggle-run');
const stepButton = document.getElementById('step');
const randomizeButton = document.getElementById('randomize');
const clearButton = document.getElementById('clear');
const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speed-value');

const CELL_SIZE = 10;
const COLS = Math.floor(canvas.width / CELL_SIZE);
const ROWS = Math.floor(canvas.height / CELL_SIZE);

let running = false;
let lastFrameTime = 0;
let fps = Number(speedInput.value);

let grid = createGrid();
let nextGrid = createGrid();

function createGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function draw() {
  ctx.fillStyle = '#0a0f1f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      ctx.strokeStyle = '#253157';
      ctx.strokeRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);

      if (grid[row][col]) {
        ctx.fillStyle = '#86efac';
        ctx.fillRect(
          col * CELL_SIZE + 1,
          row * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2,
        );
      }
    }
  }
}

function countNeighbors(row, col) {
  let total = 0;

  for (let y = -1; y <= 1; y += 1) {
    for (let x = -1; x <= 1; x += 1) {
      if (x === 0 && y === 0) {
        continue;
      }

      const neighborRow = row + y;
      const neighborCol = col + x;

      if (
        neighborRow >= 0 &&
        neighborRow < ROWS &&
        neighborCol >= 0 &&
        neighborCol < COLS
      ) {
        total += grid[neighborRow][neighborCol];
      }
    }
  }

  return total;
}

function stepSimulation() {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const alive = grid[row][col] === 1;
      const neighbors = countNeighbors(row, col);

      if (alive && (neighbors < 2 || neighbors > 3)) {
        nextGrid[row][col] = 0;
      } else if (!alive && neighbors === 3) {
        nextGrid[row][col] = 1;
      } else {
        nextGrid[row][col] = grid[row][col];
      }
    }
  }

  [grid, nextGrid] = [nextGrid, grid];
  draw();
}

function animate(timestamp) {
  if (!running) {
    return;
  }

  const frameInterval = 1000 / fps;

  if (timestamp - lastFrameTime >= frameInterval) {
    lastFrameTime = timestamp;
    stepSimulation();
  }

  requestAnimationFrame(animate);
}

function toggleRunning() {
  running = !running;
  runButton.textContent = running ? 'Pause' : 'Start';

  if (running) {
    requestAnimationFrame(animate);
  }
}

function randomize() {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      grid[row][col] = Math.random() > 0.72 ? 1 : 0;
    }
  }

  draw();
}

function clearGrid() {
  grid = createGrid();
  nextGrid = createGrid();
  draw();
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const col = Math.floor((x / rect.width) * COLS);
  const row = Math.floor((y / rect.height) * ROWS);

  if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
    grid[row][col] = grid[row][col] ? 0 : 1;
    draw();
  }
});

runButton.addEventListener('click', toggleRunning);
stepButton.addEventListener('click', stepSimulation);
randomizeButton.addEventListener('click', randomize);
clearButton.addEventListener('click', clearGrid);

speedInput.addEventListener('input', () => {
  fps = Number(speedInput.value);
  speedValue.textContent = String(fps);
});

draw();
