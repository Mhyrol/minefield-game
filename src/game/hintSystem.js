// Hint System for Minefield Game
class HintSystem {
    constructor() {
        this.hintsRemaining = 3; // Default hints per game
        this.maxHints = 3;
        this.hintedCells = new Set(); // Track which cells have been hinted
    }

    reset() {
        this.hintsRemaining = this.maxHints;
        this.hintedCells.clear();
    }

    hasHints() {
        return this.hintsRemaining > 0;
    }

    getHintsRemaining() {
        return this.hintsRemaining;
    }

    // Find a safe cell to hint at
    findSafeCell(minefield) {
        const safeCells = [];
        
        // Look for cells that are not revealed, not flagged, and not mines
        for (let row = 0; row < minefield.height; row++) {
            for (let col = 0; col < minefield.width; col++) {
                const cell = minefield.cells[row][col];
                const cellKey = `${row}-${col}`;
                
                if (!cell.isRevealed && !cell.isFlagged && !cell.isMine && !this.hintedCells.has(cellKey)) {
                    safeCells.push({ row, col, cell });
                }
            }
        }
        
        if (safeCells.length === 0) {
            return null; // No safe cells available
        }
        
        // Prioritize cells with lower adjacent mine counts (easier to solve)
        safeCells.sort((a, b) => a.cell.adjacentMines - b.cell.adjacentMines);
        
        // Return the safest cell (lowest adjacent mines)
        return safeCells[0];
    }

    // Use a hint
    useHint(minefield) {
        if (!this.hasHints()) {
            return null;
        }
        
        const safeCell = this.findSafeCell(minefield);
        if (!safeCell) {
            return null; // No hints available
        }
        
        this.hintsRemaining--;
        const cellKey = `${safeCell.row}-${safeCell.col}`;
        this.hintedCells.add(cellKey);
        
        return {
            row: safeCell.row,
            col: safeCell.col,
            hintsRemaining: this.hintsRemaining
        };
    }

    // Highlight a hinted cell temporarily
    highlightHintCell(row, col) {
        const boardElement = document.getElementById('game-board');
        if (!boardElement) return;
        
        // Get grid dimensions from CSS
        const gridCols = boardElement.style.gridTemplateColumns;
        const colCount = gridCols ? parseInt(gridCols.match(/\d+/)[0]) : 8;
        
        // Calculate cell index based on row and column
        const cellIndex = row * colCount + col;
        const cellElement = boardElement.children[cellIndex];
        
        if (cellElement) {
            // Add hint highlight class
            cellElement.classList.add('hint-highlight');
            
            // Remove highlight after 3 seconds
            setTimeout(() => {
                cellElement.classList.remove('hint-highlight');
            }, 3000);
            
            // No scrolling - just highlight in place
        }
    }
}

// Make HintSystem available globally
window.HintSystem = HintSystem;
console.log('HintSystem loaded');
