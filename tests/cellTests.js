// Unit Tests for Cell Class
function runCellTests() {
    const test = new SimpleTest();

    test.describe('Cell Class Tests', () => {
        
        test.test('Cell should initialize with default values', () => {
            const cell = new Cell();
            test.expect(cell.isMine).toBeFalsy();
            test.expect(cell.isRevealed).toBeFalsy();
            test.expect(cell.isFlagged).toBeFalsy();
            test.expect(cell.adjacentMines).toBe(0);
        });

        test.test('Cell should be able to set as mine', () => {
            const cell = new Cell();
            cell.setMine();
            test.expect(cell.isMine).toBeTruthy();
        });

        test.test('Cell should be able to reveal', () => {
            const cell = new Cell();
            cell.reveal();
            test.expect(cell.isRevealed).toBeTruthy();
        });

        test.test('Cell should toggle flag correctly', () => {
            const cell = new Cell();
            
            // Initially not flagged
            test.expect(cell.isFlagged).toBeFalsy();
            
            // Toggle to flagged
            cell.toggleFlag();
            test.expect(cell.isFlagged).toBeTruthy();
            
            // Toggle back to not flagged
            cell.toggleFlag();
            test.expect(cell.isFlagged).toBeFalsy();
        });

        test.test('Cell should set adjacent mines count', () => {
            const cell = new Cell();
            cell.setAdjacentMines(3);
            test.expect(cell.adjacentMines).toBe(3);
        });

        test.test('Cell should not reveal if flagged', () => {
            const cell = new Cell();
            cell.toggleFlag(); // Flag the cell
            cell.reveal();
            test.expect(cell.isRevealed).toBeFalsy();
        });

        test.test('Cell should not flag if revealed', () => {
            const cell = new Cell();
            cell.reveal(); // Reveal the cell first
            cell.toggleFlag();
            test.expect(cell.isFlagged).toBeFalsy();
        });

        test.test('Cell should handle adjacent mines boundary values', () => {
            const cell = new Cell();
            
            // Test minimum
            cell.setAdjacentMines(0);
            test.expect(cell.adjacentMines).toBe(0);
            
            // Test maximum
            cell.setAdjacentMines(8);
            test.expect(cell.adjacentMines).toBe(8);
        });

        test.test('Cell state combinations should work correctly', () => {
            const cell = new Cell();
            
            // Mine + Revealed
            cell.setMine();
            cell.reveal();
            test.expect(cell.isMine).toBeTruthy();
            test.expect(cell.isRevealed).toBeTruthy();
            
            // Reset and test Mine + Flagged
            const cell2 = new Cell();
            cell2.setMine();
            cell2.toggleFlag();
            test.expect(cell2.isMine).toBeTruthy();
            test.expect(cell2.isFlagged).toBeTruthy();
            test.expect(cell2.isRevealed).toBeFalsy();
        });
    });

    return test.summary();
}

// Make available globally
window.runCellTests = runCellTests;
