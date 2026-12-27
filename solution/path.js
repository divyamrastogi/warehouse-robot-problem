const { parseGrid, find, inBounds } = require('./grid');

const MOVES = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
const ARROW = { '^': 'U', v: 'D', '<': 'L', '>': 'R' };
const KEY_STATES = 64; // six keys, one bit each

const bit = (char) => 1 << (char.toLowerCase().charCodeAt(0) - 97);

// Breadth-first search over (cell, keys held). Calls visit(state) in distance order
// and stops as soon as it returns true. Parcels and conveyors need no extra state.
function search(grid, start, visit) {
  const { rows, width, height } = grid;
  const size = width * height * KEY_STATES;
  const dist = new Int32Array(size).fill(-1);
  const parent = new Int32Array(size);
  const move = new Array(size);
  const queue = new Int32Array(size);
  const first = (start[0] * width + start[1]) * KEY_STATES;
  let head = 0;
  let tail = 0;
  dist[first] = 0;
  queue[tail++] = first;

  while (head < tail) {
    const state = queue[head++];
    const cell = Math.floor(state / KEY_STATES);
    const keys = state % KEY_STATES;
    const r = Math.floor(cell / width);
    const c = cell % width;
    if (visit({ state, r, c, steps: dist[state] })) return { end: state, dist, parent, move, first };

    const arrow = ARROW[rows[r][c]];
    for (const name of arrow ? [arrow] : 'UDLR') {
      const nr = r + MOVES[name][0];
      const nc = c + MOVES[name][1];
      if (!inBounds(grid, nr, nc)) continue;
      const char = rows[nr][nc];
      if (char === '#') continue;
      if (char >= 'A' && char <= 'F' && !(keys & bit(char))) continue;
      const nextKeys = char >= 'a' && char <= 'f' ? keys | bit(char) : keys;
      const next = (nr * width + nc) * KEY_STATES + nextKeys;
      if (dist[next] !== -1) continue;
      dist[next] = dist[state] + 1;
      parent[next] = state;
      move[next] = name;
      queue[tail++] = next;
    }
  }
  return { end: -1, dist, parent, move, first };
}

function findRoute(text) {
  const grid = parseGrid(text);
  const [start] = find(grid, 'S');
  const { end, parent, move, first } = search(grid, start, ({ r, c }) => grid.rows[r][c] === 'T');
  if (end === -1) return null;
  const route = [];
  for (let state = end; state !== first; state = parent[state]) route.push(move[state]);
  return route.reverse().join('');
}

function shortestPath(text) {
  const route = findRoute(text);
  return route === null ? -1 : route.length;
}

// Distances between the start and every parcel, then a bitmask DP over the visiting order.
// One search per point: O(k * cells). DP: O(2^k * k^2). Conveyors make distances one-way.
function collectAll(text) {
  const grid = parseGrid(text);
  const [start] = find(grid, 'S');
  const parcels = find(grid, '*');
  const k = parcels.length;
  if (k === 0) return 0;

  const points = [start, ...parcels];
  const between = points.map((from) => {
    const row = new Array(points.length).fill(Infinity);
    const wanted = new Map(points.map(([r, c], i) => [r * grid.width + c, i]));
    search(grid, from, ({ r, c, steps }) => {
      const i = wanted.get(r * grid.width + c);
      if (i !== undefined) row[i] = Math.min(row[i], steps);
      return false;
    });
    return row;
  });

  const best = Array.from({ length: 1 << k }, () => new Array(k).fill(Infinity));
  for (let i = 0; i < k; i++) best[1 << i][i] = between[0][i + 1];
  for (let mask = 1; mask < 1 << k; mask++) {
    for (let last = 0; last < k; last++) {
      if (best[mask][last] === Infinity) continue;
      for (let next = 0; next < k; next++) {
        if (mask & (1 << next)) continue;
        const cost = best[mask][last] + between[last + 1][next + 1];
        const m = mask | (1 << next);
        if (cost < best[m][next]) best[m][next] = cost;
      }
    }
  }
  const answer = Math.min(...best[(1 << k) - 1]);
  return answer === Infinity ? -1 : answer;
}

module.exports = { shortestPath, findRoute, collectAll, MOVES };
