// Get DOM elements
const expressionInput = document.getElementById('expression');
const resultDiv = document.getElementById('result');
const historyList = document.getElementById('history-list');

// Initialize calculator
let currentExpression = '';
let history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];

// Load history on page load
loadHistory();

// Function to append character to expression
function appendToExpression(char) {
    // Prevent invalid operations
    if (isInvalidAppend(char)) return;

    currentExpression += char;
    expressionInput.value = currentExpression;
    resultDiv.textContent = '';
}

// Check if appending a character would create invalid expression
function isInvalidAppend(char) {
    const lastChar = currentExpression.slice(-1);

    // Prevent double operators
    if (['+', '-', '*', '/'].includes(char) && ['+', '-', '*', '/'].includes(lastChar)) {
        return true;
    }

    // Prevent starting with operator (except minus for negative numbers)
    if (currentExpression === '' && ['+', '*', '/'].includes(char)) {
        return true;
    }

    // Prevent multiple decimals in a number
    if (char === '.') {
        const parts = currentExpression.split(/[\+\-\*\/]/);
        const lastPart = parts[parts.length - 1];
        if (lastPart.includes('.')) {
            return true;
        }
    }

    return false;
}

// Clear all function
function clearAll() {
    currentExpression = '';
    expressionInput.value = '';
    resultDiv.textContent = '';
}

// Backspace function
function backspace() {
    currentExpression = currentExpression.slice(0, -1);
    expressionInput.value = currentExpression;
    resultDiv.textContent = '';
}

// Calculate result function
function calculateResult() {
    if (currentExpression === '') return;

    try {
        // Validate expression before eval
        if (!isValidExpression(currentExpression)) {
            throw new Error('Invalid expression');
        }

        const result = eval(currentExpression);

        // Check if result is a valid number
        if (isNaN(result) || !isFinite(result)) {
            throw new Error('Invalid result');
        }

        resultDiv.textContent = result;

        // Save to history
        saveHistory(currentExpression, result);

        // Clear expression for next calculation
        currentExpression = '';
        expressionInput.value = '';

    } catch (error) {
        resultDiv.textContent = 'Error';
        currentExpression = '';
        expressionInput.value = '';
    }
}

// Validate expression before evaluation
function isValidExpression(expr) {
    // Check for balanced parentheses
    let parenthesesCount = 0;
    for (let char of expr) {
        if (char === '(') parenthesesCount++;
        if (char === ')') parenthesesCount--;
        if (parenthesesCount < 0) return false;
    }
    if (parenthesesCount !== 0) return false;

    // Check for empty parentheses
    if (expr.includes('()')) return false;

    // Check for operators at start or end (except minus at start)
    if (/^[\+\*\/]/.test(expr) || /[\+\-\*\/]$/.test(expr)) return false;

    // Check for consecutive operators
    if (/[\+\-\*\/]{2,}/.test(expr)) return false;

    return true;
}

// Save history function
function saveHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toISOString()
    };

    history.unshift(historyItem);

    // Keep only last 3 items
    if (history.length > 3) {
        history = history.slice(0, 3);
    }

    localStorage.setItem('calculatorHistory', JSON.stringify(history));
    loadHistory();
}

// Load history function
function loadHistory() {
    historyList.innerHTML = '';

    history.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.expression}</strong> = ${item.result}`;
        historyList.appendChild(li);
    });
}

// Keyboard support (bonus)
document.addEventListener('keydown', function(event) {
    const key = event.key;

    if (key >= '0' && key <= '9') {
        appendToExpression(key);
    } else if (['+', '-', '*', '/'].includes(key)) {
        appendToExpression(key);
    } else if (key === '(' || key === ')') {
        appendToExpression(key);
    } else if (key === '.') {
        appendToExpression(key);
    } else if (key === 'Enter') {
        calculateResult();
    } else if (key === 'Backspace') {
        backspace();
    } else if (key === 'Escape') {
        clearAll();
    }
});
