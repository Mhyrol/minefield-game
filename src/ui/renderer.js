function render(minefield) {
    console.log('Rendering game board...');
    const boardElement = document.getElementById('game-board');
    if (!boardElement) {
        console.error('Game board element not found!');
        return;
    }
    
    boardElement.innerHTML = '';
    
    // Set grid template for the board - use fixed cell sizes
    boardElement.style.gridTemplateColumns = `repeat(${minefield.width}, 35px)`;
    boardElement.style.gridTemplateRows = `repeat(${minefield.height}, 35px)`;

    let cellCount = 0;
    minefield.cells.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
            const cellElement = document.createElement('div');
            cellElement.className = 'cell';
            cellCount++;
            
            // Check if cell should be visible in blind mode
            let isVisible = true;
            if (minefield.blindMode && minefield.visibilityRadius !== undefined) {
                isVisible = isCellVisibleInBlindMode(minefield, rowIndex, colIndex);
                if (!isVisible) {
                    cellElement.classList.add('blind-hidden');
                    cellElement.classList.remove('revealed', 'flagged', 'question', 'mine');
                    cellElement.textContent = '';
                    
                    // Add event listeners for blind hidden cells
                    cellElement.addEventListener('click', (e) => {
                        e.preventDefault();
                    });
                    cellElement.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                    });
                    
                    // Add to board and continue to next cell
                    boardElement.appendChild(cellElement);
                    return;
                } else {
                    cellElement.classList.remove('blind-hidden');
                }
            } else {
                cellElement.classList.remove('blind-hidden');
            }
            
            // Add cell state classes
            if (cell.isRevealed) {
                cellElement.classList.add('revealed');
                if (cell.isMine) {
                    cellElement.classList.add('mine');
                    cellElement.textContent = '💣';
                } else if (cell.adjacentMines > 0) {
                    cellElement.textContent = cell.adjacentMines;
                    cellElement.classList.add(`number-${cell.adjacentMines}`);
                    cellElement.setAttribute('data-has-numbers', 'true'); // For auto-reveal styling
                }
            } else if (cell.isFlagged) {
                cellElement.classList.add('flagged');
                cellElement.textContent = '🚩';
            } else if (cell.isQuestionMarked) {
                cellElement.classList.add('question');
                cellElement.textContent = '❓';
            }

            // Left click to reveal or auto-reveal
            cellElement.addEventListener('click', (e) => {
                e.preventDefault();
                console.log(`Cell clicked: ${rowIndex}, ${colIndex}`);
                
                if (!minefield.gameOver) {
                    let actionTaken = false;
                    
                    // Auto-reveal on revealed number cells (if enabled)
                    if (cell.isRevealed && cell.adjacentMines > 0 && 
                        window.featureToggleManager && window.featureToggleManager.isEnabled('autoReveal')) {
                        console.log(`Auto-reveal attempt on cell ${rowIndex}, ${colIndex} with ${cell.adjacentMines} adjacent mines`);
                        actionTaken = minefield.autoRevealSurrounding(rowIndex, colIndex);
                        
                        if (actionTaken) {
                            // Play click sound for auto-reveal
                            if (typeof soundManager !== 'undefined' && soundManager && soundManager.isEnabled()) {
                                if (minefield.gameOver) {
                                    soundManager.playSound('mine');
                                } else {
                                    soundManager.playSound('click');
                                }
                            }
                        }
                    }
                    // Regular reveal for unrevealed cells
                    else if (!cell.isFlagged && !cell.isQuestionMarked && !cell.isRevealed) {
                        // Save game state before making a move (for undo)
                        if (window.undoSystem && window.undoSystem.isEnabled()) {
                            window.undoSystem.saveState(minefield);
                        }
                        
                        // Start timer on first click
                        if (window.statisticsManager && minefield.isFirstClick) {
                            window.statisticsManager.startTimer();
                        }
                        
                        // Store first click status before reveal
                        const wasFirstClick = minefield.isFirstClick;
                        
                        minefield.revealCell(rowIndex, colIndex);
                        
                        // Update undo display after move
                        if (window.updateUndoDisplay) {
                            window.updateUndoDisplay();
                        }
                        
                        // Play sound AFTER revealCell (so first click safety has already processed)
                        if (typeof soundManager !== 'undefined' && soundManager && soundManager.isEnabled()) {
                            if (minefield.gameOver) {
                                soundManager.playSound('mine');
                            } else {
                                soundManager.playSound('click');
                            }
                        }
                        actionTaken = true;
                    }
                    
                    if (actionTaken) {
                        updateGameDisplay(minefield);
                    }
                }
            });

            // Right click to cycle through flag states
            cellElement.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                console.log(`Cell right-clicked: ${rowIndex}, ${colIndex}`);
                if (!cell.isRevealed && !minefield.gameOver) {
                    // Play flag sound
                    if (typeof soundManager !== 'undefined' && soundManager && soundManager.isEnabled()) {
                        soundManager.playSound('flag');
                    }
                    
                    cell.toggleFlag();
                    updateMineCounter(minefield);
                    render(minefield);
                }
            });

            boardElement.appendChild(cellElement);
        });
    });
    console.log(`Rendered ${cellCount} cells`);
}

function updateGameDisplay(minefield) {
    render(minefield);
    updateMineCounter(minefield);
    updateGameStatus(minefield);
}

function updateMineCounter(minefield) {
    const flaggedCount = minefield.getFlaggedCount();
    const remainingMines = minefield.mineCount - flaggedCount;
    document.getElementById('mine-count').textContent = remainingMines;
}

