/**
 * Statistics Manager
 * Handles game timing, statistics tracking, and best times storage
 */

class StatisticsManager {
    constructor() {
        this.gameStartTime = null;
        this.gameEndTime = null;
        this.isGameActive = false;
        this.currentGameTime = 0;
        this.timerInterval = null;
        this.isPaused = false;
        this.pauseStartTime = 0;
        this.totalPauseTime = 0;
        
        // Load saved statistics from localStorage
        this.statistics = this.loadStatistics();
    }

    // Start the game timer
    startTimer() {
        if (this.isGameActive) return; // Already running
        
        this.gameStartTime = Date.now();
        this.gameEndTime = null;
        this.isGameActive = true;
        this.currentGameTime = 0;
        this.isPaused = false;
        this.pauseStartTime = 0;
        this.totalPauseTime = 0;
        
        // Update timer every second
        this.timerInterval = setInterval(() => {
            if (this.isGameActive && !this.isPaused) {
                this.currentGameTime = Math.floor((Date.now() - this.gameStartTime - this.totalPauseTime) / 1000);
                this.updateTimerDisplay();
            }
        }, 100); // Update every 100ms for smooth display
        
        console.log('Game timer started');
    }

    // Stop the game timer
    stopTimer() {
        if (!this.isGameActive) return;
        
        this.gameEndTime = Date.now();
        this.isGameActive = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.currentGameTime = Math.floor((this.gameEndTime - this.gameStartTime) / 1000);
        console.log(`Game timer stopped at ${this.currentGameTime} seconds`);
        
        return this.currentGameTime;
    }

    // Pause the timer (for save/load functionality later)
    pauseTimer() {
        if (!this.isGameActive) return;
        
        this.isGameActive = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.currentGameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        console.log('Game timer paused');
    }

    // Resume the timer
    resumeTimer() {
        if (this.isGameActive) return;
        
        // Adjust start time to account for paused time
        this.gameStartTime = Date.now() - (this.currentGameTime * 1000);
        this.isGameActive = true;
        
        this.timerInterval = setInterval(() => {
            if (this.isGameActive) {
                this.currentGameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
                this.updateTimerDisplay();
            }
        }, 100);
        
        console.log('Game timer resumed');
    }

    // Reset the timer
    resetTimer() {
        this.stopTimer();
        this.gameStartTime = null;
        this.gameEndTime = null;
        this.currentGameTime = 0;
        this.updateTimerDisplay();
        console.log('Game timer reset');
    }

    // Pause the timer
    pauseTimer() {
        if (!this.isGameActive || this.isPaused) return;
        this.isPaused = true;
        this.pauseStartTime = Date.now();
        console.log('StatisticsManager: Timer paused');
    }

    // Resume the timer
    resumeTimer() {
        if (!this.isGameActive || !this.isPaused) return;
        const pauseDuration = Date.now() - this.pauseStartTime;
        this.totalPauseTime += pauseDuration;
        this.isPaused = false;
        console.log('StatisticsManager: Timer resumed, pause duration:', pauseDuration);
    }

    // Get current game time in seconds
    getCurrentTime() {
        if (this.isGameActive && this.gameStartTime) {
            return Math.floor((Date.now() - this.gameStartTime - this.totalPauseTime) / 1000);
        }
        return this.currentGameTime;
    }

    // Format time as MM:SS
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Update the timer display in the UI
    updateTimerDisplay() {
        const timerEl = document.getElementById('game-timer');
        if (timerEl) {
            timerEl.textContent = this.formatTime(this.getCurrentTime());
        }
    }

