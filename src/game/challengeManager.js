// Challenge Manager - Simplified Version
// Manages Speed Run, Daily Challenges, Progressive, and Blind Mode

class ChallengeManager {
    constructor() {
        this.currentChallenge = null;
        this.challengeActive = false;
        this.challengeData = {};
        
        // Challenge types
        this.challenges = {
            speedrun: {
                name: 'Speed Run',
                description: 'Complete as fast as possible!',
                icon: '⚡',
                timeLimit: 300, // 5 minutes
                difficulties: [
                    { name: 'Sprint', width: 8, height: 8, mines: 10, timeLimit: 60 },
                    { name: 'Marathon', width: 12, height: 12, mines: 25, timeLimit: 180 },
                    { name: 'Ultra', width: 16, height: 16, mines: 50, timeLimit: 300 }
                ]
            },
            daily: {
                name: 'Daily Challenge',
                description: 'Special puzzle that changes daily',
                icon: '📅',
                seed: this.getTodaysSeed()
            },
            progressive: {
                name: 'Progressive Mode',
                description: 'Start easy, get harder each level',
                icon: '📈',
                currentLevel: 1,
                maxLevel: 10
            },
            blind: {
                name: 'Blind Mode',
                description: 'Limited visibility - only see adjacent cells',
                icon: '👁️',
                visibilityRadius: 1,
                difficulties: [
                    { name: 'Peek', width: 8, height: 8, mines: 8, radius: 2 },
                    { name: 'Squint', width: 10, height: 10, mines: 15, radius: 1 },
                    { name: 'Blind', width: 12, height: 12, mines: 20, radius: 1 }
                ]
            }
        };
        
        this.loadProgress();
    }
    
    // Get today's seed for daily challenge
    getTodaysSeed() {
        const today = new Date();
        const dateStr = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
        return this.hashCode(dateStr);
    }
    