function updateGameStatus(minefield) {
    const statusElement = document.getElementById('game-status');
    
    if (minefield.gameWon) {
        statusElement.textContent = '🎉 Congratulations! You won! 🎉';
        statusElement.className = 'game-status game-won';
        
        // Stop the timer when game is won
        if (window.statisticsManager) {
            window.statisticsManager.stopTimer();
            const difficulty = getCurrentDifficulty();
            console.log('Recording win for difficulty:', difficulty);
            window.statisticsManager.recordGame(difficulty, true);
            
            // Update custom difficulty stats if applicable
            if (window.isCustomGame && window.isCustomGame() && window.currentCustomId && window.currentCustomId() && window.customDifficultyManager && window.statisticsManager) {
                const timeElapsed = window.statisticsManager.getCurrentTime();
                window.customDifficultyManager.updateStats(window.currentCustomId(), true, timeElapsed);
            }
        }
        
        // Play win sound
        if (typeof soundManager !== 'undefined' && soundManager && soundManager.isEnabled()) {
            soundManager.playSound('win');
        }
        
        // Handle challenge completion
        if (window.challengeManager && window.challengeManager.challengeActive) {
            window.challengeManager.challengeCompleted();
        }
    } else if (minefield.gameOver) {
        statusElement.textContent = '💥 Game Over! Click New Game to try again.';
        statusElement.className = 'game-status game-over';
        
        // Stop the timer when game is lost
        if (window.statisticsManager) {
            window.statisticsManager.stopTimer();
            const difficulty = getCurrentDifficulty();
            console.log('Recording loss for difficulty:', difficulty);
            window.statisticsManager.recordGame(difficulty, false);
            
            // Update custom difficulty stats if applicable
            if (window.isCustomGame && window.isCustomGame() && window.currentCustomId && window.currentCustomId() && window.customDifficultyManager && window.statisticsManager) {
                const timeElapsed = window.statisticsManager.getCurrentTime();
                window.customDifficultyManager.updateStats(window.currentCustomId(), false, timeElapsed);
            }
        }
        
        // Handle challenge failure
        if (window.challengeManager && window.challengeManager.challengeActive) {
            window.challengeManager.challengeFailed('Game Over');
        }
        
        // Note: Mines are already revealed by minefield.revealCell() when game ends
        // No need to call revealAllMines() again here
    } else {
        // Build status text based on enabled features
        let statusText = 'Left click to reveal';
        
        if (window.featureToggleManager && window.featureToggleManager.isEnabled('autoReveal')) {
            statusText += ' • Click numbers to auto-reveal';
        }
        
        statusText += ' • Right click to cycle: 🚩 → ❓ → Hidden';
        
        statusElement.textContent = statusText;
        statusElement.className = 'game-status';
    }
}

// Helper function to get current difficulty for statistics
function getCurrentDifficulty() {
    // Check if we're in a custom game
    if (window.isCustomGame && window.isCustomGame()) {
        // For custom games, we need to return an object with width, height, mines
        // so that StatisticsManager can generate the proper key like "custom_8x8_10"
        if (window.minefield) {
            return {
                width: window.minefield.width,
                height: window.minefield.height,
                mines: window.minefield.mineCount
            };
        }
        // Fallback: try to get dimensions from DOM or custom difficulty manager
        const difficultyEl = document.getElementById('difficulty');
        if (difficultyEl && window.currentCustomId && window.currentCustomId() && window.customDifficultyManager) {
            const customConfig = window.customDifficultyManager.getCustomDifficulty(window.currentCustomId());
            if (customConfig) {
                return {
                    width: customConfig.width,
                    height: customConfig.height,
                    mines: customConfig.mines
                };
            }
        }
        // Last resort fallback
        return 'custom';
    }
    
    // This should match the difficulty from index.js
    const difficultyEl = document.getElementById('difficulty');
    if (difficultyEl) {
        const difficultyText = difficultyEl.textContent.toLowerCase();
        if (difficultyText.includes('easy')) return 'easy';
        if (difficultyText.includes('medium')) return 'medium';
        if (difficultyText.includes('hard')) return 'hard';
    }
    return 'easy'; // default
}

// Check if a cell should be visible in blind mode
function isCellVisibleInBlindMode(minefield, row, col) {
    const radius = minefield.visibilityRadius || 1;
    
    // If no cells have been revealed yet, show a starting area in the center
    let hasRevealedCells = false;
    for (let r = 0; r < minefield.height; r++) {
        for (let c = 0; c < minefield.width; c++) {
            if (minefield.cells[r][c].isRevealed) {
                hasRevealedCells = true;
                break;
            }
        }
        if (hasRevealedCells) break;
    }
    
    if (!hasRevealedCells) {
        // Show initial area around the center of the board
        const centerRow = Math.floor(minefield.height / 2);
        const centerCol = Math.floor(minefield.width / 2);
        const distance = Math.max(Math.abs(row - centerRow), Math.abs(col - centerCol));
        return distance <= radius;
    }
    
    // Show cells within visibility radius of any revealed cell
    for (let r = 0; r < minefield.height; r++) {
        for (let c = 0; c < minefield.width; c++) {
            if (minefield.cells[r][c].isRevealed) {
                const distance = Math.max(Math.abs(r - row), Math.abs(c - col));
                if (distance <= radius) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

// Make functions available globally
window.render = render;
window.updateGameDisplay = updateGameDisplay;
window.updateMineCounter = updateMineCounter;
window.updateGameStatus = updateGameStatus;
console.log('Renderer functions loaded');