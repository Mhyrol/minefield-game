# 🛠️ Development Guide - Minefield Game

## 🚀 Quick Start for Developers

### Setting Up Development Environment

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd minefield-game
   ```

2. **Start development server**
   ```bash
   # Option 1: Python
   python -m http.server 3000
   
   # Option 2: Node.js
   npx serve . -p 3000
   
   # Option 3: Live Server (VS Code extension)
   # Right-click index.html → "Open with Live Server"
   ```

3. **Open in browser**
   ```
   http://localhost:3000
   ```

### Development Tools

**Recommended IDE:** Visual Studio Code  
**Useful Extensions:**
- Live Server (for auto-reload)
- JavaScript (ES6) code snippets
- Prettier (code formatting)
- ESLint (code linting)

**Browser Dev Tools:**
- Chrome DevTools (recommended)
- Firefox Developer Tools
- Console for debugging
- Network tab for loading issues

---

## 📂 Project Structure Deep Dive

```
minefield-game/
├── 📄 index.html              # Main game interface
├── 📄 game-working.html        # Standalone version (all-in-one)
├── 📄 test.html               # Basic JavaScript test page
├── 📄 package.json            # Project metadata
├── 📄 README.md               # User documentation
├── 📄 DOCUMENTATION.md        # Technical documentation
├── 📄 API.md                  # API reference
├── 📄 DEVELOPMENT.md          # This file
└── 📁 src/
    ├── 📄 index.js            # Main game controller
    ├── 📁 game/
    │   ├── 📄 cell.js         # Cell data model
    │   └── 📄 minefield.js    # Game logic
    ├── 📁 ui/
    │   └── 📄 renderer.js     # UI rendering functions
    └── 📁 utils/
        └── 📄 helpers.js      # Utility functions (placeholder)
```

---

## 🔧 Development Workflow

### Adding New Features

1. **Plan the feature**
   - Define requirements
   - Consider impact on existing code
   - Design API changes if needed

2. **Create feature branch**
   ```bash
   git checkout -b feature/new-feature-name
   ```

3. **Implement changes**
   - Follow coding standards (see below)
   - Add console logging for debugging
   - Test in multiple browsers

4. **Test thoroughly**
   - Manual testing in browser
   - Check different difficulty levels
   - Verify edge cases

5. **Document changes**
   - Update relevant documentation
   - Add code comments
   - Update API docs if needed

### Debugging Techniques

#### Console Logging
```javascript
// Add debug logs to track execution
console.log('Cell clicked:', row, col);
console.log('Game state:', { gameOver: minefield.gameOver, gameWon: minefield.gameWon });
```

#### Browser DevTools
```javascript
// Set breakpoints in Sources tab
debugger; // Force breakpoint

// Inspect objects in console
console.table(minefield.cells); // View 2D array as table
```

#### Error Handling
```javascript
try {
    minefield.revealCell(row, col);
} catch (error) {
    console.error('Error revealing cell:', error);
    console.trace(); // Stack trace
}
```

---

## 📝 Coding Standards

### JavaScript Style Guide

#### Naming Conventions
```javascript
// Classes: PascalCase
class Minefield { }

// Functions: camelCase
function updateGameDisplay() { }

// Variables: camelCase
const gameTimer = null;

// Constants: UPPER_SNAKE_CASE
const DEFAULT_MINE_COUNT = 10;

// Boolean variables: descriptive
const isGameOver = false;
const hasWon = true;
```

#### Function Structure
```javascript
/**
 * Reveals a cell and handles game logic
 * @param {number} row - Row index (0-based)
 * @param {number} col - Column index (0-based)
 * @returns {void}
 */
function revealCell(row, col) {
    // Input validation
    if (!isValidPosition(row, col)) {
        throw new Error(`Invalid position: (${row}, ${col})`);
    }
    
    // Early returns for invalid states
    if (this.gameOver || this.gameWon) {
        return;
    }
    
    // Main logic
    const cell = this.cells[row][col];
    cell.reveal();
    
    // Side effects
    this.checkWinCondition();
}
```

#### Error Handling
```javascript
// Prefer specific error types
if (row < 0 || row >= this.height) {
    throw new RangeError(`Row ${row} out of bounds [0, ${this.height})`);
}

