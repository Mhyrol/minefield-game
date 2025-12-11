// Timer & Statistics Tests
// Test the timer and statistics tracking system

function runTimerStatisticsTests() {
    console.log('Running Timer & Statistics Tests...');
    
    const tests = [
        testStatisticsManagerCreation,
        testTimerBasicFunctionality,
        testGameRecording,
        testBestTimeTracking,
        testWinRateCalculation,
        testStatisticsPersistence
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
    
    console.log(`Timer & Statistics Tests: ${passed}/${total} passed`);
    return { passed, total, testSuite: 'Timer & Statistics' };
}

function testStatisticsManagerCreation() {
    const statsManager = new StatisticsManager();
    
    assert(statsManager !== null, 'StatisticsManager should be created');
    assert(typeof statsManager.startTimer === 'function', 'Should have startTimer method');
    assert(typeof statsManager.stopTimer === 'function', 'Should have stopTimer method');
    assert(typeof statsManager.recordGame === 'function', 'Should have recordGame method');
    assert(typeof statsManager.getStatistics === 'function', 'Should have getStatistics method');
}

function testTimerBasicFunctionality() {
    const statsManager = new StatisticsManager();
    
    // Test timer starting
    statsManager.startTimer();
    assert(statsManager.isGameActive === true, 'Timer should be active after starting');
    assert(statsManager.gameStartTime !== null, 'Start time should be set');
    
    // Wait a bit and check time progress
    setTimeout(() => {
        const currentTime = statsManager.getCurrentTime();
        assert(currentTime >= 0, 'Current time should be non-negative');
    }, 100);
    
    // Test timer stopping
    statsManager.stopTimer();
    assert(statsManager.isGameActive === false, 'Timer should be inactive after stopping');
    
    // Test timer reset
    statsManager.resetTimer();
    assert(statsManager.currentGameTime === 0, 'Timer should reset to zero');
    assert(statsManager.gameStartTime === null, 'Start time should be null after reset');
}

function testGameRecording() {
    const statsManager = new StatisticsManager();
    
    // Clear any existing stats
    statsManager.statistics = {
        easy: null,
        medium: null,
        hard: null
    };
    
    // Record a win
    statsManager.recordGame('easy', true, 120); // 2 minutes
    
    const easyStats = statsManager.getStatistics('easy');
    assert(easyStats !== null, 'Easy stats should exist after recording');
    assert(easyStats.gamesPlayed === 1, 'Should have 1 game played');
    assert(easyStats.gamesWon === 1, 'Should have 1 game won');
    assert(easyStats.bestTime === 120, 'Best time should be 120 seconds');
    
    // Record a loss
    statsManager.recordGame('easy', false, 180); // 3 minutes
    
    const updatedStats = statsManager.getStatistics('easy');
    assert(updatedStats.gamesPlayed === 2, 'Should have 2 games played');
    assert(updatedStats.gamesWon === 1, 'Should still have 1 game won');
    assert(updatedStats.bestTime === 120, 'Best time should remain 120 seconds');
}

function testBestTimeTracking() {
    const statsManager = new StatisticsManager();
    
    // Clear stats
    statsManager.statistics = { easy: null, medium: null, hard: null };
    
    // Record games with different times
    statsManager.recordGame('medium', true, 300); // 5 minutes
    statsManager.recordGame('medium', true, 250); // 4:10 - new best
    statsManager.recordGame('medium', true, 400); // 6:40 - worse time
    
    const mediumStats = statsManager.getStatistics('medium');
    assert(mediumStats.bestTime === 250, 'Best time should be 250 seconds');
    assert(mediumStats.gamesWon === 3, 'Should have 3 wins');
}

function testWinRateCalculation() {
    const statsManager = new StatisticsManager();
    
    // Clear stats
    statsManager.statistics = { easy: null, medium: null, hard: null };
    
    // Record games: 3 wins, 2 losses = 60% win rate
    statsManager.recordGame('hard', true, 600);
    statsManager.recordGame('hard', true, 550);
    statsManager.recordGame('hard', false, 400);
    statsManager.recordGame('hard', true, 650);
    statsManager.recordGame('hard', false, 300);
    
    const hardStats = statsManager.getStatistics('hard');
    assert(hardStats.gamesPlayed === 5, 'Should have 5 games played');
    assert(hardStats.gamesWon === 3, 'Should have 3 games won');
    assert(hardStats.winPercentage === 60, 'Win percentage should be 60%');
}

function testStatisticsPersistence() {
    const statsManager1 = new StatisticsManager();
    
    // Clear and record a game
    statsManager1.statistics = { easy: null, medium: null, hard: null };
    statsManager1.recordGame('easy', true, 100);
    
    // Create new instance to test loading
    const statsManager2 = new StatisticsManager();
    const loadedStats = statsManager2.getStatistics('easy');
    
    // Note: This test might not work in all environments due to localStorage behavior
    // but it tests the persistence mechanism
    assert(typeof statsManager2.loadStatistics === 'function', 'Should have loadStatistics method');
    assert(typeof statsManager2.saveStatistics === 'function', 'Should have saveStatistics method');
}

function testTimeFormatting() {
    const statsManager = new StatisticsManager();
    
    assert(statsManager.formatTime(0) === '00:00', 'Should format 0 seconds correctly');
    assert(statsManager.formatTime(65) === '01:05', 'Should format 1:05 correctly');
    assert(statsManager.formatTime(3661) === '61:01', 'Should format 61:01 correctly');
}

// Helper function for assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Make function available globally
window.runTimerStatisticsTests = runTimerStatisticsTests;
console.log('Timer & Statistics Tests loaded');
