// Unit Tests for Minefield Class
function runMinefieldTests() {
    const test = new SimpleTest();

    test.describe('Minefield Class Tests', () => {
        
        test.test('Minefield should initialize with correct dimensions', () => {
            const minefield = new Minefield(8, 8, 10);
            test.expect(minefield.width).toBe(8);
            test.expect(minefield.height).toBe(8);
            test.expect(minefield.mineCount).toBe(10);
        });

        test.test('Minefield should create correct grid size', () => {
            const minefield = new Minefield(5, 6, 3);
            minefield.initialize();
            
            test.expect(minefield.cells.length).toBe(6); // height
            test.expect(minefield.cells[0].length).toBe(5); // width
        });

        test.test('Minefield should place correct number of mines', () => {
            const minefield = new Minefield(8, 8, 10);
            minefield.initialize();
            
            let mineCount = 0;
            for (let row = 0; row < minefield.height; row++) {
                for (let col = 0; col < minefield.width; col++) {
                    if (minefield.cells[row][col].isMine) {
                        mineCount++;
                    }
                }
            }
            test.expect(mineCount).toBe(10);
        });

        test.test('Minefield should calculate adjacent mines correctly', () => {
            const minefield = new Minefield(3, 3, 0);
            minefield.initialize();
            
            // Manually place mines in corners
            minefield.cells[0][0].setMine();
            minefield.cells[2][2].setMine();
            
            // Recalculate adjacent mines
            minefield.calculateAdjacentMines();
            
            // Center cell should have 2 adjacent mines
            test.expect(minefield.cells[1][1].adjacentMines).toBe(2);
            
            // Corner cells that are mines should have 0 (they don't count themselves)
            test.expect(minefield.cells[0][1].adjacentMines).toBe(1);
            test.expect(minefield.cells[1][0].adjacentMines).toBe(1);
        });

        test.test('Minefield should detect game over when mine is revealed', () => {
            const minefield = new Minefield(3, 3, 1);
            minefield.initialize();
            
            // Find the mine and reveal it
            for (let row = 0; row < minefield.height; row++) {
                for (let col = 0; col < minefield.width; col++) {
                    if (minefield.cells[row][col].isMine) {
                        minefield.revealCell(row, col);
                        break;
                    }
                }
            }
            
            test.expect(minefield.gameOver).toBeTruthy();
        });

        test.test('Minefield should detect win condition', () => {
            const minefield = new Minefield(3, 3, 1);
            minefield.initialize();
            
            // Reveal all non-mine cells
            for (let row = 0; row < minefield.height; row++) {
                for (let col = 0; col < minefield.width; col++) {
                    if (!minefield.cells[row][col].isMine) {
                        minefield.revealCell(row, col);
                    }
                }
            }
            
            test.expect(minefield.gameWon).toBeTruthy();
        });

        test.test('Minefield should count flagged cells correctly', () => {
            const minefield = new Minefield(3, 3, 2);
            minefield.initialize();
            
            // Flag some cells
            minefield.cells[0][0].toggleFlag();
            minefield.cells[1][1].toggleFlag();
            
            test.expect(minefield.getFlaggedCount()).toBe(2);
            
            // Unflag one
            minefield.cells[0][0].toggleFlag();
            test.expect(minefield.getFlaggedCount()).toBe(1);
        });

        test.test('Minefield should handle edge cases for mine placement', () => {
            // Test with maximum mines
            const minefield = new Minefield(3, 3, 8); // 8 mines in 9 cells
            minefield.initialize();
            
            let mineCount = 0;
            for (let row = 0; row < minefield.height; row++) {
                for (let col = 0; col < minefield.width; col++) {
                    if (minefield.cells[row][col].isMine) {
                        mineCount++;
                    }
                }
            }
            test.expect(mineCount).toBe(8);
        });

        test.test('Minefield should reveal adjacent empty cells', () => {
            const minefield = new Minefield(5, 5, 0); // No mines
            minefield.initialize();
            
            // Reveal center cell
            minefield.revealCell(2, 2);
            
            // All cells should be revealed (flood fill)
            let revealedCount = 0;
            for (let row = 0; row < minefield.height; row++) {
                for (let col = 0; col < minefield.width; col++) {
                    if (minefield.cells[row][col].isRevealed) {
                        revealedCount++;
                    }
                }
            }
            test.expect(revealedCount).toBe(25); // All 25 cells
        });

        test.test('Minefield should not reveal flagged cells during flood fill', () => {
            const minefield = new Minefield(3, 3, 0); // No mines
            minefield.initialize();
            
            // Flag a cell
            minefield.cells[1][1].toggleFlag();
            
            // Reveal corner cell
            minefield.revealCell(0, 0);
            
            // Flagged cell should not be revealed
            test.expect(minefield.cells[1][1].isRevealed).toBeFalsy();
        });

        test.test('Minefield should handle boundary conditions', () => {
            // Test 1x1 grid
            const minefield = new Minefield(1, 1, 0);
            minefield.initialize();
            
            test.expect(minefield.cells.length).toBe(1);
            test.expect(minefield.cells[0].length).toBe(1);
            
            // Reveal the only cell
            minefield.revealCell(0, 0);
            test.expect(minefield.gameWon).toBeTruthy();
        });
    });

    return test.summary();
}

// Make available globally
window.runMinefieldTests = runMinefieldTests;
