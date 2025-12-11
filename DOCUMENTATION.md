# 📚 Minefield Game - Technical Documentation

## 🏗️ Architecture Overview

The Minefield game follows a modular, object-oriented architecture with clear separation of concerns:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   User Interface │    │   Game Logic    │    │   Data Models   │
│   (renderer.js)  │◄──►│   (index.js)    │◄──►│   (cell.js,     │
│                 │    │                 │    │   minefield.js) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📦 Class Definitions

### Cell Class (`src/game/cell.js`)

Represents a single cell in the minefield grid.

```javascript
class Cell {
    constructor() {
        this.isMine: boolean           // True if cell contains a mine
        this.isRevealed: boolean       // True if cell has been revealed
        this.isFlagged: boolean        // True if cell is flagged by player
        this.isQuestionMarked: boolean // True if cell is question marked
        this.adjacentMines: number     // Count of adjacent mines (0-8)
    }
}
```

**Methods:**
- `reveal()`: Marks the cell as revealed (respects flag/question mark state)
- `toggleFlag()`: Cycles through states: Hidden → Flag → Question Mark → Hidden
- `getState()`: Returns current state: 'hidden', 'flagged', 'question', or 'revealed'
- `canReveal()`: Returns true if cell can be revealed (not flagged or question marked)

### Minefield Class (`src/game/minefield.js`)

Manages the game board and game logic.

```javascript
class Minefield {
    constructor(width, height, mineCount) {
        this.width: number          // Grid width
        this.height: number         // Grid height
        this.mineCount: number      // Total number of mines
        this.cells: Cell[][]        // 2D array of Cell objects
        this.gameOver: boolean      // True when game ends (mine hit)
        this.gameWon: boolean       // True when player wins
    }
}
```

**Key Methods:**

#### `initialize()`
Sets up the game board:
1. Creates grid of Cell objects
2. Randomly places mines
3. Calculates adjacent mine counts for each cell

#### `revealCell(row, col)`
Reveals a cell and handles game logic:
- Checks if game is over or cell is already revealed/flagged
- If mine: sets `gameOver = true`
- If empty (no adjacent mines): recursively reveals surrounding cells
- Checks win condition after each reveal

#### `countAdjacentMines(row, col)`
Counts mines in the 8 surrounding cells:
```
┌───┬───┬───┐
│ X │ X │ X │
├───┼───┼───┤
│ X │ C │ X │  C = current cell, X = checked cells
├───┼───┼───┤
│ X │ X │ X │
└───┴───┴───┘
```

#### `checkWinCondition()`
Determines if player has won by checking if all non-mine cells are revealed.

