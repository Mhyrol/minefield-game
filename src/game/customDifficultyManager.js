// Custom Difficulty Manager for Minefield Game
class CustomDifficultyManager {
    constructor() {
        this.customDifficulties = [];
        this.currentCustom = null;
        this.loadCustomDifficulties();
        
        // Default constraints
        this.constraints = {
            minWidth: 5,
            maxWidth: 30,
            minHeight: 5,
            maxHeight: 24,
            minMines: 1,
            maxMinesRatio: 0.4 // Max 40% of cells can be mines
        };
    }

    // Validate a custom difficulty configuration
    validateConfiguration(width, height, mines) {
        const errors = [];
        
        // Check width bounds
        if (width < this.constraints.minWidth || width > this.constraints.maxWidth) {
            errors.push(`Width must be between ${this.constraints.minWidth} and ${this.constraints.maxWidth}`);
        }
        
        // Check height bounds
        if (height < this.constraints.minHeight || height > this.constraints.maxHeight) {
            errors.push(`Height must be between ${this.constraints.minHeight} and ${this.constraints.maxHeight}`);
        }
        
        // Check mine bounds
        const totalCells = width * height;
        const maxMines = Math.floor(totalCells * this.constraints.maxMinesRatio);
        
        if (mines < this.constraints.minMines) {
            errors.push(`Must have at least ${this.constraints.minMines} mine`);
        }
        
        if (mines >= totalCells) {
            errors.push('Cannot have mines in all cells (game would be unplayable)');
        }
        
        if (mines > maxMines) {
            errors.push(`Too many mines! Maximum recommended: ${maxMines} (${Math.round(this.constraints.maxMinesRatio * 100)}% of cells)`);
        }
        
        return {
            valid: errors.length === 0,
            errors: errors,
            warnings: this.getWarnings(width, height, mines)
        };
    }

    // Get warnings for potentially difficult configurations
    getWarnings(width, height, mines) {
        const warnings = [];
        const totalCells = width * height;
        const mineRatio = mines / totalCells;
        
        // Very high mine density warning
        if (mineRatio > 0.25) {
            warnings.push('High mine density - game will be very challenging!');
        }
        
        // Very large grid warning
        if (width > 20 || height > 20) {
            warnings.push('Large grid may affect performance on slower devices');
        }
        
        // Very small grid warning
        if (width < 8 || height < 8) {
            warnings.push('Small grid may be too easy');
        }
        
        return warnings;
    }

    // Create a new custom difficulty
    createCustomDifficulty(name, width, height, mines) {
        const validation = this.validateConfiguration(width, height, mines);
        
        if (!validation.valid) {
            throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
        }
        
        const customDifficulty = {
            id: this.generateId(),
            name: name.trim() || `Custom ${width}×${height}`,
            width: parseInt(width),
            height: parseInt(height),
            mines: parseInt(mines),
            created: new Date().toISOString(),
            timesPlayed: 0,
            bestTime: null
        };
        
        // Check for duplicate names
        const existingIndex = this.customDifficulties.findIndex(d => d.name === customDifficulty.name);
        if (existingIndex !== -1) {
            // Update existing instead of creating duplicate
            this.customDifficulties[existingIndex] = { ...this.customDifficulties[existingIndex], ...customDifficulty };
        } else {
            this.customDifficulties.push(customDifficulty);
        }
        
        this.saveCustomDifficulties();
        return customDifficulty;
    }

    // Delete a custom difficulty
    deleteCustomDifficulty(id) {
        const index = this.customDifficulties.findIndex(d => d.id === id);
        if (index !== -1) {
            this.customDifficulties.splice(index, 1);
            this.saveCustomDifficulties();
            return true;
        }
        return false;
    }

    // Get all custom difficulties
    getCustomDifficulties() {
        return [...this.customDifficulties];
    }

    // Get a specific custom difficulty by ID
    getCustomDifficulty(id) {
        return this.customDifficulties.find(d => d.id === id);
    }

    // Update play statistics for a custom difficulty (legacy - kept for compatibility)
    updateStats(id, gameWon, timeElapsed) {
        // This method is now primarily for backward compatibility
        // The main statistics are handled by StatisticsManager with custom keys
        const difficulty = this.getCustomDifficulty(id);
        if (difficulty) {
            difficulty.timesPlayed++;
            if (gameWon && (difficulty.bestTime === null || timeElapsed < difficulty.bestTime)) {
                difficulty.bestTime = timeElapsed;
            }
            this.saveCustomDifficulties();
        }
    }

    // Clear all legacy stats from custom difficulty configs
    clearAllStats() {
        this.customDifficulties.forEach(diff => {
            diff.timesPlayed = 0;
            diff.bestTime = null;
        });
        this.saveCustomDifficulties();
        console.log('Legacy custom difficulty stats cleared');
    }

    // Generate a unique ID for custom difficulties
    generateId() {
        return 'custom_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Calculate recommended mine count for given dimensions
    getRecommendedMineCount(width, height) {
        const totalCells = width * height;
        
        // Use different ratios based on grid size
        let ratio;
        if (totalCells <= 64) {
            ratio = 0.15; // 15% for small grids
        } else if (totalCells <= 144) {
            ratio = 0.17; // 17% for medium grids  
        } else {
            ratio = 0.19; // 19% for large grids
        }
        
        return Math.max(1, Math.round(totalCells * ratio));
    }

    // Get mine count bounds for given dimensions
    getMineBounds(width, height) {
        const totalCells = width * height;
        return {
            min: this.constraints.minMines,
            max: Math.floor(totalCells * this.constraints.maxMinesRatio),
            recommended: this.getRecommendedMineCount(width, height)
        };
    }

    // Save custom difficulties to localStorage
    saveCustomDifficulties() {
        try {
            localStorage.setItem('minefield-custom-difficulties', JSON.stringify(this.customDifficulties));
        } catch (error) {
            console.warn('Could not save custom difficulties:', error);
        }
    }

    // Load custom difficulties from localStorage
    loadCustomDifficulties() {
        try {
            const saved = localStorage.getItem('minefield-custom-difficulties');
            if (saved) {
                this.customDifficulties = JSON.parse(saved);
            }
        } catch (error) {
            console.warn('Could not load custom difficulties:', error);
            this.customDifficulties = [];
        }
    }

    // Export custom difficulties (for backup/sharing)
    exportCustomDifficulties() {
        return {
            version: '1.0',
            exported: new Date().toISOString(),
            difficulties: this.customDifficulties
        };
    }

    // Import custom difficulties (from backup/sharing)
    importCustomDifficulties(data) {
        if (!data || !data.difficulties || !Array.isArray(data.difficulties)) {
            throw new Error('Invalid import data format');
        }
        
        let imported = 0;
        data.difficulties.forEach(diff => {
            try {
                // Validate each difficulty before importing
                const validation = this.validateConfiguration(diff.width, diff.height, diff.mines);
                if (validation.valid) {
                    // Create new ID to avoid conflicts
                    const importedDiff = {
                        ...diff,
                        id: this.generateId(),
                        name: diff.name + ' (imported)'
                    };
                    this.customDifficulties.push(importedDiff);
                    imported++;
                }
            } catch (error) {
                console.warn('Skipped invalid difficulty during import:', diff.name);
            }
        });
        
        this.saveCustomDifficulties();
        return imported;
    }
}

// Make CustomDifficultyManager available globally
window.CustomDifficultyManager = CustomDifficultyManager;
console.log('CustomDifficultyManager loaded');
