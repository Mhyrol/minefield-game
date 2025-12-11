class Cell {
    constructor() {
        this.isMine = false;
        this.isRevealed = false;
        this.isFlagged = false;
        this.isQuestionMarked = false;
        this.adjacentMines = 0;
    }

    reveal() {
        if (!this.isFlagged && !this.isQuestionMarked) {
            this.isRevealed = true;
        }
    }

    // Cycle through states: Hidden → Flag → Question → Hidden
    toggleFlag() {
        if (this.isRevealed) {
            return; // Can't change state if already revealed
        }

        if (!this.isFlagged && !this.isQuestionMarked) {
            // Hidden → Flagged
            this.isFlagged = true;
            this.isQuestionMarked = false;
            console.log('Cell flagged');
        } else if (this.isFlagged && !this.isQuestionMarked) {
            // Flagged → Question Mark
            this.isFlagged = false;
            this.isQuestionMarked = true;
            console.log('Cell question marked');
        } else {
            // Question Mark → Hidden
            this.isFlagged = false;
            this.isQuestionMarked = false;
            console.log('Cell unmarked');
        }
    }

    // Get current state for display
    getState() {
        if (this.isRevealed) {
            return 'revealed';
        } else if (this.isFlagged) {
            return 'flagged';
        } else if (this.isQuestionMarked) {
            return 'question';
        } else {
            return 'hidden';
        }
    }

    // Check if cell can be revealed (not flagged or question marked)
    canReveal() {
        return !this.isRevealed && !this.isFlagged && !this.isQuestionMarked;
    }

    setMine() {
        this.isMine = true;
    }

    setAdjacentMines(count) {
        this.adjacentMines = count;
    }
}

// Make Cell available globally
window.Cell = Cell;
console.log('Cell class loaded');