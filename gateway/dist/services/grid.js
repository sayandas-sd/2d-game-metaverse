"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GRID_SIZE = void 0;
exports.getCell = getCell;
exports.getNearbyCells = getNearbyCells;
exports.GRID_SIZE = 200;
function getCell(x, y) {
    return {
        gx: Math.floor(x / exports.GRID_SIZE),
        gy: Math.floor(y / exports.GRID_SIZE),
    };
}
function getNearbyCells(gx, gy) {
    const cells = [];
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            cells.push(`${gx + dx}:${gy + dy}`);
        }
    }
    return cells;
}