#### `autoRevealSurrounding(row, col)` 🆕
Auto-reveals surrounding cells when clicking on a revealed number:
- Only works on revealed cells with adjacent mines > 0
- Counts surrounding flags and compares to the number
- If flag count matches: reveals all unflagged, non-question-marked cells
- Returns `true` if any cells were revealed, `false` otherwise
- Respects question marks (won't reveal question-marked cells)
- Immediately stops if a mine is hit

```javascript
// Example: Click on revealed "3" with 3 flags around it
if (surroundingFlags === cell.adjacentMines) {
    revealAllUnflaggedSurrounding();
}
```

## 🎨 Rendering System (`src/ui/renderer.js`)

### `render(minefield)`
Main rendering function that:
1. Clears the game board
2. Sets CSS grid layout based on board dimensions
3. Creates DOM elements for each cell
4. Applies appropriate CSS classes and content
5. Attaches event listeners for user interaction

### Cell States & Styling

| State | CSS Class | Content | Description |
|-------|-----------|---------|-------------|
| Hidden | `cell` | (empty) | Default unrevealed state |
| Revealed Safe | `cell revealed` | Number or empty | Shows adjacent mine count |
| Revealed Mine | `cell revealed mine` | 💣 | Mine explosion |
| Flagged | `cell flagged` | 🚩 | Player-marked suspected mine |
| Question Mark | `cell question` | ❓ | Player-marked uncertain cell |

### Event Handling

**Left Click (`click` event):**
```javascript
cellElement.addEventListener('click', (e) => {
    if (!cell.isFlagged && !cell.isQuestionMarked && !cell.isRevealed && !minefield.gameOver) {
        minefield.revealCell(rowIndex, colIndex);
        updateGameDisplay();
    }
});
```

**Right Click (`contextmenu` event):**
```javascript
cellElement.addEventListener('contextmenu', (e) => {
    e.preventDefault(); // Prevent browser context menu
    if (!cell.isRevealed && !minefield.gameOver) {
        cell.toggleFlag(); // Cycles: Hidden → Flag → Question Mark → Hidden
        updateGameDisplay();
    }
});
```

## 🎮 Game Flow (`src/index.js`)

### Initialization Sequence

1. **DOM Ready**: Wait for `DOMContentLoaded` event
2. **Class Validation**: Verify all required classes are loaded
3. **Event Binding**: Attach button event listeners
4. **Game Creation**: Initialize first game instance

### Game Loop

The game operates on an event-driven model:

```
┌─────────────────┐
│  User Action    │
│ (click/flag)    │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  Update Model   │
│ (reveal/flag)   │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  Check Game     │
│  State          │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  Render UI      │
│  Updates        │
└─────────────────┘
```

### Timer System

```javascript
function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    // Format and display: MM:SS
}
```

## 🎯 Algorithm Details

### Mine Placement Algorithm

Uses uniform random distribution to place mines:

```javascript
while (minesPlaced < this.mineCount) {
    const row = Math.floor(Math.random() * this.height);
    const col = Math.floor(Math.random() * this.width);
    
    if (!this.cells[row][col].isMine) {
        this.cells[row][col].isMine = true;
        minesPlaced++;
    }
}
```

**Time Complexity**: O(m) where m = number of mines
**Space Complexity**: O(1) additional space

### Flood Fill Algorithm

For revealing empty areas when player clicks an empty cell:

```javascript
function revealSurroundingCells(row, col) {
    // Check all 8 adjacent cells
    for (let r = row-1; r <= row+1; r++) {
        for (let c = col-1; c <= col+1; c++) {
            if (isValidCell(r, c) && !isRevealed(r, c)) {
                revealCell(r, c); // Recursive call
            }
        }
    }
}
```

**Time Complexity**: O(n) where n = number of cells revealed
**Space Complexity**: O(n) for recursion stack

## 🎨 CSS Architecture

### Design System

The game uses a modern design system with:

- **Color Palette**: Blue gradients for unrevealed cells, gray for revealed
- **Typography**: Segoe UI font family for readability
- **Spacing**: Consistent 2px gaps between cells
- **Animations**: Smooth hover effects and transitions

### CSS Grid Layout

The game board uses CSS Grid for flexible layout:

```css
#game-board {
    display: grid;
    grid-template-columns: repeat(var(--width), 1fr);
    grid-template-rows: repeat(var(--height), 1fr);
    gap: 2px;
}
```

### Responsive Design

- Container uses `backdrop-filter` for glassmorphism effect
- Cells scale appropriately on different screen sizes
- Button hover effects provide tactile feedback

## 🔧 Configuration

### Difficulty Settings

```javascript
const difficulties = [
    { name: 'Easy', width: 8, height: 8, mines: 10 },
    { name: 'Medium', width: 12, height: 12, mines: 25 },
    { name: 'Hard', width: 16, height: 16, mines: 50 }
];
```

### Customization Options

To modify game parameters:

1. **Grid Size**: Change `width` and `height` in difficulty settings
2. **Mine Density**: Adjust `mines` count
3. **Cell Size**: Modify `.cell` CSS `width` and `height`
4. **Colors**: Update CSS gradient values
5. **Animation Speed**: Adjust `transition` duration values

## 🐛 Error Handling

### Common Error Scenarios

1. **Script Loading Order**: Classes must load before main game logic
2. **DOM Access**: Elements must exist before event binding
3. **Bounds Checking**: Grid access validates row/column indices
4. **Game State**: Prevents actions during game over state

### Debugging Features

- Console logging for major game events
- Error catching in initialization
- Validation of required classes and functions
- Fallback initialization methods

## 🚀 Performance Considerations

### Optimization Strategies

1. **Event Delegation**: Could be implemented for large grids
2. **Virtual Scrolling**: For very large grids (not currently needed)
3. **Batch DOM Updates**: Minimize reflows during rendering
4. **Memory Management**: Proper cleanup of event listeners

### Browser Compatibility

- **ES6 Classes**: Supported in all modern browsers
- **CSS Grid**: Full support in Chrome 57+, Firefox 52+, Safari 10.1+
- **Backdrop Filter**: Limited support, graceful degradation

## 📈 Future Enhancements

### Potential Features

1. **Leaderboard**: Local storage for best times
2. **Themes**: Multiple visual themes
3. **Sound Effects**: Audio feedback for actions
4. **Hints System**: Highlight safe/mine cells
5. **Replay System**: Save and replay games
6. **Statistics**: Win rate, average time tracking
7. **Custom Sizes**: User-defined grid dimensions

### Technical Improvements

1. **Web Workers**: For complex game state calculations
2. **Service Worker**: Offline gameplay capability
3. **PWA Features**: Install as native app
4. **Touch Gestures**: Better mobile support
5. **Keyboard Navigation**: Accessibility improvements

### FeatureToggleManager Class (`src/ui/featureToggleManager.js`) 🆕

Manages optional game features that can be toggled on/off by the player.

```javascript
class FeatureToggleManager {
    constructor() {
        this.features = {
            hints: true,      // Hint system enabled by default
            autoReveal: true  // Auto-reveal enabled by default
        };
    }
}
```

**Key Methods:**

#### `toggleFeature(featureName)`
Toggles a specific feature on/off and saves the state to localStorage.

#### `isEnabled(featureName)`
Returns `true` if the specified feature is currently enabled.

#### `createSettingsDropdown()`
Creates a comprehensive settings dropdown menu with:
- Feature toggle switches for hints and auto-reveal
- Sound effects toggle integration
- Professional dropdown styling with animations
- Click-outside-to-close functionality

**UI Integration:**
- Creates "⚙️ Settings" button that opens dropdown menu
- Organizes all toggles in a clean, space-efficient interface
- Shows "ON/OFF" status for each feature with color coding
- Integrates sound toggle from existing sound manager
- Prevents UI clutter by consolidating controls

#### `updateUI()`
Updates button text and styling to reflect current feature states. Also shows/hides the hint button based on hint system state.

**Features Managed:**
- **Hints**: Controls whether the hint system is available
- **Auto-Reveal**: Controls whether clicking on numbers auto-reveals surrounding cells

**UI Integration:**
- Creates "💡 ON/OFF" button for hint system toggle
- Creates "🔄 ON/OFF" button for auto-reveal toggle
- Hides hint button when hints are disabled
- Persists settings across browser sessions
