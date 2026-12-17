// Board coordinates are independent of pixels and frame rate.
export const COLS = 10;
export const ROWS = 15;
const BOOST_MS = 20000;
const SPEED_STEP_MS = 30000;
const CLEAR_POINTS = [0, 1, 3, 6, 10];
const shapes = [
  ['11'],                  // pair
  ['10', '11'],            // corner
  ['111'],
  ['1'],
  ['111', '101'],          // bridge
  ['11', '11'],
  ['010', '111', '010'],   // flower
  ['1111'],                // long bar
];
export function shape(index, color) {
  const cells = [];
  shapes[index].forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === '1') cells.push({x, y});
  }));
  return {cells, color, width: shapes[index][0].length, height: shapes[index].length};
}
export const reward = clears =>
  clears.reduce((total, rows) => total + CLEAR_POINTS[Math.abs(rows)] * (rows < 0 ? 2 : 1), 0);

const emptyRow = () => Array(COLS).fill(null);
const stateKeys = ['board','active','next','bag','lines','pieces','clears','playTime','boostRemaining','phase','full','chain'];
const copyState = source => structuredClone(Object.fromEntries(stateKeys.map(key => [key, source[key]])));
const integer = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const turnPiece = piece => ({
  cells:piece.cells.map(c => ({x:piece.height-1-c.y, y:c.x})), width:piece.height, height:piece.width
});

function validPiece(piece, rotations) {
  if (!integer(piece?.color, 5) || !Array.isArray(piece.cells)) return false;
  return shapes.some((_, index) => {
    let candidate = shape(index, piece.color);
    if (candidate.cells.length !== piece.cells.length) return false;
    for (let i = 0; i < rotations; i++) {
      if (candidate.width === piece.width && candidate.height === piece.height &&
          candidate.cells.every(({x,y}, j) => piece.cells[j]?.x === x && piece.cells[j]?.y === y)) return true;
      candidate = turnPiece(candidate);
    }
    return false;
  });
}

export class BlockGame {
  constructor(random = Math.random) {
    this.random = random;
    this.bag = [];
    this.board = Array.from({length:ROWS}, emptyRow);
    this.lines = 0;
    this.clears = [];
    this.playTime = 0;
    this.boostRemaining = 0;
    this.pieces = 0;
    this.chain = 0;
    this.full = [];
    this.phase = 'fall';
    // An inviting first move: a pair of pink blocks fits the central opening.
    ['0........3','44......33','1111..2222'].forEach((row, i) => {
      this.board[ROWS - 3 + i] = [...row].map((cell, x) => cell === '.' ? null :
        {color:Number(cell), face: (i === 1 && x === COLS-2) || (i === 2 && x === 1)});
    });
    this.next = shape(0, 0);
    this.spawn(shape(1, 2));
  }

  get level() { return 1 + Math.floor(this.playTime / SPEED_STEP_MS); }
  get speed() { return 1 + (this.level - 1) / 10; }
  get delay() { return 740 / this.speed; }
  get points() { return reward(this.clears); }

  snapshot() {
    return {version:1, ...copyState(this)};
  }

  static restore(state, random = Math.random) {
    if (state?.version !== 1) return null;
    const {board, active, next, bag, lines, pieces, clears, playTime, boostRemaining, phase, full, chain} = state;
    if (!Array.isArray(board) || board.length !== ROWS || !board.every(row =>
        Array.isArray(row) && row.length === COLS && row.every(cell => cell === null ||
          (integer(cell?.color,5) && (cell.face === undefined || typeof cell.face === 'boolean'))))) return null;
    if (!validPiece(next,1) || !Array.isArray(bag) || bag.length > 12 ||
        !bag.every(id => integer(id, shapes.length-1))) return null;
    if (!integer(lines) || !integer(pieces) || !Array.isArray(clears) || !integer(chain,clears.length) ||
        !Number.isFinite(playTime) || playTime < 0 || !Number.isFinite(boostRemaining) ||
        boostRemaining < 0 || boostRemaining > BOOST_MS) return null;
    let total = 0, unlocked = false;
    for (const rows of clears) {
      if (!Number.isInteger(rows) || !rows || Math.abs(rows) > 4 || (rows < 0 && !unlocked)) return null;
      if (rows === 4) unlocked = true;
      total += Math.abs(rows);
    }
    if (lines !== total || (boostRemaining && !unlocked)) return null;
    if (!Array.isArray(full) || !full.every((y,i) => integer(y,ROWS-1) && (!i || y > full[i-1]))) return null;
    if (phase === 'fall') {
      if (full.length || !validPiece(active,4) || !integer(active.x,COLS-1) || !integer(active.y,ROWS-1)) return null;
    } else if (phase === 'pop' || phase === 'settle') {
      if (active !== null || !chain || !full.length || full.length > lines) return null;
    } else return null;
    if (phase !== 'settle' && board.some((row,y) => row.every(Boolean) !== full.includes(y))) return null;
    const game = Object.assign(new BlockGame(random), copyState(state));
    return active && !game.fits(active,active.x,active.y) ? null : game;
  }

