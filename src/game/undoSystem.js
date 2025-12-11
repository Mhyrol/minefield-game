// Undo System for Minefield Game
class UndoSystem {
    constructor() {
        this.enabled = true;
        this.maxUndos = 3;
        this.undosRemaining = this.maxUndos;
        this.gameStates = [];
        this.maxStates = 10; // Keep last 10 states for performance
    }

    isEnabled() {
        return this.enabled;
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    getUndosRemaining() {
        return this.undosRemaining;
    }

    hasUndosAvailable() {
        return this.enabled && this.undosRemaining > 0 && this.gameStates.length > 0;
    }

    // Reset for new game
    reset() {
        this.undosRemaining = this.maxUndos;
        this.gameStates = [];
        console.log('Undo system reset for new game');
    }

    // Save current game state before a move
    saveState(minefield) {
        if (!this.enabled || minefield.gameOver || minefield.gameWon) {
            return;
        }

        // Create deep copy of the game state
        const gameState = {
            cells: this.deepCopyCells(minefield.cells),
            gameOver: minefield.gameOver,
            gameWon: minefield.gameWon,
            isFirstClick: minefield.isFirstClick,
            timestamp: Date.now()
        };

        this.gameStates.push(gameState);

        // Keep only the last maxStates to prevent memory issues
        if (this.gameStates.length > this.maxStates) {
            this.gameStates.shift();
        }

        console.log(`Game state saved. States in history: ${this.gameStates.length}`);
    }

    // Restore previous game state
    undo(minefield) {
        if (!this.hasUndosAvailable()) {
            console.log('No undos available');
            return false;
        }

        if (minefield.gameOver || minefield.gameWon) {
            console.log('Cannot undo after game end');
            return false;
        }

        const previousState = this.gameStates.pop();
        if (!previousState) {
            console.log('No previous state to restore');
            return false;
        }

        // Restore the game state
        minefield.cells = this.deepCopyCells(previousState.cells);
        minefield.gameOver = previousState.gameOver;
        minefield.gameWon = previousState.gameWon;
        minefield.isFirstClick = previousState.isFirstClick;

        this.undosRemaining--;
        
        console.log(`Undo performed. Remaining: ${this.undosRemaining}`);
        return true;
    }

    // Create deep copy of cells array
    deepCopyCells(cells) {
        const copy = [];
        for (let row = 0; row < cells.length; row++) {
            copy[row] = [];
            for (let col = 0; col < cells[row].length; col++) {
                const originalCell = cells[row][col];
                const newCell = new Cell();
                
                // Copy all cell properties
                newCell.isMine = originalCell.isMine;
                newCell.isRevealed = originalCell.isRevealed;
                newCell.isFlagged = originalCell.isFlagged;
                newCell.isQuestionMarked = originalCell.isQuestionMarked;
                newCell.adjacentMines = originalCell.adjacentMines;
                
                copy[row][col] = newCell;
            }
        }
        return copy;
    }

    // Get usage statistics
    getStats() {
        return {
            enabled: this.enabled,
            remaining: this.undosRemaining,
            used: this.maxUndos - this.undosRemaining,
            total: this.maxUndos,
            statesInHistory: this.gameStates.length
        };
    }
}

// Make UndoSystem available globally
window.UndoSystem = UndoSystem;
console.log('UndoSystem loaded');
