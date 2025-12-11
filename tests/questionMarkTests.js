// Question Mark Mode Tests
// Test the three-state cycle for cell marking

function runQuestionMarkTests() {
    console.log('Running Question Mark Mode Tests...');
    
    const tests = [
        testCellStateToggling,
        testRevealBlockedByQuestionMark,
        testQuestionMarkStatePersistence,
        testStateTransitions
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
    
    console.log(`Question Mark Tests: ${passed}/${total} passed`);
    return { passed, total, testSuite: 'Question Mark Mode' };
}

function testCellStateToggling() {
    const cell = new Cell();
    
    // Initial state should be hidden
    assert(cell.getState() === 'hidden', 'Initial state should be hidden');
    assert(!cell.isFlagged, 'Should not be flagged initially');
    assert(!cell.isQuestionMarked, 'Should not be question marked initially');
    
    // First toggle: Hidden → Flagged
    cell.toggleFlag();
    assert(cell.getState() === 'flagged', 'First toggle should set to flagged');
    assert(cell.isFlagged, 'Should be flagged after first toggle');
    assert(!cell.isQuestionMarked, 'Should not be question marked after first toggle');
    
    // Second toggle: Flagged → Question Mark
    cell.toggleFlag();
    assert(cell.getState() === 'question', 'Second toggle should set to question mark');
    assert(!cell.isFlagged, 'Should not be flagged after second toggle');
    assert(cell.isQuestionMarked, 'Should be question marked after second toggle');
    
    // Third toggle: Question Mark → Hidden
    cell.toggleFlag();
    assert(cell.getState() === 'hidden', 'Third toggle should return to hidden');
    assert(!cell.isFlagged, 'Should not be flagged after third toggle');
    assert(!cell.isQuestionMarked, 'Should not be question marked after third toggle');
}

function testRevealBlockedByQuestionMark() {
    const cell = new Cell();
    
    // Set cell to question mark state
    cell.toggleFlag(); // Hidden → Flagged
    cell.toggleFlag(); // Flagged → Question Mark
    
    assert(cell.isQuestionMarked, 'Cell should be question marked');
    assert(!cell.canReveal(), 'Question marked cell should not be revealable');
    
    // Try to reveal - should not work
    cell.reveal();
    assert(!cell.isRevealed, 'Question marked cell should not be revealed');
    
    // Remove question mark, then reveal should work
    cell.toggleFlag(); // Question Mark → Hidden
    assert(cell.canReveal(), 'Hidden cell should be revealable');
    
    cell.reveal();
    assert(cell.isRevealed, 'Hidden cell should be revealed');
}

function testQuestionMarkStatePersistence() {
    const cell = new Cell();
    
    // Set to question mark
    cell.toggleFlag(); // Hidden → Flagged
    cell.toggleFlag(); // Flagged → Question Mark
    
    // Verify state persists
    assert(cell.isQuestionMarked, 'Question mark state should persist');
    assert(cell.getState() === 'question', 'getState should return question');
    
    // Can't toggle state after revealing
    cell.toggleFlag(); // Question Mark → Hidden
    cell.reveal();
    
    const stateBefore = cell.getState();
    cell.toggleFlag(); // Should not change state when revealed
    const stateAfter = cell.getState();
    
    assert(stateBefore === stateAfter, 'State should not change when cell is revealed');
    assert(cell.isRevealed, 'Cell should remain revealed');
}

function testStateTransitions() {
    const cell = new Cell();
    
    const expectedStates = ['hidden', 'flagged', 'question', 'hidden'];
    
    for (let i = 0; i < expectedStates.length; i++) {
        const currentState = cell.getState();
        assert(currentState === expectedStates[i], 
            `Expected state ${expectedStates[i]} at step ${i}, got ${currentState}`);
        
        if (i < expectedStates.length - 1) {
            cell.toggleFlag();
        }
    }
}

// Helper function for assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Make function available globally
window.runQuestionMarkTests = runQuestionMarkTests;
console.log('Question Mark Tests loaded');
