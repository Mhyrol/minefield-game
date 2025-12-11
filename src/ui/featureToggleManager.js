// Feature Toggle Manager
// Manages optional game features like hints and auto-reveal

class FeatureToggleManager {
    constructor() {
        this.features = {
            hints: true,      // Hint system enabled by default
            autoReveal: true, // Auto-reveal enabled by default
            undo: true        // Undo system enabled by default
        };
        
        this.loadSettings();
        this.setupUI();
    }

    // Load feature settings from localStorage
    loadSettings() {
        try {
            const saved = localStorage.getItem('minefield-features');
            if (saved) {
                const settings = JSON.parse(saved);
                this.features = { ...this.features, ...settings };
            }
        } catch (error) {
            console.warn('Could not load feature settings:', error);
        }
    }

    // Save feature settings to localStorage
    saveSettings() {
        try {
            localStorage.setItem('minefield-features', JSON.stringify(this.features));
        } catch (error) {
            console.warn('Could not save feature settings:', error);
        }
    }

    // Toggle a specific feature
    toggleFeature(featureName) {
        if (this.features.hasOwnProperty(featureName)) {
            this.features[featureName] = !this.features[featureName];
            this.saveSettings();
            
            // Apply feature-specific logic
            if (featureName === 'hints' && window.hintSystem) {
                // Sync hint system with feature toggle
                window.hintSystem.enabled = this.features.hints;
            } else if (featureName === 'undo' && window.undoSystem) {
                // Sync undo system with feature toggle
                window.undoSystem.enabled = this.features.undo;
                if (window.updateUndoDisplay) {
                    window.updateUndoDisplay();
                }
            }
            
            this.updateUI();
            console.log(`${featureName} ${this.features[featureName] ? 'enabled' : 'disabled'}`);
            return this.features[featureName];
        }
        return false;
    }

    // Check if a feature is enabled
    isEnabled(featureName) {
        return this.features[featureName] || false;
    }

