// Run: node starter/test.js <stage>   (1 to 4; earlier stages run too)
const assert = require('node:assert');
const { shortestPath, findRoute, collectAll } = require('./path');

const floor = (...rows) => rows.join('\n');
const STEP = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
const ARROW = { '^': 'U', v: 'D', '<': 'L', '>': 'R' };

// Walks a route and checks every move is legal and that it ends on T.
function replay(text, route) {
  const rows = text.split('\n');
  let r = rows.findIndex((row) => row.includes('S'));
  let c = rows[r].indexOf('S');
  const keys = new Set();
  for (const move of route) {
    const arrow = ARROW[rows[r][c]];
    assert.ok(!arrow || arrow === move, `left a conveyor the wrong way at ${r},${c}`);
    r += STEP[move][0];
    c += STEP[move][1];
    const cell = rows[r]?.[c];
    assert.ok(cell && cell !== '#', `walked into a wall or off the grid at ${r},${c}`);
    if (/[a-f]/.test(cell)) keys.add(cell);
    if (/[A-F]/.test(cell)) assert.ok(keys.has(cell.toLowerCase()), `no key for door ${cell}`);
  }
  assert.strictEqual(rows[r][c], 'T', 'route does not end on T');
}

function bigFloor(size, parcels) {
  const rows = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => (r % 4 === 2 && c % 17 !== 0 ? '#' : '.')),
  );
  rows[0][0] = 'S';
  for (let i = 0; i < parcels; i++) rows[(i * 61 + 7) % size][(i * 97 + 13) % size] = '*';
  return rows.map((row) => row.join('')).join('\n');
}

const stages = {
  1: {
    'straight corridor': () => assert.strictEqual(shortestPath(floor('S...T')), 4),
    'takes the short way, not the first way found': () =>
      assert.strictEqual(shortestPath(floor('S....', '.###.', '.....', '.###.', '....T')), 8),
    'works when the floor is wider than it is tall': () =>
      assert.strictEqual(shortestPath(floor('S.....', '#####.', 'T.....')), 12),
    'returns -1 when the target is walled off': () =>
      assert.strictEqual(shortestPath(floor('S.#T', '..#.')), -1),
  },
  2: {
    'a door with no key is a wall': () => assert.strictEqual(shortestPath(floor('S.A.T')), -1),
    'goes back for the key': () => assert.strictEqual(shortestPath(floor('a.S.A.T')), 8),
    'two keys, in order': () =>
      assert.strictEqual(shortestPath(floor('S.a.A.b.B.T')), 10),
    'a key behind its own door cannot be used': () =>
      assert.strictEqual(shortestPath(floor('SA.a', '#.#.', 'T###')), -1),
    'ignores a key it does not need': () => assert.strictEqual(shortestPath(floor('a..S.T')), 2),
  },
  3: {
    'cannot walk against a conveyor': () => assert.strictEqual(shortestPath(floor('S<T')), -1),
    'rides a conveyor': () => assert.strictEqual(findRoute(floor('S>>T')), 'RRR'),
    'goes round a conveyor that pushes back': () => {
      const text = floor('S.<.T', '.....');
      const route = findRoute(text);
      assert.strictEqual(route.length, 6);
      replay(text, route);
    },
    'route collects the key on the way': () => {
      const text = floor('a.S.A.T');
      const route = findRoute(text);
      assert.strictEqual(route, 'LLRRRRRR');
      replay(text, route);
    },
    'no route is null': () => assert.strictEqual(findRoute(floor('S#T')), null),
  },
  4: {
    'no parcels': () => assert.strictEqual(collectAll(floor('S..')), 0),
    'parcels on both sides': () => assert.strictEqual(collectAll(floor('*.S..*')), 7),
    'an unreachable parcel': () => assert.strictEqual(collectAll(floor('S*#*')), -1),
    'conveyors make the order matter': () =>
      assert.strictEqual(collectAll(floor('*.S>*', '.....')), 6),
    'nearest parcel first is not enough': () => assert.strictEqual(collectAll(floor('*.S*....*')), 10),
    '200 by 200 with 12 parcels in under 2 seconds': () => {
      const text = bigFloor(200, 12);
      const started = Date.now();
      assert.strictEqual(collectAll(text), EXPECTED_BIG);
      assert.ok(Date.now() - started < 2000, 'too slow');
    },
  },
};

const EXPECTED_BIG = 830;

const upTo = Number(process.argv[2] || 4);
let failed = 0;
for (const [stage, tests] of Object.entries(stages)) {
  if (Number(stage) > upTo) continue;
  for (const [name, test] of Object.entries(tests)) {
    try {
      test();
      console.log(`  ok    stage ${stage}: ${name}`);
    } catch (error) {
      failed++;
      console.log(`  FAIL  stage ${stage}: ${name}\n        ${error.message.split('\n')[0]}`);
    }
  }
}
console.log(failed ? `\n${failed} failing` : '\nall passing');
process.exitCode = failed ? 1 : 0;
