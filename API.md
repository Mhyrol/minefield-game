# 🔧 API Reference - Minefield Game

## 📋 Table of Contents

- [Cell Class](#cell-class)
- [Minefield Class](#minefield-class)
- [Renderer Functions](#renderer-functions)
- [Game Controller](#game-controller)
- [Global Functions](#global-functions)

---

## Cell Class

### Constructor

```javascript
new Cell()
```

Creates a new cell with default properties.

**Parameters:** None

**Returns:** `Cell` instance

### Properties

| Property | Type | Description | Default |
|----------|------|-------------|---------|
| `isMine` | `boolean` | Whether the cell contains a mine | `false` |
| `isRevealed` | `boolean` | Whether the cell has been revealed | `false` |
| `isFlagged` | `boolean` | Whether the cell is flagged by player | `false` |
| `adjacentMines` | `number` | Count of adjacent mines (0-8) | `0` |

### Methods

#### `reveal()`

Marks the cell as revealed.

```javascript
cell.reveal();
```

**Parameters:** None  
**Returns:** `void`  
**Side Effects:** Sets `isRevealed = true`

#### `toggleFlag()`

Toggles the flagged state of the cell.

```javascript
cell.toggleFlag();
```

**Parameters:** None  
**Returns:** `void`  
**Side Effects:** Inverts `isFlagged` boolean value

---

## Minefield Class

### Constructor

```javascript
new Minefield(width, height, mineCount)
```

Creates a new minefield game instance.

**Parameters:**
- `width` (number): Grid width in cells
- `height` (number): Grid height in cells  
- `mineCount` (number): Total number of mines to place

**Returns:** `Minefield` instance

**Example:**
```javascript
const game = new Minefield(8, 8, 10); // 8x8 grid with 10 mines
```

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `width` | `number` | Grid width |
| `height` | `number` | Grid height |
| `mineCount` | `number` | Total mines in the game |
| `cells` | `Cell[][]` | 2D array of Cell objects |
| `gameOver` | `boolean` | True when player hits a mine |
| `gameWon` | `boolean` | True when player wins |

### Methods

#### `initialize()`

Sets up the game board with mines and calculates adjacent mine counts.

```javascript
minefield.initialize();
```

**Parameters:** None  
**Returns:** `void`  
**Side Effects:** 
- Creates `cells` 2D array
- Places mines randomly
- Calculates `adjacentMines` for each cell

**Algorithm:**
1. Create grid of Cell objects
2. Randomly place mines using uniform distribution
3. Calculate adjacent mine counts for all non-mine cells

#### `revealCell(row, col)`

Reveals a cell and handles game logic.

```javascript
minefield.revealCell(2, 3);
```

**Parameters:**
- `row` (number): Row index (0-based)
- `col` (number): Column index (0-based)

**Returns:** `void`

**Behavior:**
- Returns early if game is over or cell is already revealed/flagged
- If mine: sets `gameOver = true`
- If empty cell: recursively reveals surrounding cells
- Calls `checkWinCondition()` after reveal

**Example:**
```javascript
// Reveal cell at row 1, column 2
minefield.revealCell(1, 2);

if (minefield.gameOver) {
    console.log("Game Over!");
}
```

#### `countAdjacentMines(row, col)`

Counts mines in the 8 cells surrounding the given position.

```javascript
const count = minefield.countAdjacentMines(row, col);
```

**Parameters:**
- `row` (number): Row index
- `col` (number): Column index

**Returns:** `number` - Count of adjacent mines (0-8)

**Algorithm:** Checks all 8 neighboring cells within grid bounds

#### `revealSurroundingCells(row, col)`

Recursively reveals all cells surrounding an empty cell.

```javascript
minefield.revealSurroundingCells(row, col);
```

**Parameters:**
- `row` (number): Center row index
- `col` (number): Center column index

**Returns:** `void`

**Use Case:** Called automatically when revealing a cell with 0 adjacent mines

#### `getFlaggedCount()`

Counts the number of flagged cells on the board.

```javascript
const flaggedCount = minefield.getFlaggedCount();
```

**Parameters:** None  
**Returns:** `number` - Total flagged cells

**Use Case:** Calculate remaining mines for display

#### `revealAllMines()`

Reveals all mine locations (used when game ends).

```javascript
minefield.revealAllMines();
```

**Parameters:** None  
**Returns:** `void`  
**Side Effects:** Sets `isRevealed = true` for all mine cells

#### `checkWinCondition()`

Checks if the player has won the game.

```javascript
minefield.checkWinCondition();
```

**Parameters:** None  
**Returns:** `void`  
**Side Effects:** May set `gameWon = true`

**Win Condition:** All non-mine cells are revealed

---

## Renderer Functions

### `render(minefield)`

Main rendering function that updates the visual game board.

```javascript
render(minefield);
```

**Parameters:**
- `minefield` (Minefield): Game instance to render

**Returns:** `void`

**Side Effects:**
- Clears existing board HTML
- Creates DOM elements for each cell
- Applies CSS classes based on cell state
- Attaches click event listeners

### `updateGameDisplay(minefield)`

Convenience function that updates all game UI elements.

```javascript
updateGameDisplay(minefield);
```

**Parameters:**
- `minefield` (Minefield): Game instance

**Returns:** `void`

**Actions:**
- Calls `render()`
- Updates mine counter
- Updates game status message

### `updateMineCounter(minefield)`

Updates the mine counter display.

```javascript
updateMineCounter(minefield);
```

**Parameters:**
- `minefield` (Minefield): Game instance

**Returns:** `void`

**Calculation:** `remaining = totalMines - flaggedCells`

### `updateGameStatus(minefield)`

Updates the game status message and styling.

```javascript
updateGameStatus(minefield);
```

**Parameters:**
- `minefield` (Minefield): Game instance

**Returns:** `void`

**Status Messages:**
- Default: "Left click to reveal • Right click to flag 🚩"
- Win: "🎉 Congratulations! You won! 🎉"
- Lose: "💥 Game Over! Click New Game to try again."

---

## Game Controller

### `initializeGame()`

Creates and initializes a new game instance.

```javascript
initializeGame();
```

**Parameters:** None  
**Returns:** `void`

**Actions:**
- Creates new Minefield with current difficulty
- Updates UI elements
- Starts timer
- Renders initial board

### `newGame()`

Starts a new game with the same difficulty.

```javascript
newGame();
```

**Parameters:** None  
**Returns:** `void`

### `toggleDifficulty()`

Cycles through difficulty levels and starts new game.

```javascript
toggleDifficulty();
```

**Parameters:** None  
**Returns:** `void`

**Difficulty Cycle:** Easy → Medium → Hard → Easy

### Difficulty Settings

```javascript
const difficulties = [
    { name: 'Easy', width: 8, height: 8, mines: 10 },
    { name: 'Medium', width: 12, height: 12, mines: 25 },
    { name: 'Hard', width: 16, height: 16, mines: 50 }
];
```

---

## Global Functions

### Timer Functions

#### `updateTimer()`

Updates the game timer display.

```javascript
updateTimer();
```

**Parameters:** None  
**Returns:** `void`  
**Format:** MM:SS (minutes:seconds)

### Event Handlers

#### Cell Click Handler

```javascript
cellElement.addEventListener('click', (e) => {
    // Reveal cell logic
});
```

**Trigger:** Left mouse click on cell  
**Action:** Reveals the clicked cell if valid

#### Cell Context Menu Handler

```javascript
cellElement.addEventListener('contextmenu', (e) => {
    e.preventDefault(); // Prevent browser menu
    // Toggle flag logic
});
```

**Trigger:** Right mouse click on cell  
**Action:** Toggles flag on unrevealed cells

---

## 🎯 Usage Examples

### Basic Game Setup

```javascript
// Create a new game
const minefield = new Minefield(8, 8, 10);
minefield.initialize();

// Render the game
render(minefield);

// Make a move
minefield.revealCell(0, 0);
updateGameDisplay(minefield);
```

### Custom Difficulty

```javascript
// Create custom difficulty
const customGame = new Minefield(15, 15, 30);
customGame.initialize();
render(customGame);
```

### Game State Checking

```javascript
// Check game state after each move
minefield.revealCell(row, col);

if (minefield.gameWon) {
    alert("Congratulations! You won!");
} else if (minefield.gameOver) {
    alert("Game Over!");
    minefield.revealAllMines();
    render(minefield);
}
```

### Mine Counter

```javascript
// Update mine counter
const remainingMines = minefield.mineCount - minefield.getFlaggedCount();
document.getElementById('mine-count').textContent = remainingMines;
```

---

## 🚨 Error Handling

### Input Validation

```javascript
function revealCell(row, col) {
    // Bounds checking
    if (row < 0 || row >= this.height || col < 0 || col >= this.width) {
        throw new Error(`Invalid cell position: (${row}, ${col})`);
    }
    
    // Game state checking
    if (this.gameOver || this.gameWon) {
        return; // Ignore moves after game ends
    }
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `TypeError: Cannot read property 'isMine'` | Accessing cell outside grid bounds | Add bounds checking |
| `ReferenceError: Minefield is not defined` | Script loading order issue | Ensure classes load before usage |
| `TypeError: minefield.revealCell is not a function` | Incorrect object type | Verify object is Minefield instance |

---

## 📊 Performance Notes

### Time Complexity

| Operation | Complexity | Notes |
|-----------|------------|-------|
| `initialize()` | O(w×h + m) | w=width, h=height, m=mines |
| `revealCell()` | O(w×h) worst case | Flood fill for empty areas |
| `countAdjacentMines()` | O(1) | Always checks 8 cells max |
| `getFlaggedCount()` | O(w×h) | Iterates entire grid |
| `render()` | O(w×h) | Creates DOM element per cell |

### Memory Usage

- Each Cell: ~32 bytes (4 boolean/number properties)
- 16×16 grid: ~8KB for cell data
- DOM elements: ~200 bytes per cell element
- Total for large grid: ~50KB memory usage