    // Record a game result
    recordGame(difficulty, isWin, gameTime = null) {
        const finalTime = gameTime || this.getCurrentTime();
        const difficultyKey = this.getDifficultyKey(difficulty);
        
        console.log('Recording game:', { difficulty, difficultyKey, isWin, finalTime });
        
        // Initialize difficulty stats if not exists
        if (!this.statistics[difficultyKey]) {
            this.statistics[difficultyKey] = {
                gamesPlayed: 0,
                gamesWon: 0,
                totalTime: 0,
                bestTime: null,
                averageTime: 0,
                winPercentage: 0,
                currentStreak: 0,
                longestStreak: 0
            };
        }
        
        const stats = this.statistics[difficultyKey];
        
        // Update basic stats
        stats.gamesPlayed++;
        stats.totalTime += finalTime;
        
        if (isWin) {
            stats.gamesWon++;
            
            // Update best time
            if (stats.bestTime === null || finalTime < stats.bestTime) {
                stats.bestTime = finalTime;
                console.log(`New best time for ${difficultyKey}: ${this.formatTime(finalTime)}`);
            }
            
            // Update streak
            stats.currentStreak++;
            if (stats.currentStreak > stats.longestStreak) {
                stats.longestStreak = stats.currentStreak;
            }
        } else {
            // Reset current streak on loss
            stats.currentStreak = 0;
        }
        
        // Calculate averages and percentages
        stats.averageTime = Math.round(stats.totalTime / stats.gamesPlayed);
        stats.winPercentage = Math.round((stats.gamesWon / stats.gamesPlayed) * 100);
        
        // Save to localStorage
        this.saveStatistics();
        
        console.log(`Game recorded: ${difficultyKey}, Win: ${isWin}, Time: ${this.formatTime(finalTime)}`);
        
        // Update statistics display
        this.updateStatisticsDisplay();
        
        return {
            isNewBest: isWin && (stats.bestTime === finalTime),
            finalTime: finalTime,
            stats: { ...stats }
        };
    }

    // Get difficulty key for statistics
    getDifficultyKey(difficulty) {
        if (typeof difficulty === 'string') {
            return difficulty.toLowerCase();
        }
        
        // Create key from difficulty object
        const { width, height, mines } = difficulty;
        
        // Check for standard difficulties
        if (width === 9 && height === 9 && mines === 10) return 'easy';
        if (width === 16 && height === 16 && mines === 40) return 'medium';
        if (width === 30 && height === 16 && mines === 99) return 'hard';
        
        // Custom difficulty
        return `custom_${width}x${height}_${mines}`;
    }

    // Get statistics for a specific difficulty
    getStatistics(difficulty) {
        const key = this.getDifficultyKey(difficulty);
        return this.statistics[key] || null;
    }

    // Get all statistics
    getAllStatistics() {
        return { ...this.statistics };
    }

