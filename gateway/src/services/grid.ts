export const GRID_SIZE = 200;

export function getCell(x: number, y: number) {
  return {
    gx: Math.floor(x / GRID_SIZE),
    gy: Math.floor(y / GRID_SIZE),
  };
}

export function getNearbyCells(gx: number, gy: number) {
  const cells = [];
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      cells.push(`${gx + dx}:${gy + dy}`);
    }
  }
  return cells;
}