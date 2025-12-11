// Web-based Minefield Game Entry Point
let minefield;
let gameTimer;
let startTime;
let pauseTime = 0;
let isPaused = false;
let currentDifficulty = 0;
let soundManager;
let hintSystem;
let themeManager;
let statisticsManager;
let undoSystem;
let customDifficultyManager;
let isCustomGame = false;
let currentCustomId = null;

// Difficulty settings: [width, height, mines]
const difficulties = [
    { name: 'Easy', width: 8, height: 8, mines: 10 },
    { name: 'Medium', width: 12, height: 12, mines: 25 },
    { name: 'Hard', width: 16, height: 16, mines: 50 }
];

// Pause and Resume Timer Functions
let pauseStartTime = 0;

function pauseTimer() {
    console.log('pauseTimer called, isPaused:', isPaused);
    if (!isPaused && minefield && !minefield.gameOver && !minefield.gameWon) {
        isPaused = true;
        pauseStartTime = Date.now();
        console.log('Timer paused at:', pauseStartTime);
        
        // Also pause the statisticsManager timer
        if (window.statisticsManager) {
            window.statisticsManager.pauseTimer();
        }
    }
}

function resumeTimer() {
    console.log('resumeTimer called, isPaused:', isPaused);
    if (isPaused) {
        const pauseDuration = Date.now() - pauseStartTime;
        pauseTime += pauseDuration;
        isPaused = false;
        console.log('Timer resumed, pause duration:', pauseDuration, 'total pause time:', pauseTime);
        
        // Also resume the statisticsManager timer
        if (window.statisticsManager) {
            window.statisticsManager.resumeTimer();
        }
    }
}

// Attach pause/resume to minefield object when created
function attachTimerControls() {
    console.log('attachTimerControls called');
    console.log('minefield exists:', !!minefield);
    console.log('window.minefield exists:', !!window.minefield);
    
    if (window.minefield) {
        window.minefield.pauseTimer = pauseTimer;
        window.minefield.resumeTimer = resumeTimer;
        console.log('✅ Timer controls attached to window.minefield');
        console.log('pauseTimer function:', typeof window.minefield.pauseTimer);
        console.log('resumeTimer function:', typeof window.minefield.resumeTimer);
    } else if (minefield) {
        minefield.pauseTimer = pauseTimer;
        minefield.resumeTimer = resumeTimer;
        window.minefield = minefield;
        console.log('✅ Timer controls attached to minefield (fallback)');
    } else {
        console.error('❌ No minefield object found to attach timer controls');
    }
}