    // Load statistics from localStorage
    loadStatistics() {
        try {
            const saved = localStorage.getItem('minefield_statistics');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
        
        // Return default statistics structure
        return {
            easy: null,
            medium: null,
            hard: null
        };
    }

    // Save statistics to localStorage
    saveStatistics() {
        try {
            localStorage.setItem('minefield_statistics', JSON.stringify(this.statistics));
        } catch (error) {
            console.error('Error saving statistics:', error);
        }
    }

    // Update the statistics display in the UI
    updateStatisticsDisplay() {
        // Update statistics for each difficulty
        ['easy', 'medium', 'hard'].forEach(difficulty => {
            const stats = this.getStatistics(difficulty);
            
            if (stats) {
                // Update the statistics in the modal
                const elements = {
                    played: document.getElementById(`${difficulty}-played`),
                    won: document.getElementById(`${difficulty}-won`),
                    winrate: document.getElementById(`${difficulty}-winrate`),
                    best: document.getElementById(`${difficulty}-best`),
                    average: document.getElementById(`${difficulty}-average`),
                    streak: document.getElementById(`${difficulty}-streak`)
                };
                
                if (elements.played) elements.played.textContent = stats.gamesPlayed || 0;
                if (elements.won) elements.won.textContent = stats.gamesWon || 0;
                if (elements.winrate) elements.winrate.textContent = `${stats.winPercentage || 0}%`;
                if (elements.best) elements.best.textContent = stats.bestTime ? this.formatTime(stats.bestTime) : 'N/A';
                if (elements.average) elements.average.textContent = stats.averageTime ? this.formatTime(stats.averageTime) : 'N/A';
                if (elements.streak) elements.streak.textContent = stats.currentStreak || 0;
            } else {
                // Clear display for no stats
                const elements = {
                    played: document.getElementById(`${difficulty}-played`),
                    won: document.getElementById(`${difficulty}-won`),
                    winrate: document.getElementById(`${difficulty}-winrate`),
                    best: document.getElementById(`${difficulty}-best`),
                    average: document.getElementById(`${difficulty}-average`),
                    streak: document.getElementById(`${difficulty}-streak`)
                };
                
                if (elements.played) elements.played.textContent = '0';
                if (elements.won) elements.won.textContent = '0';
                if (elements.winrate) elements.winrate.textContent = '0%';
                if (elements.best) elements.best.textContent = 'N/A';
                if (elements.average) elements.average.textContent = 'N/A';
                if (elements.streak) elements.streak.textContent = '0';
            }
        });
        
        // Dispatch custom event for other components
        const event = new CustomEvent('statisticsUpdated', {
            detail: this.statistics
        });
        document.dispatchEvent(event);
    }

    // Reset all statistics (with confirmation)
    resetStatistics() {
        this.statistics = {
            easy: null,
            medium: null,
            hard: null
        };
        this.saveStatistics();
        this.updateStatisticsDisplay();
        console.log('All statistics reset');
    }

    // Get formatted statistics for display
    getFormattedStats(difficulty) {
        const stats = this.getStatistics(difficulty);
        if (!stats) return null;
        
        return {
            gamesPlayed: stats.gamesPlayed,
            gamesWon: stats.gamesWon,
            winPercentage: `${stats.winPercentage}%`,
            bestTime: stats.bestTime ? this.formatTime(stats.bestTime) : 'N/A',
            averageTime: this.formatTime(stats.averageTime),
            currentStreak: stats.currentStreak,
            longestStreak: stats.longestStreak
        };
    }

    // Display statistics modal
    displayStatistics() {
        this.updateStatisticsDisplay();
        const modal = document.getElementById('stats-modal');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    // Clear all statistics
    clearStatistics() {
        // Reset to only standard difficulties - this will remove all custom difficulty stats too
        this.statistics = {
            easy: {
                gamesPlayed: 0,
                gamesWon: 0,
                totalTime: 0,
                bestTime: null,
                averageTime: 0,
                winPercentage: 0,
                currentStreak: 0,
                longestStreak: 0
            },
            medium: {
                gamesPlayed: 0,
                gamesWon: 0,
                totalTime: 0,
                bestTime: null,
                averageTime: 0,
                winPercentage: 0,
                currentStreak: 0,
                longestStreak: 0
            },
            hard: {
                gamesPlayed: 0,
                gamesWon: 0,
                totalTime: 0,
                bestTime: null,
                averageTime: 0,
                winPercentage: 0,
                currentStreak: 0,
                longestStreak: 0
            }
        };
        
        // Also clear any legacy stats from custom difficulty configs
        if (window.customDifficultyManager) {
            window.customDifficultyManager.clearAllStats();
        }
        
        this.saveStatistics();
        this.updateStatisticsDisplay();
        console.log('All statistics cleared (including custom difficulty stats)');
    }

    // Check if current game time would be a new record
    wouldBeNewRecord(difficulty) {
        const stats = this.getStatistics(difficulty);
        if (!stats || stats.bestTime === null) return true;
        
        const currentTime = this.getCurrentTime();
        return currentTime < stats.bestTime;
    }
}

// Make StatisticsManager available globally
window.StatisticsManager = StatisticsManager;
console.log('StatisticsManager class loaded');
