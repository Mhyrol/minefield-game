class Minefield {
    constructor(width, height, mineCount) {
        this.width = width;
        this.height = height;
        this.mineCount = mineCount;
        this.cells = [];
        this.gameOver = false;
        this.gameWon = false;
        this.isFirstClick = true; // Track if this is the first click
    }

    initialize() {
        // Create the grid of cells
        for (let row = 0; row < this.height; row++) {
            this.cells[row] = [];
            for (let col = 0; col < this.width; col++) {
                this.cells[row][col] = new window.Cell();
            }
        }

        // Place mines randomly
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.height);
            const col = Math.floor(Math.random() * this.width);
            
            if (!this.cells[row][col].isMine) {
                this.cells[row][col].isMine = true;
                minesPlaced++;
            }
        }

        // Calculate adjacent mine counts
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (!this.cells[row][col].isMine) {
                    this.cells[row][col].adjacentMines = this.countAdjacentMines(row, col);
                }
            }
        }
    }

    countAdjacentMines(row, col) {
        let count = 0;
        for (let r = Math.max(0, row - 1); r <= Math.min(this.height - 1, row + 1); r++) {
            for (let c = Math.max(0, col - 1); c <= Math.min(this.width - 1, col + 1); c++) {
                if (r !== row || c !== col) {
                    if (this.cells[r][c].isMine) {
                        count++;
                    }
                }
            }
        }
        return count;
    }

    revealCell(row, col) {
        if (this.gameOver || this.gameWon) {
            return;
        }

        const cell = this.cells[row][col];
        if (cell.isRevealed || cell.isFlagged || cell.isQuestionMarked) {
            return;
        }

        // Ensure first click safety
        if (this.isFirstClick) {
            this.ensureFirstClickSafety(row, col);
            this.isFirstClick = false; // Mark that first click has been made
            
            // Notify challenge manager of first click (for Speed Run timer)
            if (window.challengeManager && window.challengeManager.challengeActive) {
                window.challengeManager.onFirstClick();
            }
        }

        cell.reveal();

        if (cell.isMine) {
            this.gameOver = true;
            // Immediately reveal all mines when game ends
            this.revealAllMines();
            return;
        }

        // If cell has no adjacent mines, reveal surrounding cells
        if (cell.adjacentMines === 0) {
            this.revealSurroundingCells(row, col);
        }

        // Check if game is won
        this.checkWinCondition();
    }

    revealSurroundingCells(row, col) {
        for (let r = Math.max(0, row - 1); r <= Math.min(this.height - 1, row + 1); r++) {
            for (let c = Math.max(0, col - 1); c <= Math.min(this.width - 1, col + 1); c++) {
                if (r !== row || c !== col) {
                    const adjacentCell = this.cells[r][c];
                    if (!adjacentCell.isRevealed && !adjacentCell.isFlagged && !adjacentCell.isQuestionMarked) {
                        this.revealCell(r, c);
                    }
                }
            }
        }
    }

    getFlaggedCount() {
        let count = 0;
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (this.cells[row][col].isFlagged) {
                    count++;
                }
            }
        }
        return count;
    }

    revealAllMines() {
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (this.cells[row][col].isMine) {
                    this.cells[row][col].reveal();
                }
            }
        }
    }

    checkWinCondition() {
        let revealedNonMines = 0;
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (!this.cells[row][col].isMine && this.cells[row][col].isRevealed) {
                    revealedNonMines++;
                }
            }
        }

        if (revealedNonMines === (this.width * this.height - this.mineCount)) {
            this.gameWon = true;
        }
    }

    // Method to recalculate adjacent mines for all cells
    calculateAdjacentMines() {
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (!this.cells[row][col].isMine) {
                    this.cells[row][col].setAdjacentMines(this.countAdjacentMines(row, col));
                }
            }
        }
    }

    // Auto-reveal surrounding cells when clicking on a revealed number
    // if the correct number of flags are placed around it
    autoRevealSurrounding(row, col) {
        if (this.gameOver || this.gameWon) {
            return false;
        }

        const cell = this.cells[row][col];
        
        // Only works on revealed cells with adjacent mines
        if (!cell.isRevealed || cell.isMine || cell.adjacentMines === 0) {
            return false;
        }

        // Count surrounding flags
        let surroundingFlags = 0;
        let unrevealed = [];
        
        for (let r = Math.max(0, row - 1); r <= Math.min(this.height - 1, row + 1); r++) {
            for (let c = Math.max(0, col - 1); c <= Math.min(this.width - 1, col + 1); c++) {
                if (r !== row || c !== col) {
                    const adjacentCell = this.cells[r][c];
                    if (adjacentCell.isFlagged) {
                        surroundingFlags++;
                    } else if (!adjacentCell.isRevealed) {
                        unrevealed.push({row: r, col: c});
                    }
                }
            }
        }

        // If flag count matches the number, reveal all unflagged surrounding cells
        if (surroundingFlags === cell.adjacentMines) {
            let revealedAny = false;
            for (const pos of unrevealed) {
                const unrevealed = this.cells[pos.row][pos.col];
                if (!unrevealed.isQuestionMarked) { // Don't reveal question marked cells
                    this.revealCell(pos.row, pos.col);
                    revealedAny = true;
                    
                    // If we hit a mine, stop immediately
                    if (this.gameOver) {
                        return true;
                    }
                }
            }
            return revealedAny;
        }
        
        return false;
    }

    // Relocate a mine from the specified position to a safe location
    relocateMine(excludeRow, excludeCol) {
        // Remove mine from the excluded position
        this.cells[excludeRow][excludeCol].isMine = false;
        
        // Find all possible safe positions (not the excluded cell and not already a mine)
        const safePositions = [];
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if ((row !== excludeRow || col !== excludeCol) && !this.cells[row][col].isMine) {
                    safePositions.push({ row, col });
                }
            }
        }
        
        if (safePositions.length === 0) {
            console.warn('No safe positions available for mine relocation');
            return false;
        }
        
        // Randomly select a safe position for the mine
        const randomIndex = Math.floor(Math.random() * safePositions.length);
        const newPosition = safePositions[randomIndex];
        
        // Place mine in the new position
        this.cells[newPosition.row][newPosition.col].isMine = true;
        
        console.log(`Mine relocated from (${excludeRow}, ${excludeCol}) to (${newPosition.row}, ${newPosition.col})`);
        return true;
    }

    // Ensure first click safety by relocating mines if necessary
    ensureFirstClickSafety(row, col) {
        if (!this.isFirstClick) {
            return false; // Not the first click, no action needed
        }
        
        const clickedCell = this.cells[row][col];
        if (!clickedCell.isMine) {
            return false; // First click is already safe
        }
        
        console.log(`First click hit a mine at (${row}, ${col}), relocating...`);
        
        // Relocate the mine
        const relocated = this.relocateMine(row, col);
        if (relocated) {
            // Recalculate adjacent mine counts for all cells
            this.calculateAdjacentMines();
            console.log('Mine relocated and adjacent counts recalculated');
            return true;
        }
        
        return false;
    }

    // Reset the first click flag (called when starting a new game)
    resetFirstClick() {
        this.isFirstClick = true;
        console.log('First click flag reset');
    }
}

// Make Minefield available globally
window.Minefield = Minefield;
console.log('Minefield class loaded');
console.log('window.Minefield type:', typeof window.Minefield);
console.log('window.Minefield value:', window.Minefield);
console.log('Is constructor?', typeof window.Minefield === 'function');