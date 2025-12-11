// Unit Tests for HintSystem Class
function runHintSystemTests() {
    const test = new SimpleTest();

    test.describe('HintSystem Class Tests', () => {
        
        test.test('HintSystem should initialize with correct values', () => {
            const hintSystem = new HintSystem();
            test.expect(hintSystem.getHintsRemaining()).toBe(3);
            test.expect(hintSystem.hasHints()).toBeTruthy();
        });

        test.test('HintSystem should reset correctly', () => {
            const hintSystem = new HintSystem();
            
            // Use some hints
            hintSystem.hintsRemaining = 1;
            test.expect(hintSystem.getHintsRemaining()).toBe(1);
            
            // Reset
            hintSystem.reset();
            test.expect(hintSystem.getHintsRemaining()).toBe(3);
            test.expect(hintSystem.hasHints()).toBeTruthy();
        });

        test.test('HintSystem should find safe cells correctly', () => {
            const minefield = new Minefield(3, 3, 1);
            minefield.initialize();
            const hintSystem = new HintSystem();
            
            const safeCell = hintSystem.findSafeCell(minefield);
            
            if (safeCell) {
                test.expect(safeCell.row).toBeGreaterThan(-1);
                test.expect(safeCell.col).toBeGreaterThan(-1);
                test.expect(safeCell.row).toBeLessThan(3);
                test.expect(safeCell.col).toBeLessThan(3);
                test.expect(minefield.cells[safeCell.row][safeCell.col].isMine).toBeFalsy();
            }
        });

        test.test('HintSystem should use hints correctly', () => {
            const minefield = new Minefield(3, 3, 1);
            minefield.initialize();
            const hintSystem = new HintSystem();
            
            const initialHints = hintSystem.getHintsRemaining();
            const hintResult = hintSystem.useHint(minefield);
            
            if (hintResult) {
                test.expect(hintSystem.getHintsRemaining()).toBe(initialHints - 1);
                test.expect(hintResult.hintsRemaining).toBe(initialHints - 1);
            }
        });

        test.test('HintSystem should not allow hints when none remaining', () => {
            const minefield = new Minefield(3, 3, 1);
            minefield.initialize();
            const hintSystem = new HintSystem();
            
            // Use all hints
            hintSystem.hintsRemaining = 0;
            test.expect(hintSystem.hasHints()).toBeFalsy();
            
            const hintResult = hintSystem.useHint(minefield);
            test.expect(hintResult).toBe(null);
        });

        test.test('HintSystem should track hinted cells', () => {
            const minefield = new Minefield(4, 4, 1);
            minefield.initialize();
            const hintSystem = new HintSystem();
            
            // Use first hint
            const hint1 = hintSystem.useHint(minefield);
            if (hint1) {
                // Use second hint - should be different cell
                const hint2 = hintSystem.useHint(minefield);
                if (hint2) {
                    const isDifferentCell = hint1.row !== hint2.row || hint1.col !== hint2.col;
                    test.expect(isDifferentCell).toBeTruthy();
                }
            }
        });

        test.test('HintSystem should handle no safe cells scenario', () => {
            const minefield = new Minefield(2, 2, 3); // 3 mines in 4 cells
            minefield.initialize();
            const hintSystem = new HintSystem();
            
            // Reveal the only safe cell
            for (let row = 0; row < 2; row++) {
                for (let col = 0; col < 2; col++) {
                    if (!minefield.cells[row][col].isMine) {
                        minefield.cells[row][col].reveal();
                        break;
                    }
                }
            }
            
            const hintResult = hintSystem.useHint(minefield);
            test.expect(hintResult).toBe(null);
        });
    });

    return test.summary();
}

// Unit Tests for ThemeManager Class
function runThemeManagerTests() {
    const test = new SimpleTest();

    test.describe('ThemeManager Class Tests', () => {
        
        test.test('ThemeManager should initialize with default theme', () => {
            const themeManager = new ThemeManager();
            test.expect(themeManager.currentTheme).toBe('default');
            
            const currentTheme = themeManager.getCurrentTheme();
            test.expect(currentTheme.name).toBe('Ocean Blue');
            test.expect(currentTheme.icon).toBe('🌊');
        });

        test.test('ThemeManager should have all expected themes', () => {
            const themeManager = new ThemeManager();
            const themeList = themeManager.getThemeList();
            
            test.expect(themeList.length).toBe(6);
            
            const themeNames = themeList.map(theme => theme.name);
            test.expect(themeNames).toContain('Ocean Blue');
            test.expect(themeNames).toContain('Dark Mode');
            test.expect(themeNames).toContain('Forest Green');
            test.expect(themeNames).toContain('Sunset Orange');
            test.expect(themeNames).toContain('Royal Purple');
            test.expect(themeNames).toContain('Cyberpunk');
        });

        test.test('ThemeManager should set theme correctly', () => {
            const themeManager = new ThemeManager();
            
            themeManager.setTheme('dark');
            test.expect(themeManager.currentTheme).toBe('dark');
            
            const currentTheme = themeManager.getCurrentTheme();
            test.expect(currentTheme.name).toBe('Dark Mode');
            test.expect(currentTheme.icon).toBe('🌙');
        });

        test.test('ThemeManager should cycle through themes', () => {
            const themeManager = new ThemeManager();
            
            const initialTheme = themeManager.currentTheme;
            themeManager.nextTheme();
            const nextTheme = themeManager.currentTheme;
            
            test.expect(nextTheme).not.toBe(initialTheme);
        });

        test.test('ThemeManager should handle invalid theme gracefully', () => {
            const themeManager = new ThemeManager();
            
            const initialTheme = themeManager.currentTheme;
            themeManager.setTheme('nonexistent');
            
            // Should remain unchanged
            test.expect(themeManager.currentTheme).toBe(initialTheme);
        });

        test.test('ThemeManager should provide complete theme data', () => {
            const themeManager = new ThemeManager();
            const theme = themeManager.getCurrentTheme();
            
            // Check all required properties exist
            test.expect(theme.name).toBeTruthy();
            test.expect(theme.icon).toBeTruthy();
            test.expect(theme.bodyBg).toBeTruthy();
            test.expect(theme.containerBg).toBeTruthy();
            test.expect(theme.cellBg).toBeTruthy();
            test.expect(theme.cellRevealed).toBeTruthy();
            test.expect(theme.textColor).toBeTruthy();
        });

        test.test('ThemeManager should cycle back to first theme', () => {
            const themeManager = new ThemeManager();
            const themeList = themeManager.getThemeList();
            const firstTheme = themeList[0].key;
            
            // Set to last theme
            const lastTheme = themeList[themeList.length - 1].key;
            themeManager.setTheme(lastTheme);
            
            // Next theme should cycle back to first
            themeManager.nextTheme();
            test.expect(themeManager.currentTheme).toBe(firstTheme);
        });
    });

    return test.summary();
}

// Make available globally
window.runHintSystemTests = runHintSystemTests;
window.runThemeManagerTests = runThemeManagerTests;
