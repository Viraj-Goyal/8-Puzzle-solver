let board = [1,2,3,4,5,6,7,8,0];
const goal = "123456780";

const boardDiv = document.getElementById("board");

function render() {
  boardDiv.innerHTML = "";
  board.forEach((val, i) => {
    const tile = document.createElement("div");
    tile.className = "tile" + (val === 0 ? " empty" : "");
    tile.innerText = val !== 0 ? val : "";
    tile.onclick = () => moveTile(i);
    boardDiv.appendChild(tile);
  });
}

function moveTile(i) {
  const zero = board.indexOf(0);
  const validMoves = [zero-1, zero+1, zero-3, zero+3];

  if (validMoves.includes(i)) {
    [board[i], board[zero]] = [board[zero], board[i]];
    render();
  }
}

// Shuffle
function shuffle() {
  for (let i = 0; i < 100; i++) {
    const moves = getNeighbors(board.join(""));
    const rand = moves[Math.floor(Math.random() * moves.length)];
    board = rand.split("").map(Number);
  }
  render();
}

// Reset
function resetBoard() {
  board = [1,2,3,4,5,6,7,8,0];
  render();
}

// Manhattan Distance
function manhattan(state) {
  let dist = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] === '0') continue;
    let val = state[i] - 1;
    let x = Math.floor(i/3), y = i%3;
    let gx = Math.floor(val/3), gy = val%3;
    dist += Math.abs(x-gx) + Math.abs(y-gy);
  }
  return dist;
}

// Get neighbors
function getNeighbors(state) {
  let res = [];
  let zero = state.indexOf('0');
  let x = Math.floor(zero/3), y = zero%3;

  let dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  for (let [dx,dy] of dirs) {
    let nx = x+dx, ny = y+dy;
    if (nx>=0 && nx<3 && ny>=0 && ny<3) {
      let arr = state.split('');
      [arr[x*3+y], arr[nx*3+ny]] = [arr[nx*3+ny], arr[x*3+y]];
      res.push(arr.join(''));
    }
  }
  return res;
}

// Solvability check
function isSolvable(arr) {
  let inv = 0;
  for (let i = 0; i < 9; i++) {
    for (let j = i+1; j < 9; j++) {
      if (arr[i] && arr[j] && arr[i] > arr[j]) inv++;
    }
  }
  return inv % 2 === 0;
}

// A* Solve
function solve() {
  const start = board.join("");

  if (!isSolvable(board)) {
    document.getElementById("status").innerText = "❌ Not solvable";
    return;
  }

  let startTime = performance.now();

  let pq = [];
  let visited = new Set();

  pq.push({ state: start, g: 0, h: manhattan(start), path: [] });

  while (pq.length) {
    pq.sort((a,b) => (a.g+a.h)-(b.g+b.h));
    let cur = pq.shift();

    if (cur.state === goal) {
      let endTime = performance.now();
      animate(cur.path);
      document.getElementById("steps").innerText = "Steps: " + cur.g;
      document.getElementById("time").innerText = "Time: " + (endTime-startTime).toFixed(2) + " ms";
      return;
    }

    if (visited.has(cur.state)) continue;
    visited.add(cur.state);

    let neighbors = getNeighbors(cur.state);

    for (let next of neighbors) {
      if (!visited.has(next)) {
        pq.push({
          state: next,
          g: cur.g+1,
          h: manhattan(next),
          path: [...cur.path, next]
        });
      }
    }
  }
}

// Animation
function animate(path) {
  let i = 0;
  const interval = setInterval(() => {
    if (i >= path.length) {
      clearInterval(interval);
      return;
    }
    board = path[i].split("").map(Number);
    render();
    i++;
  }, 400);
}

render();