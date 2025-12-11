// Test Runner for Minefield Game
function runAllTests() {
    console.log('🧪 MINEFIELD GAME - UNIT TEST SUITE');
    console.log('='.repeat(60));
    console.log('Starting comprehensive test suite...\n');

    let allTestsPassed = true;

    try {
        // Run Cell Tests
        console.log('🔬 Running Cell Tests...');
        const cellResult = runCellTests();
        allTestsPassed = allTestsPassed && cellResult;

        // Run Minefield Tests
        console.log('\n🔬 Running Minefield Tests...');
        const minefieldResult = runMinefieldTests();
        allTestsPassed = allTestsPassed && minefieldResult;

        // Run Feature Tests (HintSystem & ThemeManager)
        console.log('\n🔬 Running Feature Tests...');
        const hintResult = runHintSystemTests();
        const themeResult = runThemeManagerTests();
        
        // Run Question Mark Mode Tests
        console.log('\n🔬 Running Question Mark Mode Tests...');
        const questionMarkResult = runQuestionMarkTests();
        
        // Run Auto-Reveal Tests
        console.log('\n🔬 Running Auto-Reveal Tests...');
        const autoRevealResult = runAutoRevealTests();
        
        // Run Feature Toggle Tests
        console.log('\n🔬 Running Feature Toggle Tests...');
        const featureToggleResult = runFeatureToggleTests();
        
        // Run First Click Safety Tests
        console.log('\n🔬 Running First Click Safety Tests...');
        const firstClickSafetyResult = runFirstClickSafetyTests();
        
        // Run Timer & Statistics Tests
        console.log('\n🔬 Running Timer & Statistics Tests...');
        const timerStatsResult = runTimerStatisticsTests();
        
        allTestsPassed = allTestsPassed && hintResult && themeResult && questionMarkResult && autoRevealResult && featureToggleResult && firstClickSafetyResult && timerStatsResult;

        // Integration Tests
        console.log('\n🔬 Running Integration Tests...');
        const integrationResult = runIntegrationTests();
        allTestsPassed = allTestsPassed && integrationResult;

    } catch (error) {
        console.error('❌ Test suite failed with error:', error);
        allTestsPassed = false;
    }

    // Final Summary
    console.log('\n' + '='.repeat(60));
    console.log('🏁 FINAL RESULT');
    console.log('='.repeat(60));
    
    if (allTestsPassed) {
        console.log('🎉 ALL TESTS PASSED! 🎉');
        console.log('✅ Your Minefield game is working perfectly!');
        console.log('🚀 Ready for production deployment!');
    } else {
        console.log('💔 SOME TESTS FAILED');
        console.log('🔧 Please review the failed tests above');
        console.log('🐛 Fix issues before deployment');
    }
    
    return allTestsPassed;
}

// Integration Tests - Test how components work together
function runIntegrationTests() {
    const test = new SimpleTest();

    test.describe('Integration Tests', () => {
        
        test.test('Game should initialize all components correctly', () => {
            // Test that all main classes can be instantiated together
            const minefield = new Minefield(5, 5, 5);
            const hintSystem = new HintSystem();
            const themeManager = new ThemeManager();
            
            minefield.initialize();
            
            test.expect(minefield.cells).toBeTruthy();
            test.expect(hintSystem.getHintsRemaining()).toBe(3);
            test.expect(themeManager.getCurrentTheme()).toBeTruthy();
        });

        test.test('Hint system should work with actual minefield', () => {
            const minefield = new Minefield(4, 4, 3);
            const hintSystem = new HintSystem();
            
            minefield.initialize();
            
            // Use a hint
            const hintResult = hintSystem.useHint(minefield);
            
            if (hintResult) {
                const { row, col } = hintResult;
                const cell = minefield.cells[row][col];
                
                // Hinted cell should be safe
                test.expect(cell.isMine).toBeFalsy();
                test.expect(cell.isRevealed).toBeFalsy();
                test.expect(cell.isFlagged).toBeFalsy();
            }
        });

        test.test('Game state should persist through theme changes', () => {
            const minefield = new Minefield(3, 3, 2);
            const themeManager = new ThemeManager();
            
            minefield.initialize();
            
            // Make some moves
            const initialRevealed = minefield.cells[0][0].isRevealed;
            minefield.revealCell(0, 0);
            
            // Change theme
            const initialTheme = themeManager.currentTheme;
            themeManager.nextTheme();
            
            // Game state should be preserved
            test.expect(minefield.cells[0][0].isRevealed).not.toBe(initialRevealed);
            test.expect(themeManager.currentTheme).not.toBe(initialTheme);
        });

        test.test('Multiple hint usage should work correctly', () => {
            const minefield = new Minefield(5, 5, 3);
            const hintSystem = new HintSystem();
            
            minefield.initialize();
            
            // Use multiple hints
            const hint1 = hintSystem.useHint(minefield);
            const hint2 = hintSystem.useHint(minefield);
            const hint3 = hintSystem.useHint(minefield);
            
            test.expect(hintSystem.getHintsRemaining()).toBe(0);
            test.expect(hintSystem.hasHints()).toBeFalsy();
            
            // Fourth hint should fail
            const hint4 = hintSystem.useHint(minefield);
            test.expect(hint4).toBe(null);
        });

        test.test('Game should handle win condition correctly', () => {
            const minefield = new Minefield(2, 2, 1);
            minefield.initialize();
            
            // Reveal all non-mine cells
            let cellsRevealed = 0;
            for (let row = 0; row < 2; row++) {
                for (let col = 0; col < 2; col++) {
                    if (!minefield.cells[row][col].isMine) {
                        minefield.revealCell(row, col);
                        cellsRevealed++;
                    }
                }
            }
            
            test.expect(cellsRevealed).toBe(3); // 4 cells - 1 mine = 3 safe cells
            test.expect(minefield.gameWon).toBeTruthy();
            test.expect(minefield.gameOver).toBeFalsy();
        });

        test.test('Game should handle lose condition correctly', () => {
            const minefield = new Minefield(2, 2, 1);
            minefield.initialize();
            
            // Find and reveal the mine
            for (let row = 0; row < 2; row++) {
                for (let col = 0; col < 2; col++) {
                    if (minefield.cells[row][col].isMine) {
                        minefield.revealCell(row, col);
                        break;
                    }
                }
            }
            
            test.expect(minefield.gameOver).toBeTruthy();
            test.expect(minefield.gameWon).toBeFalsy();
        });
    });

    return test.summary();
}

// Performance Tests
function runPerformanceTests() {
    const test = new SimpleTest();

    test.describe('Performance Tests', () => {
        
        test.test('Large minefield should initialize quickly', () => {
            const startTime = performance.now();
            
            const minefield = new Minefield(20, 20, 50);
            minefield.initialize();
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should complete within 100ms
            test.expect(duration).toBeLessThan(100);
        });

        test.test('Theme switching should be fast', () => {
            const themeManager = new ThemeManager();
            const startTime = performance.now();
            
            // Switch themes multiple times
            for (let i = 0; i < 10; i++) {
                themeManager.nextTheme();
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            // Should complete within 50ms
            test.expect(duration).toBeLessThan(50);
        });
    });

    return test.summary();
}

// Make functions available globally
window.runAllTests = runAllTests;
window.runIntegrationTests = runIntegrationTests;
window.runPerformanceTests = runPerformanceTests;

console.log('🧪 Test runner loaded - Call runAllTests() to start testing!');
