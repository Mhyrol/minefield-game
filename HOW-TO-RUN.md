# 🚀 How to Run Minefield Game

## Quick Start (3 Simple Steps)

### 1. Open Terminal/Command Prompt
- **Windows**: Press `Win + R`, type `cmd`, press Enter
- **Mac/Linux**: Press `Ctrl + Alt + T` or search for "Terminal"

### 2. Navigate to Game Folder
```bash
cd path/to/minefield-game
```
*Replace `path/to/minefield-game` with your actual folder path*

### 3. Start Local Server
Choose one of these options:

**Option A - Python (Recommended)**
```bash
python -m http.server 3000
```

**Option B - Node.js**
```bash
npx serve . -p 3000
```

**Option C - PHP**
```bash
php -S localhost:3000
```

### 4. Open in Browser
- Open your web browser
- Go to: `http://localhost:3000`
- Click on `index.html`
- Start playing! 🎮

---

## Alternative Methods

### Method 1: VS Code Live Server
1. Install VS Code
2. Install "Live Server" extension
3. Right-click `index.html`
4. Select "Open with Live Server"

### Method 2: Direct File Opening
1. Navigate to the game folder
2. Double-click `index.html`
3. Game opens directly in browser
   *(Note: Some features may not work without a server)*

---

## Game Controls

- **Left Click**: Reveal cell
- **Right Click**: Flag/unflag mine 🚩
- **New Game**: Start fresh
- **Difficulty**: Easy → Medium → Hard
- **💡 Hint**: Get help (3 per game)
- **🔊 Sound**: Toggle audio on/off

---

## Troubleshooting

**Problem**: "Port 3000 already in use"
**Solution**: Use a different port:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`

**Problem**: "Python not found"
**Solution**: Install Python from python.org or use Node.js option

**Problem**: Game not loading
**Solution**: Check browser console (F12) for errors and ensure all files are present

---

## Requirements

- **Web Browser**: Chrome, Firefox, Safari, or Edge
- **Server**: Python 3.x, Node.js, or any local web server
- **Files**: All game files in the same folder

---

That's it! Enjoy your Minefield game! 💣🎯
