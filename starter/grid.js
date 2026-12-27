function parseGrid(text) {
  const rows = text.trim().split('\n').map((row) => row.trim());
  return { rows, height: rows.length, width: rows[0].length };
}

function find(grid, char) {
  const found = [];
  grid.rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === char) found.push([r, c]);
  });
  return found;
}

function inBounds(grid, r, c) {
  return r >= 0 && c >= 0 && r < grid.rows.length && c < grid.rows.length;
}

module.exports = { parseGrid, find, inBounds };