// Use try-catch for external operations
try {
    const element = document.getElementById('game-board');
    element.innerHTML = '';
} catch (error) {
    console.error('Failed to update UI:', error);
}
```

### CSS Guidelines

#### Class Naming (BEM-like)
```css
/* Block */
.game-board { }

/* Element */
.game-board__cell { }

/* Modifier */
.game-board__cell--revealed { }
.game-board__cell--mine { }
```

#### Property Organization
```css
.cell {
    /* Positioning */
    position: relative;
    display: flex;
    
    /* Box model */
    width: 35px;
    height: 35px;
    padding: 0;
    margin: 0;
    border: 2px solid #34495e;
    
    /* Typography */
    font-size: 14px;
    font-weight: bold;
    
    /* Visual */
    background: linear-gradient(145deg, #3498db, #2980b9);
    border-radius: 5px;
    
    /* Animation */
    transition: all 0.2s ease;
}
```

---

## 🧪 Testing Strategy

### Manual Testing Checklist

#### Basic Functionality
- [ ] Game initializes correctly
- [ ] Cells respond to left/right clicks
- [ ] Mine counter updates when flagging
- [ ] Timer starts and updates
- [ ] New Game button works
- [ ] Difficulty toggle works

#### Game Logic
- [ ] Clicking mine ends game
- [ ] Revealing all safe cells wins game
- [ ] Empty cells auto-reveal neighbors
- [ ] Numbers show correct adjacent mine count
- [ ] Cannot click revealed/flagged cells
- [ ] Cannot flag revealed cells

#### Edge Cases
- [ ] First click is never a mine
- [ ] Corner and edge cells work correctly
- [ ] Very small grids (1x1, 2x2)
- [ ] Maximum mine density
- [ ] All cells are mines except one

#### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Automated Testing (Future)

Consider adding these testing frameworks:

```javascript
// Jest for unit testing
describe('Minefield', () => {
    test('should initialize with correct dimensions', () => {
        const game = new Minefield(8, 8, 10);
        game.initialize();
        expect(game.width).toBe(8);
        expect(game.height).toBe(8);
        expect(game.mineCount).toBe(10);
    });
});

// Cypress for E2E testing
describe('Game Flow', () => {
    it('should complete a full game', () => {
        cy.visit('/');
        cy.get('.cell').first().click();
        cy.get('#mine-count').should('contain', '10');
    });
});
```

---

## 🎨 UI/UX Development

### Adding New Themes

1. **Define color palette**
   ```css
   :root {
       --primary-color: #667eea;
       --secondary-color: #764ba2;
       --cell-color: #3498db;
       --revealed-color: #ecf0f1;
   }
   ```

2. **Create theme class**
   ```css
   .theme-dark {
       --primary-color: #2c3e50;
       --secondary-color: #34495e;
       --cell-color: #7f8c8d;
       --revealed-color: #95a5a6;
   }
   ```

3. **Add theme selector**
   ```javascript
   function toggleTheme() {
       document.body.classList.toggle('theme-dark');
   }
   ```

### Responsive Design

```css
/* Mobile styles */
@media (max-width: 768px) {
    .cell {
        width: 30px;
        height: 30px;
        font-size: 12px;
    }
    
    .container {
        padding: 15px;
    }
}

/* Tablet styles */
@media (min-width: 769px) and (max-width: 1024px) {
    .cell {
        width: 32px;
        height: 32px;
    }
}
```

### Animation System

```css
/* Hover animations */
.cell:hover {
    transform: scale(1.05);
    transition: transform 0.2s ease;
}

/* Reveal animation */
.cell.revealed {
    animation: revealCell 0.3s ease-out;
}

@keyframes revealCell {
    0% { transform: scale(0.8); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
}
```

---

## ⚡ Performance Optimization

### Rendering Optimizations

```javascript
// Batch DOM updates
function batchRender(minefield) {
    const fragment = document.createDocumentFragment();
    
    minefield.cells.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
            const cellElement = createCellElement(cell, rowIndex, colIndex);
            fragment.appendChild(cellElement);
        });
    });
    
    boardElement.innerHTML = '';
    boardElement.appendChild(fragment);
}
```

### Memory Management

```javascript
// Clean up event listeners
function cleanupGame() {
    if (gameTimer) {
        clearInterval(gameTimer);
        gameTimer = null;
    }
    
    // Remove event listeners
    document.removeEventListener('contextmenu', preventContextMenu);
}
```

### Large Grid Optimization

```javascript
// Virtual scrolling for very large grids
function renderVisibleCells(startRow, endRow, startCol, endCol) {
    // Only render cells in viewport
    for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
            renderCell(row, col);
        }
    }
}
```

---

## 🌟 Feature Ideas & Roadmap

### Short Term (Easy to implement)
- [ ] Sound effects for clicks and explosions
- [ ] Keyboard navigation (arrow keys + spacebar)
- [ ] Save best times to localStorage
- [ ] Custom difficulty settings
- [ ] Hint system (highlight safe cells)

### Medium Term (Moderate complexity)
- [ ] Multiplayer mode (shared board)
- [ ] Statistics tracking (games played, win rate)
- [ ] Replay system (save game states)
- [ ] Multiple themes and skins
- [ ] Mobile app wrapper (Cordova/Electron)

### Long Term (Complex features)
- [ ] AI solver demonstration
- [ ] Tournament mode with leaderboards
- [ ] Level editor for custom puzzles
- [ ] 3D minefield variant
- [ ] Accessibility improvements (screen readers)

### Implementation Priority

1. **High Impact, Low Effort**: Sound effects, localStorage
2. **High Impact, High Effort**: Multiplayer, mobile app
3. **Low Impact, Low Effort**: Additional themes
4. **Low Impact, High Effort**: 3D variant

---

## 🔍 Debugging Common Issues

### Script Loading Problems

```javascript
// Check if classes are loaded
console.log('Available classes:', {
    Cell: typeof window.Cell,
    Minefield: typeof window.Minefield,
    render: typeof window.render
});

