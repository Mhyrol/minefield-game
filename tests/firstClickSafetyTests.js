// First Click Safety Tests
// Test the first click safety mechanism

function runFirstClickSafetyTests() {
    console.log('Running First Click Safety Tests...');
    
    const tests = [
        testFirstClickSafetyBasic,
        testFirstClickAlreadySafe,
        testMineRelocation,
        testAdjacentMinesRecalculation,
        testFirstClickFlagReset,
        testSubsequentClicksNormal,
        testFirstClickSafetyWithFullBoard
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
    
    console.log(`First Click Safety Tests: ${passed}/${total} passed`);
    return { passed, total, testSuite: 'First Click Safety' };
}

function testFirstClickSafetyBasic() {
    const minefield = new Minefield(3, 3, 1);
    
    // Manually place a mine at (1,1)
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at center
    minefield.cells[1][1].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Verify first click flag
    assert(minefield.isFirstClick === true, 'Should start with first click flag true');
    
    // Click on the mine position - should be safe due to first click safety
    minefield.revealCell(1, 1);
    
    // Verify the cell is now safe and revealed
    assert(!minefield.cells[1][1].isMine, 'First click should not hit a mine');
    assert(minefield.cells[1][1].isRevealed, 'First click should reveal the cell');
    assert(!minefield.gameOver, 'Game should not be over after first click');
    assert(minefield.isFirstClick === false, 'First click flag should be false after first click');
}

function testFirstClickAlreadySafe() {
    const minefield = new Minefield(3, 3, 1);
    
    // Manually set up grid with mine not at (0,0)
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (2,2)
    minefield.cells[2][2].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Click on safe position (0,0)
    minefield.revealCell(0, 0);
    
    // Verify the mine stayed in its original position
    assert(minefield.cells[2][2].isMine, 'Mine should stay in original position when first click is safe');
    assert(minefield.cells[0][0].isRevealed, 'Safe cell should be revealed');
    assert(!minefield.gameOver, 'Game should not be over');
    assert(minefield.isFirstClick === false, 'First click flag should be false');
}

function testMineRelocation() {
    const minefield = new Minefield(3, 3, 1);
    
    // Set up minimal grid
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,0)
    minefield.cells[0][0].isMine = true;
    
    // Test mine relocation
    const relocated = minefield.relocateMine(0, 0);
    assert(relocated === true, 'Mine relocation should succeed');
    assert(!minefield.cells[0][0].isMine, 'Original position should no longer have mine');
    
    // Count total mines to ensure we still have exactly 1
    let mineCount = 0;
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (minefield.cells[row][col].isMine) {
                mineCount++;
            }
        }
    }
    assert(mineCount === 1, 'Should still have exactly 1 mine after relocation');
}

function testAdjacentMinesRecalculation() {
    const minefield = new Minefield(3, 3, 1);
    
    // Set up grid
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (0,0)
    minefield.cells[0][0].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Store original adjacent mine count for (0,1)
    const originalCount = minefield.cells[0][1].adjacentMines;
    assert(originalCount === 1, 'Cell (0,1) should initially have 1 adjacent mine');
    
    // Relocate mine
    minefield.relocateMine(0, 0);
    minefield.calculateAdjacentMines();
    
    // Check that adjacent mine counts were recalculated
    const newCount = minefield.cells[0][1].adjacentMines;
    assert(newCount === 0, 'Cell (0,1) should have 0 adjacent mines after relocation');
}

function testFirstClickFlagReset() {
    const minefield = new Minefield(3, 3, 1);
    
    // Make a first click
    minefield.isFirstClick = false;
    
    // Reset first click flag
    minefield.resetFirstClick();
    assert(minefield.isFirstClick === true, 'First click flag should be reset to true');
}

function testSubsequentClicksNormal() {
    const minefield = new Minefield(3, 3, 1);
    
    // Set up grid
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mine at (2,2)
    minefield.cells[2][2].isMine = true;
    minefield.calculateAdjacentMines();
    
    // Make first click on safe cell
    minefield.revealCell(0, 0);
    assert(minefield.isFirstClick === false, 'First click flag should be false');
    
    // Second click on mine should trigger game over
    minefield.revealCell(2, 2);
    assert(minefield.gameOver === true, 'Second click on mine should trigger game over');
}

function testFirstClickSafetyWithFullBoard() {
    // Test edge case with nearly full board
    const minefield = new Minefield(3, 3, 8); // 8 mines in 3x3 = very dense
    
    // Set up grid with mines everywhere except (1,1)
    minefield.cells = [
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()],
        [new Cell(), new Cell(), new Cell()]
    ];
    
    // Place mines everywhere except center
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (row !== 1 || col !== 1) {
                minefield.cells[row][col].isMine = true;
            }
        }
    }
    
    minefield.calculateAdjacentMines();
    
    // Click on a mine position - should relocate to the only safe spot
    minefield.revealCell(0, 0);
    
    // Verify safety
    assert(!minefield.cells[0][0].isMine, 'First click should be safe');
    assert(minefield.cells[0][0].isRevealed, 'First click should reveal cell');
    assert(!minefield.gameOver, 'Game should not be over');
    
    // Count mines to ensure we still have 8
    let mineCount = 0;
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (minefield.cells[row][col].isMine) {
                mineCount++;
            }
        }
    }
    assert(mineCount === 8, 'Should still have exactly 8 mines');
}

// Helper function for assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Make function available globally
window.runFirstClickSafetyTests = runFirstClickSafetyTests;
console.log('First Click Safety Tests loaded');
