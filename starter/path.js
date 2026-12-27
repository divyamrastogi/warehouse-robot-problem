const { parseGrid, find, inBounds } = require('./grid');

const MOVES = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };

function shortestPath(text) {
  const grid = parseGrid(text);
  const [start] = find(grid, 'S');
  const queue = [{ r: start[0], c: start[1], steps: 0 }];
  const seen = new Set([start.join(',')]);

  while (queue.length > 0) {
    const { r, c, steps } = queue.pop();
    if (grid.rows[r][c] === 'T') return steps;
    for (const [dr, dc] of Object.values(MOVES)) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(grid, nr, nc) || grid.rows[nr][nc] === '#') continue;
      if (seen.has(`${nr},${nc}`)) continue;
      seen.add(`${nr},${nc}`);
      queue.push({ r: nr, c: nc, steps: steps + 1 });
    }
  }
  return 0;
}

function findRoute(text) {
  throw new Error('stage 3: not implemented');
}

function collectAll(text) {
  throw new Error('stage 4: not implemented');
}

module.exports = { shortestPath, findRoute, collectAll, MOVES };