  advanceTime(ms) {
    if (ms <= 0 || this.phase === 'over') return;
    this.playTime += ms;
    this.boostRemaining = Math.max(0, this.boostRemaining - ms);
  }

  drawPiece() {
    if (!this.bag.length) this.bag = [0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 7];
    const type = this.bag.splice(Math.floor(this.random() * this.bag.length), 1)[0];
    return shape(type, Math.floor(this.random() * 6));
  }

  fits(piece, x, y) {
    return piece.cells.every(c => x+c.x >= 0 && x+c.x < COLS && y+c.y >= 0 &&
      y+c.y < ROWS && !this.board[y + c.y][x + c.x]);
  }

  spawn(next = this.drawPiece()) {
    const piece = this.next;
    this.next = next;
    this.active = {...piece, x:Math.floor((COLS - piece.width)/2), y:0};
    this.phase = this.fits(piece, this.active.x, 0) ? 'fall' : 'over';
    if (this.phase === 'over') this.active = null;
  }

  landingY() {
    const p = this.active;
    let y = p.y;
    while (this.fits(p, p.x, y+1)) y++;
    return y;
  }

  move(dx, dy) {
    const p = this.active;
    if (!p || !this.fits(p, p.x+dx, p.y+dy)) return false;
    p.x += dx;
    p.y += dy;
    return true;
  }

  rotate() {
    const p = this.active;
    if (!p) return false;
    const turn = turnPiece(p);
    const center = Math.floor((p.width-1)/2) - Math.floor((p.height-1)/2);
    // A vertical bar against the right wall needs three cells of clearance.
    const offsets = [center,0,1,-1,2,-2];
    if (turn.width === 4) offsets.push(-3);
    for (const dx of offsets) {
      const y = Math.min(p.y, ROWS - turn.height);
      if (!this.fits(turn, p.x+dx, y)) continue;
      Object.assign(p, turn, {x:p.x+dx, y});
      return true;
    }
    return false;
  }

  lock() {
    const p = this.active;
    if (!p || this.fits(p, p.x, p.y+1)) return;
    p.cells.forEach(({x,y}, i) => {
      this.board[p.y+y][p.x+x] = {color:p.color, face:i === 0};
    });
    this.active = null;
    this.pieces++;
    this.chain = 0;
    this.scan();
  }

  scan() {
    this.full = [];
    this.board.forEach((row, y) => { if (row.every(Boolean)) this.full.push(y); });
    if (this.full.length) {
      this.phase = 'pop';
      this.chain++;
      this.lines += this.full.length;
      // Score this wave before starting or refreshing the boost.
      const sign = this.boostRemaining > 0 ? -1 : 1;
      for (let rows = this.full.length; rows > 0; rows -= 4) {
        this.clears.push(sign * Math.min(rows, 4));
      }
      if (this.full.length >= 4) this.boostRemaining = BOOST_MS;
    } else this.spawn();
  }

  // When a row pops, the studs release. Loose blocks settle independently,
  // so the same placement can start a second or third wave of pops.
  release() {
    if (this.phase !== 'pop') return [];
    for (const y of this.full) this.board[y] = emptyRow();
    const drops = [];
    for (let x=0; x<COLS; x++) {
      let to = ROWS-1;
      for (let y=ROWS-1; y>=0; y--) {
        const cell = this.board[y][x];
        if (!cell) continue;
        if (to !== y) {
          this.board[to][x] = cell;
          this.board[y][x] = null;
          drops.push({cell, distance: to-y});
        }
        to--;
      }
    }
    this.phase = 'settle';
    return drops;
  }
}