    // Simple hash function for generating seeds
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }
    
    // Load challenge progress from localStorage
    loadProgress() {
        try {
            const saved = localStorage.getItem('challengeProgress');
            if (saved) {
                this.challengeData = JSON.parse(saved);
            }
        } catch (error) {
            console.warn('Could not load challenge progress:', error);
            this.challengeData = {};
        }
    }
    
    // Save challenge progress
    saveProgress() {
        try {
            localStorage.setItem('challengeProgress', JSON.stringify(this.challengeData));
        } catch (error) {
            console.warn('Could not save challenge progress:', error);
        }
    }
    
    // Start a specific challenge
    startChallenge(challengeType, difficulty = null) {
        console.log('Starting challenge:', challengeType, difficulty);
        
        // Prevent starting a new challenge if one is already active
        if (this.challengeActive) {
            console.warn('Cannot start new challenge - another challenge is already active');
            return null;
        }
        
        this.currentChallenge = challengeType;
        this.challengeActive = true;
        
        let gameConfig = null;
        
        switch (challengeType) {
            case 'speedrun':
                gameConfig = this.setupSpeedRun(difficulty);
                break;
            case 'daily':
                gameConfig = this.setupDailyChallenge();
                break;
            case 'progressive':
                gameConfig = this.setupProgressiveMode();
                break;
            case 'blind':
                gameConfig = this.setupBlindMode(difficulty);
                break;
        }
        
        if (gameConfig) {
            this.initializeChallengeGame(gameConfig);
            this.showChallengeStatus();
        }
        
        return gameConfig;
    }
    
    // Setup Speed Run challenge
    setupSpeedRun(difficulty = 0) {
        const speedDiff = this.challenges.speedrun.difficulties[difficulty];
        if (!speedDiff) return null;
        
        this.challengeData.speedrun = {
            difficulty: difficulty,
            startTime: Date.now(),
            timeLimit: speedDiff.timeLimit * 1000 // Convert to milliseconds
        };
        
        return {
            width: speedDiff.width,
            height: speedDiff.height,
            mines: speedDiff.mines,
            name: `Speed Run - ${speedDiff.name}`,
            challengeType: 'speedrun',
            timeLimit: speedDiff.timeLimit
        };
    }
    
    // Setup Daily Challenge
    setupDailyChallenge() {
        const seed = this.getTodaysSeed();
        
        // Generate consistent daily puzzle based on seed
        const rand = this.seededRandom(seed);
        const sizes = [
            { width: 9, height: 9, mines: 12 },
            { width: 10, height: 10, mines: 15 },
            { width: 11, height: 11, mines: 18 }
        ];
        
        const config = sizes[Math.floor(rand() * sizes.length)];
        
        this.challengeData.daily = {
            seed: seed,
            date: new Date().toDateString(),
            startTime: Date.now()
        };
        
        return {
            ...config,
            name: 'Daily Challenge',
            challengeType: 'daily',
            seed: seed
        };
    }
    
    // Setup Progressive Mode
    setupProgressiveMode() {
        if (!this.challengeData.progressive) {
            this.challengeData.progressive = { currentLevel: 1 };
        }
        
        const level = this.challengeData.progressive.currentLevel;
        
        // Progressive difficulty scaling
        const baseWidth = 6 + Math.floor(level / 2);
        const baseHeight = 6 + Math.floor(level / 2);
        const baseMines = Math.floor((baseWidth * baseHeight) * (0.12 + level * 0.01));
        
        return {
            width: Math.min(baseWidth, 16),
            height: Math.min(baseHeight, 16),
            mines: Math.min(baseMines, (baseWidth * baseHeight) * 0.25),
            name: `Progressive Level ${level}`,
            challengeType: 'progressive',
            level: level
        };
    }
    
    // Setup Blind Mode
    setupBlindMode(difficulty = 0) {
        const blindDiff = this.challenges.blind.difficulties[difficulty];
        if (!blindDiff) return null;
        
        this.challengeData.blind = {
            difficulty: difficulty,
            visibilityRadius: blindDiff.radius,
            startTime: Date.now()
        };
        
        return {
            width: blindDiff.width,
            height: blindDiff.height,
            mines: blindDiff.mines,
            name: `Blind Mode - ${blindDiff.name}`,
            challengeType: 'blind',
            visibilityRadius: blindDiff.radius
        };
    }
    
    // Initialize the challenge game
    initializeChallengeGame(config) {
        // Start the custom game with challenge configuration
        if (window.startCustomGame) {
            window.startCustomGame(config);
        }
        
        // Apply challenge-specific modifications
        this.applyChallengeModifications(config);
    }
    
    // Apply challenge-specific game modifications
    applyChallengeModifications(config) {
        switch (config.challengeType) {
            case 'speedrun':
                this.prepareSpeedRunTimer(config.timeLimit);
                break;
            case 'blind':
                this.enableBlindMode(config.visibilityRadius);
                break;
            case 'progressive':
                this.showProgressiveInfo(config.level);
                break;
            case 'daily':
                this.showDailyInfo();
                break;
        }
    }
    
    // Prepare speed run timer (doesn't start until first click)
    prepareSpeedRunTimer(timeLimit) {
        const infoEl = document.getElementById('challenge-info');
        if (infoEl) {
            infoEl.textContent = `⚡ Speed Run - Ready (${timeLimit}s)`;
        }
        
        // Store time limit for when timer actually starts
        this.speedRunTimeLimit = timeLimit;
        this.speedRunStarted = false;
    }
    
    // Start speed run timer (called on first click)
    startSpeedRunTimer(timeLimit) {
        const infoEl = document.getElementById('challenge-info');
        if (!infoEl) return;
        
        const startTime = Date.now();
        const endTime = startTime + (timeLimit * 1000);
        
        const timer = setInterval(() => {
            const remaining = Math.max(0, endTime - Date.now());
            const seconds = Math.ceil(remaining / 1000);
            
            infoEl.textContent = `⚡ Speed Run - ${seconds}s`;
            
            if (remaining <= 0) {
                clearInterval(timer);
                this.challengeFailed('Time up!');
            }
        }, 100);
        
        // Store timer for cleanup
        this.challengeTimer = timer;
        this.speedRunStarted = true;
    }
    
    // Method to be called on first click
    onFirstClick() {
        if (this.currentChallenge === 'speedrun' && !this.speedRunStarted) {
            this.startSpeedRunTimer(this.speedRunTimeLimit);
        }
    }
    
    // Enable blind mode visibility
    enableBlindMode(radius) {
        if (window.minefield) {
            window.minefield.blindMode = true;
            window.minefield.visibilityRadius = radius;
            
            // Re-render with blind mode
            if (window.render) {
                window.render(window.minefield);
            }
        }
    }
    
    // Show challenge status
    showChallengeStatus() {
        const statusEl = document.getElementById('challenge-status-display');
        const infoEl = document.getElementById('challenge-info');
        
        if (statusEl && infoEl) {
            const challenge = this.challenges[this.currentChallenge];
            infoEl.textContent = `${challenge.icon} ${challenge.name}`;
            statusEl.style.display = 'inline-block';
        }
        
        // Update button states - disable controls during challenge
        this.updateButtonStates(true);
    }
    
    // Handle challenge completion
    challengeCompleted() {
        if (!this.challengeActive) return;
        
        console.log('Challenge completed!');
        
        const challenge = this.currentChallenge;
        const endTime = Date.now();
        
        // Record completion
        if (!this.challengeData[challenge]) this.challengeData[challenge] = {};
        this.challengeData[challenge].completedAt = endTime;
        
        // Handle specific challenge completion
        switch (challenge) {
            case 'progressive':
                this.challengeData.progressive.currentLevel++;
                this.showNotification('Level Complete!', `Advancing to Level ${this.challengeData.progressive.currentLevel}`, 'success');
                break;
            case 'speedrun':
                const time = (endTime - this.challengeData.speedrun.startTime) / 1000;
                this.showNotification('Speed Run Complete!', `Time: ${time.toFixed(1)}s`, 'success');
                break;
            default:
                this.showNotification('Challenge Complete!', 'Well done!', 'success');
        }
        
        this.saveProgress();
        this.endChallenge();
    }
    
    // Handle challenge failure
    challengeFailed(reason) {
        if (!this.challengeActive) return;
        
        console.log('Challenge failed:', reason);
        this.showNotification('Challenge Failed', reason, 'error');
        this.endChallenge();
    }
    
    // End current challenge
    endChallenge() {
        this.challengeActive = false;
        this.currentChallenge = null;
        
        // Clean up timers
        if (this.challengeTimer) {
            clearInterval(this.challengeTimer);
            this.challengeTimer = null;
        }
        
        // Reset speed run state
        this.speedRunTimeLimit = null;
        this.speedRunStarted = false;
        
        // Hide integrated status display
        const statusEl = document.getElementById('challenge-status-display');
        if (statusEl) {
            statusEl.style.display = 'none';
        }
        
        // Remove any legacy floating status (fallback)
        const legacyStatusEl = document.getElementById('challenge-status');
        if (legacyStatusEl) {
            legacyStatusEl.remove();
        }
        
        // Restore button states - enable controls after challenge
        this.updateButtonStates(false);
        
        // Disable challenge-specific features
        if (window.minefield) {
            window.minefield.blindMode = false;
            window.minefield.visibilityRadius = null;
            
            if (window.render) {
                window.render(window.minefield);
            }
        }
    }
    
    // Show notification
    showNotification(title, message, type = 'info') {
        // Add CSS animations if not already added
        if (!document.getElementById('challenge-animations')) {
            const style = document.createElement('style');
            style.id = 'challenge-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        const notification = document.createElement('div');
        notification.className = `challenge-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <strong>${title}</strong>
                <div style="margin-top: 4px; opacity: 0.9;">${message}</div>
            </div>
            <div style="position: absolute; top: 8px; right: 12px; cursor: pointer; font-size: 18px; opacity: 0.7;" onclick="this.parentElement.click()">&times;</div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 120px;
            right: 20px;
            background: ${type === 'success' ? 'linear-gradient(145deg, #2ecc71, #27ae60)' : 
                         type === 'error' ? 'linear-gradient(145deg, #e74c3c, #c0392b)' : 
                         'linear-gradient(145deg, #3498db, #2980b9)'};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 6px 25px rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(10px);
            z-index: 10001;
            max-width: 320px;
            min-width: 250px;
            animation: slideInRight 0.4s ease-out;
            cursor: pointer;
            position: relative;
            border: 1px solid rgba(255, 255, 255, 0.2);
        `;
        
        // Click to dismiss
        notification.addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        });
        
        document.body.appendChild(notification);
        
        // Auto-dismiss after appropriate time
        const dismissTime = type === 'error' ? 6000 : 4500;
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, dismissTime);
    }
    
    // Seeded random number generator
    seededRandom(seed) {
        let s = seed;
        return function() {
            s = Math.sin(s) * 10000;
            return s - Math.floor(s);
        };
    }
    
    // Show progressive info
    showProgressiveInfo(level) {
        const infoEl = document.getElementById('challenge-info');
        if (infoEl) {
            infoEl.textContent = `📈 Progressive Level ${level}`;
        }
    }
    
    // Show daily info
    showDailyInfo() {
        const infoEl = document.getElementById('challenge-info');
        if (infoEl) {
            infoEl.textContent = `📅 Daily Challenge`;
        }
    }
    
    // Update button states during/after challenges
    updateButtonStates(challengeActive) {
        // Buttons to disable during challenges
        const buttonsToDisable = [
            'difficulty-btn',
            'challenge-btn',
            'new-game-btn'
        ];
        
        buttonsToDisable.forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.disabled = challengeActive;
                if (challengeActive) {
                    button.style.opacity = '0.5';
                    button.style.cursor = 'not-allowed';
                } else {
                    button.style.opacity = '1';
                    button.style.cursor = 'pointer';
                }
            }
        });
        
        // Show/hide end challenge button
        const endChallengeBtn = document.getElementById('end-challenge-btn');
        if (endChallengeBtn) {
            endChallengeBtn.style.display = challengeActive ? 'inline-block' : 'none';
        }
        
        // Update challenge button text
        const challengeBtn = document.getElementById('challenge-btn');
        if (challengeBtn) {
            if (challengeActive) {
                challengeBtn.textContent = '🏆 Challenge (Active)';
            } else {
                challengeBtn.textContent = '🏆 Challenge';
            }
        }
    }
    
    // Get challenge statistics
    getStats() {
        return {
            active: this.challengeActive,
            current: this.currentChallenge,
            data: this.challengeData
        };
    }
}

// Make ChallengeManager available globally
window.ChallengeManager = ChallengeManager;
console.log('ChallengeManager loaded');
