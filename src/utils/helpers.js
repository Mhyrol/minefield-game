export function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getAdjacentCells(x, y, grid) {
    const adjacent = [];
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (i === 0 && j === 0) continue; // Skip the current cell
            const newX = x + i;
            const newY = y + j;
            if (newX >= 0 && newY >= 0 && newX < grid.length && newY < grid[0].length) {
                adjacent.push(grid[newX][newY]);
            }
        }
    }
    return adjacent;
}