// Fallback initialization
if (typeof window.Minefield === 'undefined') {
    console.error('Minefield class not loaded');
    // Load classes manually or show error message
}
```

### Event Handler Issues

```javascript
// Debug event binding
const button = document.getElementById('new-game-btn');
console.log('Button found:', !!button);
console.log('Event listeners:', button._listeners || 'None');

// Test click programmatically
button.click(); // Should trigger event
```

### Game Logic Bugs

```javascript
// Add validation to critical functions
function revealCell(row, col) {
    console.assert(row >= 0 && row < this.height, 'Invalid row');
    console.assert(col >= 0 && col < this.width, 'Invalid col');
    console.assert(!this.gameOver, 'Game is over');
    
    // Rest of function...
}
```

### Performance Issues

```javascript
// Profile rendering performance
console.time('render');
render(minefield);
console.timeEnd('render');

// Memory usage
console.log('Memory usage:', performance.memory);
```

---

## 📦 Build & Deployment

### Development Build

```bash
# No build step needed - vanilla JS/HTML/CSS
# Just serve files directly

python -m http.server 3000
```

### Production Optimization

```javascript
// Minify JavaScript (manual or with tools)
// Remove console.log statements
// Optimize images and assets
// Add service worker for caching
```

### Deployment Options

1. **Static Hosting**
   - GitHub Pages
   - Netlify
   - Vercel
   - AWS S3

2. **CDN Integration**
   - Cloudflare
   - AWS CloudFront

3. **Mobile App**
   - Cordova wrapper
   - Electron for desktop

---

This development guide should help you understand the codebase and contribute effectively to the Minefield game project! 🚀