function initializeGame(preserveCustomState = false) {
    console.log('Initializing game...');
    console.log('window.Minefield type:', typeof window.Minefield);
    console.log('window.Minefield:', window.Minefield);
    
    try {
        // Reset custom game state when starting regular game (unless preserving)
        if (!preserveCustomState) {
            isCustomGame = false;
            currentCustomId = null;
        }
        
        // Initialize sound manager if not already done
        if (!soundManager && window.SoundManager) {
            soundManager = new window.SoundManager();
            window.soundManager = soundManager; // Make globally accessible
            console.log('Sound manager initialized');
        }
        
        // Initialize hint system if not already done
        if (!hintSystem && window.HintSystem) {
            hintSystem = new window.HintSystem();
            window.hintSystem = hintSystem; // Make globally accessible
            console.log('Hint system initialized');
        }
        
        // Initialize theme manager if not already done
        if (!themeManager && window.ThemeManager) {
            themeManager = new window.ThemeManager();
            window.themeManager = themeManager; // Make globally accessible
            themeManager.initializeTheme();
            console.log('Theme manager initialized');
        }
        
        // Initialize statistics manager if not already done
        if (!statisticsManager && window.StatisticsManager) {
            statisticsManager = new window.StatisticsManager();
            window.statisticsManager = statisticsManager; // Make globally accessible
            console.log('Statistics manager initialized');
        }
        
        // Initialize undo system if not already done
        if (!undoSystem && window.UndoSystem) {
            undoSystem = new window.UndoSystem();
            window.undoSystem = undoSystem; // Make globally accessible
            console.log('Undo system initialized');
        }
        
        // Initialize custom difficulty manager if not already done
        if (!customDifficultyManager && window.CustomDifficultyManager) {
            customDifficultyManager = new window.CustomDifficultyManager();
            window.customDifficultyManager = customDifficultyManager; // Make globally accessible
            console.log('Custom difficulty manager initialized');
        }
        
        // Initialize challenge manager if not already done
        if (!window.challengeManager && window.ChallengeManager) {
            window.challengeManager = new window.ChallengeManager();
            console.log('Challenge manager initialized');
        }
        
        // Reset hint system for new game
        if (hintSystem) {
            hintSystem.reset();
            updateHintDisplay();
        }
        
        // Reset undo system for new game
        if (undoSystem) {
            undoSystem.reset();
            updateUndoDisplay();
        }
        
        // Reset statistics timer for new game
        if (statisticsManager) {
            statisticsManager.resetTimer();
        }
        
        const difficulty = difficulties[currentDifficulty];
        console.log('Creating minefield with difficulty:', difficulty);
        
        // Store current game info for standard games (only if not preserving custom state)
        if (!preserveCustomState) {
            const gameInfo = {
                isCustom: false,
                difficulty: currentDifficulty,
                width: difficulty.width,
                height: difficulty.height,
                mines: difficulty.mines
            };
            sessionStorage.setItem('currentGameInfo', JSON.stringify(gameInfo));
            console.log('Stored standard game info:', gameInfo);
        }
        
        // Try different ways to create the minefield
        let minefieldInstance;
        if (typeof window.Minefield === 'function') {
            minefieldInstance = new window.Minefield(difficulty.width, difficulty.height, difficulty.mines);
        } else if (typeof Minefield === 'function') {
            minefieldInstance = new Minefield(difficulty.width, difficulty.height, difficulty.mines);
        } else {
            throw new Error('Minefield constructor not available');
        }
        
        minefield = minefieldInstance;
        minefield.initialize();
        
        // Make minefield globally accessible for stats and other systems
        window.minefield = minefield;
        
        // Attach timer controls immediately
        window.minefield.pauseTimer = pauseTimer;
        window.minefield.resumeTimer = resumeTimer;
        console.log('⏸️ Timer controls attached directly to window.minefield');
        
        // Ensure first click safety is reset for new game
        minefield.resetFirstClick();
        
        const mineCountEl = document.getElementById('mine-count');
        const difficultyEl = document.getElementById('difficulty');
        
        if (mineCountEl) mineCountEl.textContent = difficulty.mines;
        if (difficultyEl) difficultyEl.textContent = difficulty.name;
        
        window.render(minefield);
        window.updateMineCounter(minefield);
        
        // Reset timer and pause state
        startTime = Date.now();
        pauseTime = 0;
        isPaused = false;
        updateTimer();
        
        if (gameTimer) {
            clearInterval(gameTimer);
        }
        gameTimer = setInterval(updateTimer, 1000);
        
        // Attach pause/resume controls to minefield
        attachTimerControls();
        
        console.log('Game initialized successfully!');
        
        // Sync feature settings with all systems
        if (window.featureToggleManager) {
            window.featureToggleManager.syncFeatureSettings();
        }
        
        // Update status
        const statusEl = document.getElementById('game-status');
        if (statusEl) {
            statusEl.textContent = 'Left click to reveal • Right click to flag 🚩';
            statusEl.className = 'game-status';
        }
        
    } catch (error) {
        console.error('Error initializing game:', error);
        console.log('Available window properties:', Object.keys(window).filter(key => key.includes('Mine') || key.includes('Cell')));
    }
}

