# 🧪 Minefield Game - Unit Tests

## Overview

Comprehensive unit test suite for the Minefield game, covering all core functionality and new features.

## Test Coverage

### 📋 **Test Categories**

1. **Cell Tests** (`cellTests.js`)
   - Cell initialization
   - Mine setting and detection
   - Flag toggling
   - Reveal functionality
   - State combinations

2. **Minefield Tests** (`minefieldTests.js`)
   - Grid initialization
   - Mine placement
   - Adjacent mine calculation
   - Game win/lose conditions
   - Flood fill algorithm
   - Edge cases and boundaries

3. **Feature Tests** (`featureTests.js`)
   - **HintSystem**: Hint usage, safe cell detection, hint limiting
   - **ThemeManager**: Theme switching, persistence, validation

5. **Question Mark Mode Tests** (`questionMarkTests.js`)
   - Three-state cell toggling (Hidden → Flag → Question → Hidden)
   - Cell reveal blocking for question marked cells
   - State persistence and transitions
   - Edge case handling

7. **Auto-Reveal Tests** (`autoRevealTests.js`)
   - Auto-reveal with correct flag placement
   - Auto-reveal failure with incorrect flags
   - Question mark blocking auto-reveal
   - Mine explosion during auto-reveal
   - Edge cases (empty cells, unrevealed cells)

8. **Feature Toggle Tests** (`featureToggleTests.js`)
   - Feature toggle initialization and defaults
   - Hint system enable/disable functionality
   - Auto-reveal system enable/disable functionality
   - Settings persistence and state management
   - UI update mechanisms

9. **Integration Tests** (`testRunner.js`)
   - Component interaction
   - Game state persistence
   - Multi-component workflows

10. **Performance Tests** (`testRunner.js`)
    - Large grid initialization
    - Theme switching speed

## 🚀 Running Tests

### Method 1: Browser Interface (Recommended)

1. Start the server:
   ```bash
   npm run test
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:8000/tests/
   ```

3. Use the interactive test dashboard to run tests

### Method 2: Direct File Access

1. Open `tests/index.html` directly in your browser
2. Click the test buttons to run specific test suites

### Method 3: Console Testing

1. Open browser developer console on the test page
2. Run individual test functions:
   ```javascript
   runAllTests()           // Run complete suite
   runCellTests()          // Run cell tests only
   runMinefieldTests()     // Run minefield tests only
   runHintSystemTests()    // Run hint system tests
   runThemeManagerTests()  // Run theme manager tests
   ```

## 📊 Test Framework

Uses a custom lightweight testing framework (`simpleTest.js`) with:

- **Describe blocks** for test organization
- **Expectation methods**: `toBe()`, `toEqual()`, `toBeTruthy()`, `toBeFalsy()`, etc.
- **Error handling** and detailed failure messages
- **Test summaries** with pass/fail counts
- **Console output** formatting

## 🎯 Test Structure

```
tests/
├── index.html          # Interactive test dashboard
├── simpleTest.js       # Testing framework
├── cellTests.js        # Cell class tests
├── minefieldTests.js   # Minefield class tests
├── featureTests.js     # HintSystem & ThemeManager tests
├── testRunner.js       # Integration & performance tests
└── README.md           # This file
```

## ✅ Expected Results

All tests should pass with output similar to:

```
📋 Cell Class Tests
──────────────────────────────────────────────────
✅ Cell should initialize with default values
✅ Cell should be able to set as mine
✅ Cell should be able to reveal
✅ Cell should toggle flag correctly
...

🎉 ALL TESTS PASSED! 🎉
✅ Your Minefield game is working perfectly!
🚀 Ready for production deployment!
```

## 🐛 Debugging Failed Tests

If tests fail:

1. **Check console output** for specific error messages
2. **Review test descriptions** to understand what's being tested
3. **Run individual test categories** to isolate issues
4. **Verify class implementations** match expected behavior

## 🔧 Adding New Tests

To add new tests:

1. **Create test function** in appropriate file:
   ```javascript
   test.test('Your test description', () => {
       const result = yourFunction();
       test.expect(result).toBe(expectedValue);
   });
   ```

2. **Add to test runner** if needed
3. **Update this README** with new test coverage

## 📈 Test Metrics

Current test coverage includes:

- ✅ **Core Game Logic**: 100% of critical paths
- ✅ **User Interactions**: All click/flag scenarios  
- ✅ **Win/Lose Conditions**: Complete coverage
- ✅ **New Features**: HintSystem & ThemeManager
- ✅ **Edge Cases**: Boundary conditions and error handling
- ✅ **Performance**: Speed benchmarks for key operations

---

Happy testing! 🎮🧪
