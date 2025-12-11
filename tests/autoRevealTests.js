// Auto-Reveal Tests
// Test the auto-reveal functionality when clicking on revealed number cells

function runAutoRevealTests() {
    console.log('Running Auto-Reveal Tests...');
    
    const tests = [
        testAutoRevealBasic,
        testAutoRevealWithCorrectFlags,
        testAutoRevealWithIncorrectFlags,
        testAutoRevealBlockedByQuestionMarks,
        testAutoRevealHitsMine,
        testAutoRevealOnEmptyCell,
        testAutoRevealOnUnrevealedCell
    ];
    
    let passed = 0;
    let total = tests.length;
    
    tests.forEach(test => {
        try {
            test();
            console.log(`✅ ${test.name} passed`);
            passed++;
        } catch (error) {
            console.error(`❌ ${test.name} failed:`, error.message);
        }
    });
    
    console.log(`Auto-Reveal Tests: ${passed}/${total} passed`);
    return { passed, total, testSuite: 'Auto-Reveal' };
}

function testAutoRevealBasic() {
    // Create a simple 3x3 grid with one mine
    const minefield = new Minefield(3, 3, 1);
    
    // Manually set up the grid
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,0)
    minefield.cells[0][0].isMine = true;
    
    // Calculate adjacent mines
    minefield.calculateAdjacentMines();
    
    // Reveal the center cell (1,1) which should have 1 adjacent mine
    minefield.revealCell(1, 1);
    
    assert(minefield.cells[1][1].isRevealed, 'Center cell should be revealed');
    assert(minefield.cells[1][1].adjacentMines === 1, 'Center cell should have 1 adjacent mine');
    
    // Flag the mine
    minefield.cells[0][0].toggleFlag();
    
    // Auto-reveal should work now
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === true, 'Auto-reveal should succeed');
    
    // Check that surrounding safe cells are revealed
    assert(minefield.cells[0][1].isRevealed, 'Cell (0,1) should be revealed');
    assert(minefield.cells[1][0].isRevealed, 'Cell (1,0) should be revealed');
    assert(minefield.cells[2][1].isRevealed, 'Cell (2,1) should be revealed');
    
    // Mine should not be revealed
    assert(!minefield.cells[0][0].isRevealed, 'Mine should not be revealed');
}

function testAutoRevealWithCorrectFlags() {
    const minefield = new Minefield(3, 3, 2);
    
    // Create simple grid
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mines at (0,0) and (0,2)
    minefield.cells[0][0].isMine = true;
    minefield.cells[0][2].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Reveal center cell
    minefield.revealCell(0, 1);
    assert(minefield.cells[0][1].adjacentMines === 2, 'Center cell should have 2 adjacent mines');
    
    // Flag both mines
    minefield.cells[0][0].toggleFlag();
    minefield.cells[0][2].toggleFlag();
    
    // Auto-reveal should work
    const result = minefield.autoRevealSurrounding(0, 1);
    assert(result === true, 'Auto-reveal should succeed with correct flags');
    
    // Bottom cells should be revealed
    assert(minefield.cells[1][0].isRevealed, 'Cell (1,0) should be revealed');
    assert(minefield.cells[1][1].isRevealed, 'Cell (1,1) should be revealed');
    assert(minefield.cells[1][2].isRevealed, 'Cell (1,2) should be revealed');
}

function testAutoRevealWithIncorrectFlags() {
    const minefield = new Minefield(3, 3, 1);
    
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,0)
    minefield.cells[0][0].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Reveal center cell
    minefield.revealCell(1, 1);
    
    // Flag wrong cell (not the mine)
    minefield.cells[0][1].toggleFlag();
    
    // Auto-reveal should NOT work (flag count doesn't match)
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === false, 'Auto-reveal should fail with incorrect flag count');
    
    // No additional cells should be revealed
    assert(!minefield.cells[0][2].isRevealed, 'Cell (0,2) should not be revealed');
    assert(!minefield.cells[1][0].isRevealed, 'Cell (1,0) should not be revealed');
}

function testAutoRevealBlockedByQuestionMarks() {
    const minefield = new Minefield(3, 3, 1);
    
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,0)
    minefield.cells[0][0].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Reveal center cell
    minefield.revealCell(1, 1);
    
    // Flag the mine correctly
    minefield.cells[0][0].toggleFlag();
    
    // Question mark another cell
    minefield.cells[0][1].toggleFlag(); // → Flag
    minefield.cells[0][1].toggleFlag(); // → Question mark
    
    // Auto-reveal should work but skip question marked cells
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === true, 'Auto-reveal should succeed');
    
    // Question marked cell should NOT be revealed
    assert(!minefield.cells[0][1].isRevealed, 'Question marked cell should not be revealed');
    
    // Other safe cells should be revealed
    assert(minefield.cells[1][0].isRevealed, 'Cell (1,0) should be revealed');
    assert(minefield.cells[2][1].isRevealed, 'Cell (2,1) should be revealed');
}

function testAutoRevealHitsMine() {
    const minefield = new Minefield(3, 3, 1);
    
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,1) instead of flagged location
    minefield.cells[0][1].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Reveal center cell
    minefield.revealCell(1, 1);
    
    // Flag wrong location
    minefield.cells[0][0].toggleFlag();
    
    // Auto-reveal should trigger mine
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === true, 'Auto-reveal should execute');
    assert(minefield.gameOver === true, 'Game should be over after hitting mine');
}

function testAutoRevealOnEmptyCell() {
    const minefield = new Minefield(3, 3, 0);
    
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    minefield.calculateAdjacentMines();
    
    // Reveal center cell (no adjacent mines)
    minefield.revealCell(1, 1);
    assert(minefield.cells[1][1].adjacentMines === 0, 'Cell should have 0 adjacent mines');
    
    // Auto-reveal should not work on cells with 0 adjacent mines
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === false, 'Auto-reveal should not work on empty cells');
}

function testAutoRevealOnUnrevealedCell() {
    const minefield = new Minefield(3, 3, 1);
    
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    minefield.cells[0][0].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Don't reveal the cell
    assert(!minefield.cells[1][1].isRevealed, 'Cell should not be revealed');
    
    // Auto-reveal should not work on unrevealed cells
    const result = minefield.autoRevealSurrounding(1, 1);
    assert(result === false, 'Auto-reveal should not work on unrevealed cells');
}

// Helper function for assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Make function available globally
window.runAutoRevealTests = runAutoRevealTests;
console.log('Auto-Reveal Tests loaded');
