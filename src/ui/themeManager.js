// Theme Manager for Minefield Game
class ThemeManager {
    constructor() {
        this.currentTheme = 'default';
        this.themes = {
            default: {
                name: 'Ocean Blue',
                icon: '🌊',
                bodyBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                containerBg: 'rgba(255, 255, 255, 0.1)',
                containerBorder: 'rgba(255, 255, 255, 0.2)',
                cellBg: 'linear-gradient(145deg, #3498db, #2980b9)',
                cellBorder: '#34495e',
                cellRevealed: 'linear-gradient(145deg, #ecf0f1, #bdc3c7)',
                cellMine: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                cellFlagged: 'linear-gradient(145deg, #f39c12, #e67e22)',
                textColor: 'white',
                statusWon: '#2ecc71',
                statusLost: '#e74c3c'
            },
            
            dark: {
                name: 'Dark Mode',
                icon: '🌙',
                bodyBg: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
                containerBg: 'rgba(0, 0, 0, 0.3)',
                containerBorder: 'rgba(255, 255, 255, 0.1)',
                cellBg: 'linear-gradient(145deg, #34495e, #2c3e50)',
                cellBorder: '#1a252f',
                cellRevealed: 'linear-gradient(145deg, #95a5a6, #7f8c8d)',
                cellMine: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                cellFlagged: 'linear-gradient(145deg, #f39c12, #e67e22)',
                textColor: '#ecf0f1',
                statusWon: '#27ae60',
                statusLost: '#e74c3c'
            },
            
            forest: {
                name: 'Forest Green',
                icon: '🌲',
                bodyBg: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
                containerBg: 'rgba(255, 255, 255, 0.15)',
                containerBorder: 'rgba(255, 255, 255, 0.25)',
                cellBg: 'linear-gradient(145deg, #27ae60, #219a52)',
                cellBorder: '#1e8449',
                cellRevealed: 'linear-gradient(145deg, #d5f4e6, #a3e4d7)',
                cellMine: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                cellFlagged: 'linear-gradient(145deg, #f1c40f, #f39c12)',
                textColor: 'white',
                statusWon: '#f1c40f',
                statusLost: '#e74c3c'
            },
            
            sunset: {
                name: 'Sunset Orange',
                icon: '🌅',
                bodyBg: 'linear-gradient(135deg, #ff6b6b 0%, #ffa726 100%)',
                containerBg: 'rgba(255, 255, 255, 0.15)',
                containerBorder: 'rgba(255, 255, 255, 0.25)',
                cellBg: 'linear-gradient(145deg, #ff7043, #ff5722)',
                cellBorder: '#d84315',
                cellRevealed: 'linear-gradient(145deg, #fff3e0, #ffe0b2)',
                cellMine: 'linear-gradient(145deg, #b71c1c, #d32f2f)',
                cellFlagged: 'linear-gradient(145deg, #ffc107, #ff9800)',
                textColor: 'white',
                statusWon: '#4caf50',
                statusLost: '#b71c1c'
            },
            
            purple: {
                name: 'Royal Purple',
                icon: '💜',
                bodyBg: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
                containerBg: 'rgba(255, 255, 255, 0.12)',
                containerBorder: 'rgba(255, 255, 255, 0.2)',
                cellBg: 'linear-gradient(145deg, #8e44ad, #7d3c98)',
                cellBorder: '#6c3483',
                cellRevealed: 'linear-gradient(145deg, #f8f9fa, #e9ecef)',
                cellMine: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                cellFlagged: 'linear-gradient(145deg, #f39c12, #e67e22)',
                textColor: 'white',
                statusWon: '#2ecc71',
                statusLost: '#e74c3c'
            },
            
            cyberpunk: {
                name: 'Cyberpunk',
                icon: '🤖',
                bodyBg: 'linear-gradient(135deg, #0f3460 0%, #16537e 100%)',
                containerBg: 'rgba(0, 255, 255, 0.1)',
                containerBorder: 'rgba(0, 255, 255, 0.3)',
                cellBg: 'linear-gradient(145deg, #00bcd4, #0097a7)',
                cellBorder: '#006064',
                cellRevealed: 'linear-gradient(145deg, #e0f2f1, #b2dfdb)',
                cellMine: 'linear-gradient(145deg, #ff1744, #d50000)',
                cellFlagged: 'linear-gradient(145deg, #ffeb3b, #ffc107)',
                textColor: '#00ffff',
                statusWon: '#00ff41',
                statusLost: '#ff1744'
            }
        };
        
        this.loadSavedTheme();
    }

    getCurrentTheme() {
        return this.themes[this.currentTheme];
    }

    getThemeList() {
        return Object.keys(this.themes).map(key => ({
            key,
            name: this.themes[key].name,
            icon: this.themes[key].icon
        }));
    }

    setTheme(themeKey) {
        if (this.themes[themeKey]) {
            this.currentTheme = themeKey;
            this.applyTheme();
            this.saveTheme();
        }
    }

    nextTheme() {
        const themeKeys = Object.keys(this.themes);
        const currentIndex = themeKeys.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themeKeys.length;
        this.setTheme(themeKeys[nextIndex]);
    }

    applyTheme() {
        const theme = this.getCurrentTheme();
        const root = document.documentElement;
        
        // Apply CSS custom properties
        root.style.setProperty('--body-bg', theme.bodyBg);
        root.style.setProperty('--container-bg', theme.containerBg);
        root.style.setProperty('--container-border', theme.containerBorder);
        root.style.setProperty('--cell-bg', theme.cellBg);
        root.style.setProperty('--cell-border', theme.cellBorder);
        root.style.setProperty('--cell-revealed', theme.cellRevealed);
        root.style.setProperty('--cell-mine', theme.cellMine);
        root.style.setProperty('--cell-flagged', theme.cellFlagged);
        root.style.setProperty('--text-color', theme.textColor);
        root.style.setProperty('--status-won', theme.statusWon);
        root.style.setProperty('--status-lost', theme.statusLost);

        // Update body styles directly for immediate effect
        document.body.style.background = theme.bodyBg;
        document.body.style.color = theme.textColor;
        
        // Update theme button display
        this.updateThemeButton();
    }

    updateThemeButton() {
        // Update theme display in settings dropdown
        const themeDisplay = document.getElementById('theme-display');
        console.log('updateThemeButton called, theme display found:', !!themeDisplay);
        
        if (themeDisplay) {
            const theme = this.getCurrentTheme();
            themeDisplay.textContent = theme.name;
            console.log('Updated theme display to:', theme.name);
        }
        
        // Also update the feature toggle manager if available
        if (window.featureToggleManager && window.featureToggleManager.updateThemeDisplay) {
            window.featureToggleManager.updateThemeDisplay();
        }
    }

    saveTheme() {
        try {
            localStorage.setItem('minefield-theme', this.currentTheme);
        } catch (error) {
            console.warn('Could not save theme preference:', error);
        }
    }

    loadSavedTheme() {
        try {
            const saved = localStorage.getItem('minefield-theme');
            if (saved && this.themes[saved]) {
                this.currentTheme = saved;
            }
        } catch (error) {
            console.warn('Could not load theme preference:', error);
        }
    }

    initializeTheme() {
        this.applyTheme();
        
        // Ensure DOM is ready and button exists before updating
        setTimeout(() => {
            this.updateThemeButton();
        }, 100);
        
        console.log(`Theme initialized: ${this.getCurrentTheme().name}`);
    }
}

// Make ThemeManager available globally
window.ThemeManager = ThemeManager;
console.log('ThemeManager loaded');