function updateTimer() {
    if (minefield && (minefield.gameOver || minefield.gameWon)) {
        clearInterval(gameTimer);
        return;
    }
    
    // Don't update timer if paused
    if (isPaused) {
        console.log('⏸️ updateTimer: PAUSED, not updating');
        return;
    }
    
    const elapsed = Math.floor((Date.now() - startTime - pauseTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.textContent = timeString;
}

function newGame() {
    console.log('Starting new game...');
    console.log('Current state - isCustomGame:', isCustomGame, 'currentCustomId:', currentCustomId);
    
    // Try to get stored game info as backup
    let storedGameInfo = null;
    try {
        const stored = sessionStorage.getItem('currentGameInfo');
        if (stored) {
            storedGameInfo = JSON.parse(stored);
            console.log('Found stored game info:', storedGameInfo);
        }
    } catch (error) {
        console.log('No valid stored game info');
    }
    
    // If we're currently in a custom game, restart the same custom configuration
    if (isCustomGame && minefield) {
        console.log('Restarting custom game with same configuration');
        const width = minefield.width;
        const height = minefield.height;
        const mines = minefield.mineCount;
        startCustomGame(width, height, mines, currentCustomId);
    } else if (isCustomGame && currentCustomId && customDifficultyManager) {
        // Fallback: try to get custom config from manager if minefield is unavailable
        console.log('Attempting to restart custom game from saved config');
        const customConfig = customDifficultyManager.getCustomDifficulty(currentCustomId);
        if (customConfig) {
            startCustomGame(customConfig.width, customConfig.height, customConfig.mines, currentCustomId);
        } else {
            console.log('Custom config not found, starting regular game');
            initializeGame();
        }
    } else if (storedGameInfo && storedGameInfo.isCustom) {
        // Use stored custom game info
        console.log('Restarting custom game from stored info');
        startCustomGame(storedGameInfo.width, storedGameInfo.height, storedGameInfo.mines, storedGameInfo.customId);
    } else {
        // Start regular game with current difficulty
        console.log('Starting regular game with current difficulty');
        initializeGame();
    }
}

function toggleDifficulty() {
    console.log('Toggling difficulty...');
    
    // Prevent difficulty changes during active challenges
    if (window.challengeManager && window.challengeManager.challengeActive) {
        console.log('Cannot change difficulty during active challenge');
        return;
    }
    
    // Exit custom game mode when manually switching difficulties
    clearCustomGameState();
    
    currentDifficulty = (currentDifficulty + 1) % difficulties.length;
    initializeGame();
}

function setDifficulty(difficultyName) {
    console.log('Setting difficulty to:', difficultyName);
    
    // Prevent difficulty changes during active challenges
    if (window.challengeManager && window.challengeManager.challengeActive) {
        console.log('Cannot change difficulty during active challenge');
        return;
    }
    
    // Exit custom game mode when manually switching difficulties
    clearCustomGameState();
    
    // Map difficulty names to indices
    const difficultyMap = {
        'easy': 0,
        'medium': 1,
        'hard': 2
    };
    
    if (difficultyMap.hasOwnProperty(difficultyName)) {
        currentDifficulty = difficultyMap[difficultyName];
        initializeGame();
    } else {
        console.error('Unknown difficulty:', difficultyName);
    }
}

function gameUseHint() {
    console.log('Using hint...');
    
    // Check if hints are enabled
    if (window.featureToggleManager && !window.featureToggleManager.isEnabled('hints')) {
        console.log('Hints are disabled');
        return;
    }
    
    if (!hintSystem || !minefield) {
        console.log('Hint system or minefield not available');
        return;
    }
    
    if (!hintSystem.hasHints()) {
        console.log('No hints remaining');
        return;
    }
    
    if (minefield.gameOver || minefield.gameWon) {
        console.log('Game is over, cannot use hint');
        return;
    }
    
    const hintResult = hintSystem.useHint(minefield);
    if (hintResult) {
        console.log(`Hint used! Highlighting cell at ${hintResult.row}, ${hintResult.col}`);
        hintSystem.highlightHintCell(hintResult.row, hintResult.col);
        updateHintDisplay();
        
        // Play hint sound
        if (soundManager) {
            soundManager.playSound('hint');
        }
        
        // Update status
        const statusEl = document.getElementById('game-status');
        if (statusEl) {
            statusEl.textContent = `💡 Hint used! Safe cell highlighted. ${hintResult.hintsRemaining} hints remaining.`;
            setTimeout(() => {
                if (!minefield.gameOver && !minefield.gameWon) {
                    statusEl.textContent = 'Left click to reveal • Right click to flag 🚩';
                }
            }, 3000);
        }
    } else {
        console.log('No safe cells available for hint');
        const statusEl = document.getElementById('game-status');
        if (statusEl) {
            statusEl.textContent = '💡 No safe cells available for hint!';
            setTimeout(() => {
                if (!minefield.gameOver && !minefield.gameWon) {
                    statusEl.textContent = 'Left click to reveal • Right click to flag 🚩';
                }
            }, 2000);
        }
    }
}

function gameToggleSound() {
    console.log('Toggling sound...');
    if (!soundManager) {
        console.log('Sound manager not available');
        return;
    }
    
    const enabled = soundManager.toggle();
    updateSoundDisplay(enabled);
    console.log('Sound', enabled ? 'enabled' : 'disabled');
}

function updateHintDisplay() {
    if (!hintSystem) return;
    
    const hintCountEl = document.getElementById('hint-count');
    const hintBtnEl = document.getElementById('hint-btn');
    
    const remaining = hintSystem.getHintsRemaining();
    
    // Update the top counter display
    if (hintCountEl) hintCountEl.textContent = remaining;
    
    // Update button state and tooltip
    if (hintBtnEl) {
        if (remaining === 0) {
            hintBtnEl.disabled = true;
            hintBtnEl.title = 'No hints remaining';
        } else {
            hintBtnEl.disabled = false;
            hintBtnEl.title = `${remaining} hints remaining`;
        }
    }
}

function updateUndoDisplay() {
    if (!undoSystem) return;
    
    const undoCountEl = document.getElementById('undo-count');
    const undoBtnEl = document.getElementById('undo-btn');
    
    const remaining = undoSystem.getUndosRemaining();
    
    // Update the top counter display
    if (undoCountEl) undoCountEl.textContent = remaining;
    
    // Update button state and tooltip
    if (undoBtnEl) {
        if (!undoSystem.hasUndosAvailable()) {
            undoBtnEl.disabled = true;
            undoBtnEl.title = 'No undos available';
        } else {
            undoBtnEl.disabled = false;
            undoBtnEl.title = `${remaining} undos remaining`;
        }
    }
}

function gameToggleTheme() {
    console.log('Toggling theme...');
    if (!themeManager) {
        console.log('Theme manager not available');
        return;
    }
    
    themeManager.nextTheme();
    const currentTheme = themeManager.getCurrentTheme();
    console.log('Theme changed to:', currentTheme.name);
}

function updateSoundDisplay(enabled) {
    const soundToggleEl = document.getElementById('sound-toggle');
    if (soundToggleEl) {
        if (enabled) {
            soundToggleEl.textContent = '🔊 Sound';
            soundToggleEl.classList.remove('disabled');
            soundToggleEl.title = 'Sound enabled - Click to disable';
        } else {
            soundToggleEl.textContent = '🔇 Sound';
            soundToggleEl.classList.add('disabled');
            soundToggleEl.title = 'Sound disabled - Click to enable';
        }
    }
}

function gameUseUndo() {
    console.log('Using undo...');
    if (!undoSystem || !minefield) {
        console.log('Undo system or minefield not available');
        return;
    }
    
    if (!undoSystem.hasUndosAvailable()) {
        console.log('No undos available');
        return;
    }
    
    const success = undoSystem.undo(minefield);
    if (success) {
        // Re-render the game with the restored state
        if (window.render) {
            window.render(minefield);
        }
        if (window.updateMineCounter) {
            window.updateMineCounter(minefield);
        }
        
        // Update displays
        updateUndoDisplay();
        
        // Update game status
        const statusEl = document.getElementById('game-status');
        if (statusEl && !minefield.gameOver && !minefield.gameWon) {
            statusEl.textContent = '⏪ Move undone! Left click to reveal • Right click to flag 🚩';
            statusEl.className = 'game-status';
            statusEl.style.color = '#f39c12';
            statusEl.style.textShadow = '0 0 10px #f39c12';
            
            // Restore normal status after 2 seconds
            setTimeout(() => {
                statusEl.textContent = 'Left click to reveal • Right click to flag 🚩';
                statusEl.style.color = '';
                statusEl.style.textShadow = '';
            }, 2000);
        }
        
        // Play sound
        if (soundManager && soundManager.isEnabled()) {
            soundManager.playSound('click');
        }
        
        console.log('Undo successful');
    } else {
        console.log('Undo failed');
    }
}

function gameToggleUndo() {
    console.log('Toggling undo feature...');
    if (!undoSystem) {
        console.log('Undo system not available');
        return;
    }
    
    const enabled = undoSystem.toggle();
    updateUndoDisplay();
    console.log('Undo feature', enabled ? 'enabled' : 'disabled');
    
    // Update feature toggle display
    if (window.featureToggleManager) {
        window.featureToggleManager.updateToggleDisplay('undo', enabled);
    }
}

// Start a custom game with specific dimensions or challenge config
function startCustomGame(configOrWidth, height, mines, customId = null) {
    let width, challengeConfig = null;
    
    // Handle both object config (for challenges) and individual parameters
    if (typeof configOrWidth === 'object' && configOrWidth.width) {
        // Challenge mode configuration object
        challengeConfig = configOrWidth;
        width = challengeConfig.width;
        height = challengeConfig.height;
        mines = challengeConfig.mines;
        customId = challengeConfig.customId || null;
        console.log('Starting challenge game:', challengeConfig);
    } else {
        // Original function signature
        width = configOrWidth;
        console.log('Starting custom game:', { width, height, mines, customId });
    }
    
    isCustomGame = true;
    currentCustomId = customId;
    
    // Store current custom game info for persistence
    const customGameInfo = {
        isCustom: true,
        width: width,
        height: height,
        mines: mines,
        customId: customId,
        challengeType: challengeConfig ? challengeConfig.challengeType : null,
        challengeData: challengeConfig || null
    };
    sessionStorage.setItem('currentGameInfo', JSON.stringify(customGameInfo));
    console.log('Stored custom game info:', customGameInfo);
    
    // Reset systems for new game
    if (hintSystem) {
        hintSystem.reset();
        updateHintDisplay();
    }
    
    if (undoSystem) {
        undoSystem.reset();
        updateUndoDisplay();
    }
    
    if (statisticsManager) {
        statisticsManager.resetTimer();
    }
    
    // Create minefield with custom dimensions
    let minefieldInstance;
    if (typeof window.Minefield === 'function') {
        minefieldInstance = new window.Minefield(width, height, mines);
    } else if (typeof Minefield === 'function') {
        minefieldInstance = new Minefield(width, height, mines);
    } else {
        throw new Error('Minefield constructor not available');
    }
    
    minefield = minefieldInstance;
    minefield.initialize();
    minefield.resetFirstClick();
    
    // Make minefield globally accessible for stats and other systems
    window.minefield = minefield;
    
    // Update UI
    const mineCountEl = document.getElementById('mine-count');
    const difficultyEl = document.getElementById('difficulty');
    
    if (mineCountEl) mineCountEl.textContent = mines;
    if (difficultyEl) {
        const customDiff = customId && customDifficultyManager ? 
            customDifficultyManager.getCustomDifficulty(customId) : null;
        const displayName = customDiff ? customDiff.name : `Custom ${width}×${height}`;
        difficultyEl.textContent = `${displayName} (${width}×${height}, ${mines} mines)`;
        difficultyEl.title = 'Click "New Game" to restart this custom configuration';
    }
    
    // Initialize feature toggles
    if (window.featureToggleManager) {
        window.featureToggleManager.updateUI();
    }
    
    // Render the game
    if (typeof window.render === 'function') {
        window.render(minefield);
    } else {
        console.error('Render function not available');
    }
    
    console.log('Custom game started successfully');
}

// Helper function to get current game information
function getCurrentGameInfo() {
    try {
        const stored = sessionStorage.getItem('currentGameInfo');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.log('Error getting game info:', error);
    }
    return null;
}

// Helper function to clear custom game state (for difficulty toggle)
function clearCustomGameState() {
    isCustomGame = false;
    currentCustomId = null;
    sessionStorage.removeItem('currentGameInfo');
    console.log('Cleared custom game state');
}

// Make functions available globally
window.newGame = newGame;
window.toggleDifficulty = toggleDifficulty;
window.setDifficulty = setDifficulty;
window.initializeGame = initializeGame;
window.gameUseHint = gameUseHint;
window.gameToggleSound = gameToggleSound;
window.gameToggleTheme = gameToggleTheme;
window.updateHintDisplay = updateHintDisplay;
window.updateSoundDisplay = updateSoundDisplay;
window.updateUndoDisplay = updateUndoDisplay;
window.gameUseUndo = gameUseUndo;
window.gameToggleUndo = gameToggleUndo;
window.startCustomGame = startCustomGame;
window.getCurrentGameInfo = getCurrentGameInfo;
window.clearCustomGameState = clearCustomGameState;

// Make custom game state variables globally accessible
window.isCustomGame = () => isCustomGame;
window.currentCustomId = () => currentCustomId;

// Simple setup function
function setupGame() {
    console.log('Setting up game...');
    
    // Check if all required classes are available
    if (typeof window.Minefield === 'undefined') {
        console.error('Minefield class not found!');
        return;
    }
    if (typeof window.Cell === 'undefined') {
        console.error('Cell class not found!');
        return;
    }
    if (typeof window.render === 'undefined') {
        console.error('Render function not found!');
        return;
    }
    
    console.log('All classes and functions found!');
    
    // Restore game state from storage if available
    try {
        const stored = sessionStorage.getItem('currentGameInfo');
        if (stored) {
            const gameInfo = JSON.parse(stored);
            console.log('Restoring game state:', gameInfo);
            if (gameInfo.isCustom) {
                isCustomGame = true;
                currentCustomId = gameInfo.customId;
                console.log('Restored custom game state');
            } else {
                isCustomGame = false;
                currentCustomId = null;
                if (gameInfo.difficulty !== undefined) {
                    currentDifficulty = gameInfo.difficulty;
                }
                console.log('Restored standard game state');
            }
        }
    } catch (error) {
        console.log('Could not restore game state:', error);
    }
    
    // Initialize sound manager and hint system
    if (window.SoundManager && !soundManager) {
        soundManager = new window.SoundManager();
        window.soundManager = soundManager;
        console.log('Sound manager setup completed');
        
        // Initialize sound button state
        updateSoundDisplay(soundManager.isEnabled());
    }
    
    if (window.HintSystem && !hintSystem) {
        hintSystem = new window.HintSystem();
        window.hintSystem = hintSystem;
        console.log('Hint system setup completed');
        
        // Initialize hint button state
        updateHintDisplay();
    }
    
    if (window.ThemeManager && !themeManager) {
        themeManager = new window.ThemeManager();
        window.themeManager = themeManager;
        themeManager.initializeTheme();
        console.log('Theme manager setup completed');
    }
    
    // Initialize the game
    try {
        initializeGame();
        console.log('Game setup completed successfully!');
        
        // Set up stats button event listener (with delay to ensure managers are ready)
        setTimeout(() => {
            const statsBtn = document.getElementById('stats-btn');
            if (statsBtn && window.statisticsManager) {
                statsBtn.addEventListener('click', () => {
                    window.statisticsManager.displayStatistics();
                });
                console.log('Stats button event listener set up');
            } else {
                console.warn('Stats button or statisticsManager not found:', {
                    statsBtn: !!statsBtn,
                    statisticsManager: !!window.statisticsManager
                });
            }
        }, 100);
    } catch (error) {
        console.error('Error during game initialization:', error);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, waiting for scripts...');
    setTimeout(setupGame, 300);
});

// Also try when window fully loads
window.addEventListener('load', () => {
    console.log('Window fully loaded');
    setTimeout(() => {
        if (!minefield) {
            console.log('Attempting backup initialization...');
            setupGame();
        }
    }, 200);
});