    // Setup UI elements
    setupUI() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.createSettingsDropdown());
        } else {
            this.createSettingsDropdown();
        }
    }

    // Create settings dropdown menu in the top-right corner
    createSettingsDropdown() {
        const topRightDiv = document.querySelector('.top-right-controls');
        if (!topRightDiv) {
            console.warn('Top-right controls container not found');
            return;
        }

        // Create settings dropdown container
        const settingsContainer = document.createElement('div');
        settingsContainer.className = 'settings-dropdown';
        
        // Create settings button
        const settingsButton = document.createElement('button');
        settingsButton.className = 'btn settings-btn';
        settingsButton.innerHTML = '⚙️ Settings';
        settingsButton.title = 'Game settings and feature toggles';
        
        // Create dropdown menu
        const dropdownMenu = document.createElement('div');
        dropdownMenu.className = 'dropdown-menu';
        dropdownMenu.id = 'settings-menu';
        
        // Create menu items
        const menuHeader = document.createElement('div');
        menuHeader.className = 'dropdown-header';
        menuHeader.textContent = 'Game Features';
        
        const hintToggleItem = document.createElement('div');
        hintToggleItem.className = 'dropdown-item';
        hintToggleItem.innerHTML = `
            <span class="feature-label">💡 Hint System</span>
            <span class="feature-toggle" id="hint-feature-toggle">ON</span>
        `;
        hintToggleItem.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFeature('hints');
        });
        
        const autoRevealToggleItem = document.createElement('div');
        autoRevealToggleItem.className = 'dropdown-item';
        autoRevealToggleItem.innerHTML = `
            <span class="feature-label">🔄 Auto-Reveal</span>
            <span class="feature-toggle" id="auto-reveal-feature-toggle">ON</span>
        `;
        autoRevealToggleItem.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFeature('autoReveal');
        });
        
        const undoToggleItem = document.createElement('div');
        undoToggleItem.className = 'dropdown-item';
        undoToggleItem.innerHTML = `
            <span class="feature-label">⏪ Undo System</span>
            <span class="feature-toggle" id="undo-feature-toggle">ON</span>
        `;
        undoToggleItem.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFeature('undo');
        });
        
        // Add divider and other settings
        const divider = document.createElement('div');
        divider.className = 'dropdown-divider';
        
        // Theme switcher section
        const themeHeader = document.createElement('div');
        themeHeader.className = 'dropdown-header';
        themeHeader.textContent = 'Appearance';
        
        const themeToggleItem = document.createElement('div');
        themeToggleItem.className = 'dropdown-item';
        themeToggleItem.innerHTML = `
            <span class="feature-label">🎨 Theme</span>
            <span class="feature-toggle" id="theme-display">Ocean Blue</span>
        `;
        themeToggleItem.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.gameToggleTheme) {
                window.gameToggleTheme();
                this.updateThemeDisplay();
            }
        });
        
        const soundToggleItem = document.createElement('div');
        soundToggleItem.className = 'dropdown-item';
        soundToggleItem.innerHTML = `
            <span class="feature-label">🔊 Sound Effects</span>
            <span class="feature-toggle" id="sound-feature-toggle">ON</span>
        `;
        soundToggleItem.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.gameToggleSound) {
                window.gameToggleSound();
                this.updateSoundToggleDisplay();
            }
        });
        
        // Assemble dropdown menu
        dropdownMenu.appendChild(menuHeader);
        dropdownMenu.appendChild(hintToggleItem);
        dropdownMenu.appendChild(autoRevealToggleItem);
        dropdownMenu.appendChild(undoToggleItem);
        dropdownMenu.appendChild(divider);
        dropdownMenu.appendChild(themeHeader);
        dropdownMenu.appendChild(themeToggleItem);
        dropdownMenu.appendChild(soundToggleItem);
        
        // Assemble settings container
        settingsContainer.appendChild(settingsButton);
        settingsContainer.appendChild(dropdownMenu);
        
        // Add to top-right corner instead of game controls
        topRightDiv.appendChild(settingsContainer);
        
        // Add dropdown functionality
        settingsButton.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!settingsContainer.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });

        this.updateUI();
    }

    // Update UI to reflect current feature states
    updateUI() {
        const hintToggle = document.getElementById('hint-feature-toggle');
        const autoRevealToggle = document.getElementById('auto-reveal-feature-toggle');
        const undoToggle = document.getElementById('undo-feature-toggle');
        const hintButton = document.getElementById('hint-btn');
        const undoButton = document.getElementById('undo-btn');
        const hintCounterDisplay = document.getElementById('hint-counter-display');
        const undoCounterDisplay = document.getElementById('undo-counter-display');

        if (hintToggle) {
            hintToggle.textContent = this.features.hints ? 'ON' : 'OFF';
            hintToggle.classList.toggle('feature-disabled', !this.features.hints);
        }

        if (autoRevealToggle) {
            autoRevealToggle.textContent = this.features.autoReveal ? 'ON' : 'OFF';
            autoRevealToggle.classList.toggle('feature-disabled', !this.features.autoReveal);
        }

        if (undoToggle) {
            undoToggle.textContent = this.features.undo ? 'ON' : 'OFF';
            undoToggle.classList.toggle('feature-disabled', !this.features.undo);
        }

        // Show/hide hint button and counter based on hint feature state
        if (hintButton) {
            hintButton.style.display = this.features.hints ? 'inline-block' : 'none';
        }
        
        if (hintCounterDisplay) {
            hintCounterDisplay.style.display = this.features.hints ? 'inline-block' : 'none';
        }
        
        // Show/hide undo button and counter based on undo feature state
        if (undoButton) {
            undoButton.style.display = this.features.undo ? 'inline-block' : 'none';
        }
        
        if (undoCounterDisplay) {
            undoCounterDisplay.style.display = this.features.undo ? 'inline-block' : 'none';
        }
        
        // Update sound toggle display
        this.updateSoundToggleDisplay();
        
        // Update theme display
        this.updateThemeDisplay();
    }
    
    // Update theme display in the dropdown
    updateThemeDisplay() {
        const themeDisplay = document.getElementById('theme-display');
        if (themeDisplay && window.themeManager) {
            const currentTheme = window.themeManager.getCurrentTheme();
            themeDisplay.textContent = currentTheme ? currentTheme.name : 'Ocean Blue';
        }
    }
    
    // Update sound toggle display in dropdown
    updateSoundToggleDisplay() {
        const soundToggle = document.getElementById('sound-feature-toggle');
        if (soundToggle && window.soundManager) {
            soundToggle.textContent = window.soundManager.isEnabled() ? 'ON' : 'OFF';
            soundToggle.classList.toggle('feature-disabled', !window.soundManager.isEnabled());
        }
    }

    // Get current feature states (for other systems to check)
    getFeatureStates() {
        return { ...this.features };
    }
    
    // Sync feature settings with game systems
    syncFeatureSettings() {
        // Sync hint system
        if (window.hintSystem) {
            window.hintSystem.enabled = this.features.hints;
        }
        
        // Sync undo system  
        if (window.undoSystem) {
            window.undoSystem.enabled = this.features.undo;
        }
        
        // Update UI to reflect current feature states
        this.updateUI();
        
        console.log('Feature settings synced with game systems');
    }

    // Update a specific toggle display (called externally)
    updateToggleDisplay(featureName, enabled) {
        const toggleElement = document.getElementById(`${featureName}-feature-toggle`);
        if (toggleElement) {
            toggleElement.textContent = enabled ? 'ON' : 'OFF';
            toggleElement.classList.toggle('feature-disabled', !enabled);
        }
    }
}

// Create global instance
let featureToggleManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        featureToggleManager = new FeatureToggleManager();
        window.featureToggleManager = featureToggleManager;
    });
} else {
    featureToggleManager = new FeatureToggleManager();
    window.featureToggleManager = featureToggleManager;
}

// Make class available globally
window.FeatureToggleManager = FeatureToggleManager;
console.log('FeatureToggleManager loaded');
