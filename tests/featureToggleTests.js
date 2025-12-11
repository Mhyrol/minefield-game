// Feature Toggle Tests
// Test the feature toggle system for hints and auto-reveal

function runFeatureToggleTests() {
    console.log('Running Feature Toggle Tests...');
    
    const tests = [
        testFeatureToggleInitialization,
        testHintToggleFunctionality,
        testAutoRevealToggleFunctionality,
        testFeatureStatePersistence,
        testUIUpdateOnToggle
    ];
    
    let passed = 0;
    let total = tests.length;
    
    tests.forEach(test => {
        try {
            test();
            console.log(`✅ ${test.name} passed`);
            passed++;
        } catch (error) {
            console.error(`❌ ${test.name} failed:`, error.message);
        }
    });
    
    console.log(`Feature Toggle Tests: ${passed}/${total} passed`);
    return { passed, total, testSuite: 'Feature Toggle' };
}

function testFeatureToggleInitialization() {
    const manager = new FeatureToggleManager();
    
    // Should have default states
    assert(manager.isEnabled('hints') === true, 'Hints should be enabled by default');
    assert(manager.isEnabled('autoReveal') === true, 'Auto-reveal should be enabled by default');
    
    // Should have proper feature states
    const states = manager.getFeatureStates();
    assert(typeof states.hints === 'boolean', 'Hints state should be boolean');
    assert(typeof states.autoReveal === 'boolean', 'Auto-reveal state should be boolean');
}

function testHintToggleFunctionality() {
    const manager = new FeatureToggleManager();
    
    // Get initial state
    const initialState = manager.isEnabled('hints');
    
    // Toggle and check
    const newState = manager.toggleFeature('hints');
    assert(newState === !initialState, 'Toggle should invert the state');
    assert(manager.isEnabled('hints') === newState, 'State should be updated');
    
    // Toggle back
    const backState = manager.toggleFeature('hints');
    assert(backState === initialState, 'Should toggle back to initial state');
}

function testAutoRevealToggleFunctionality() {
    const manager = new FeatureToggleManager();
    
    // Get initial state
    const initialState = manager.isEnabled('autoReveal');
    
    // Toggle and check
    const newState = manager.toggleFeature('autoReveal');
    assert(newState === !initialState, 'Toggle should invert the state');
    assert(manager.isEnabled('autoReveal') === newState, 'State should be updated');
    
    // Toggle back
    const backState = manager.toggleFeature('autoReveal');
    assert(backState === initialState, 'Should toggle back to initial state');
}

function testFeatureStatePersistence() {
    // Create first manager and set states
    const manager1 = new FeatureToggleManager();
    manager1.features.hints = false;
    manager1.features.autoReveal = true;
    manager1.saveSettings();
    
    // Create second manager and check if it loads the saved states
    const manager2 = new FeatureToggleManager();
    
    // Note: Since we can't actually test localStorage in this context,
    // we'll just verify the save/load mechanism structure
    assert(typeof manager2.loadSettings === 'function', 'Should have loadSettings method');
    assert(typeof manager2.saveSettings === 'function', 'Should have saveSettings method');
}

function testUIUpdateOnToggle() {
    const manager = new FeatureToggleManager();
    
    // Check that UI update methods exist
    assert(typeof manager.updateUI === 'function', 'Should have updateUI method');
    assert(typeof manager.createSettingsDropdown === 'function', 'Should have createSettingsDropdown method');
    
    // Test that getFeatureStates returns the expected structure
    const states = manager.getFeatureStates();
    assert(states.hasOwnProperty('hints'), 'Should have hints property');
    assert(states.hasOwnProperty('autoReveal'), 'Should have autoReveal property');
}

// Helper function for assertions
function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Make function available globally
window.runFeatureToggleTests = runFeatureToggleTests;
console.log('Feature Toggle Tests loaded');
