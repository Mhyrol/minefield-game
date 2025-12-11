# 💣 Minefield Game

A modern, web-based implementation of the classic Minesweeper game with beautiful graphics and smooth animations.

## 🎮 Game Overview

Minefield is a logic-based puzzle game where players must reveal all safe cells on a grid while avoiding hidden mines. The game features a beautiful glassmorphism design with gradient backgrounds and smooth hover effects.

## ✨ Features

- **Beautiful UI**: Modern glassmorphism design with gradient backgrounds
- **Three Difficulty Levels**: Easy (8×8), Medium (12×12), Hard (16×16)
- **Interactive Gameplay**: Left-click to reveal, right-click to flag
- **Smart Auto-reveal**: Empty cells automatically reveal surrounding areas
- **Timer & Mine Counter**: Track your progress and remaining mines
- **Responsive Design**: Works on different screen sizes
- **Visual Feedback**: Color-coded numbers and smooth animations

### 🔊 Sound Effects (NEW!)
- **Immersive Audio**: Dynamic sound effects for all game actions
- **Click Sounds**: Satisfying audio feedback for cell reveals
- **Flag Sounds**: Audio confirmation for flag placement
- **Explosion Effects**: Dramatic mine detonation sounds
- **Victory Music**: Celebratory melody when you win
- **Sound Toggle**: Easy on/off button in game controls

### 💡 Hint System (NEW!)
- **Limited Hints**: 3 strategic hints per game
- **Smart Guidance**: Highlights safe cells when you're stuck
- **Visual Feedback**: Golden glow animation for hinted cells
- **Strategic Play**: Hints prioritize easier-to-solve areas
- **Usage Counter**: Real-time display of remaining hints

### 🎨 Theme Switcher (NEW!)
- **6 Beautiful Themes**: Ocean Blue, Dark Mode, Forest Green, Sunset Orange, Royal Purple, Cyberpunk
- **One-Click Toggle**: Easy theme switching with visual previews
- **Auto-Save**: Your theme preference is remembered between sessions
- **Dynamic Colors**: All UI elements adapt to selected theme
- **Instant Apply**: Themes change immediately without page reload

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local server) OR Node.js (alternative)

### Installation & Running

1. **Start a local server**
   ```bash
   python -m http.server 3000
   ```
   OR
   ```bash
   npx serve . -p 3000
   ```

2. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Click on `index.html` to start playing

## 🎯 How to Play

### Basic Controls
- **Left Click**: Reveal a cell
- **Left Click on Numbers**: Auto-reveal surrounding cells (if enabled and enough flags placed)
- **Right Click**: Cycle through states: Flag (🚩) → Question Mark (❓) → Hidden
- **New Game Button**: Start fresh with a new minefield
- **Difficulty Button**: Cycle through Easy/Medium/Hard
- **💡 Hint Button**: Use one of your 3 strategic hints (if hints enabled)
- **🎨 Theme Button**: Switch between 6 beautiful color themes
- **⚙️ Settings Menu**: Access feature toggles and game settings

### Settings Menu
Click the **⚙️ Settings** button to access:
- **💡 Hint System**: Toggle hint functionality on/off
- **🔄 Auto-Reveal**: Toggle auto-reveal feature on/off
- **🔊 Sound Effects**: Toggle sound effects on/off

### Game Rules
1. **Objective**: Reveal all non-mine cells without clicking on any mines
2. **Numbers**: Show how many mines are adjacent to that cell (1-8)
3. **Empty Cells**: No adjacent mines - auto-reveal surrounding area
4. **Mines**: Hit a mine (💣) and it's game over!
5. **Flags**: Mark suspected mines to help keep track
6. **Question Marks**: Mark cells you're uncertain about (three-state system)
7. **Auto-Reveal**: Click on revealed numbers to automatically reveal surrounding cells when the correct number of flags are placed (can be disabled)
8. **Hints**: Use strategic hints to find safe cells (can be disabled)

### Feature Toggles
- **Hint System**: Can be enabled/disabled. When disabled, the hint button is hidden
- **Auto-Reveal**: Can be enabled/disabled. When disabled, clicking numbers won't auto-reveal
- **Sound Effects**: Can be enabled/disabled from the settings menu
- **Settings Persistence**: Your feature preferences are saved and restored

### Cell States
- **Hidden**: Unrevealed cell (click to reveal)
- **Flagged (🚩)**: Marked as suspected mine (prevents accidental clicks)
- **Question Mark (❓)**: Uncertain/maybe mine (prevents accidental clicks)
- **Revealed**: Shows number of adjacent mines or is empty

### Winning Strategy
- Start with corners and edges (fewer neighbors to analyze)
- Use logical deduction based on numbers
- Flag mines as you identify them
- Work from areas you're certain about

## 📁 Project Structure

```
minefield-game/
├── index.html              # Main game interface
├── game-working.html        # Standalone version (all-in-one)
├── package.json            # Project configuration
├── README.md               # This file
└── src/
    ├── index.js            # Main game logic and initialization
    ├── game/
    │   ├── cell.js         # Cell class definition
    │   └── minefield.js    # Minefield game logic
    ├── ui/
    │   └── renderer.js     # Game rendering and UI updates
    └── utils/
        └── helpers.js      # Utility functions
```

## 🔧 Technical Details

- **Frontend**: Vanilla JavaScript (ES6 classes)
- **Styling**: CSS3 with modern features (gradients, blur effects)
- **Architecture**: Object-oriented design with separate concerns
- **No Dependencies**: Pure HTML/CSS/JS - no frameworks required

## 🐛 Troubleshooting

### Common Issues

**Buttons not working:**
- Make sure you're running through a web server (not file://)
- Check browser console for JavaScript errors
- Try the `game-working.html` version

**Game not loading:**
- Ensure all files are in correct directories
- Check server is running on correct port
- Try hard refresh (Ctrl+F5)

## 📝 License

This project is licensed under the MIT License.