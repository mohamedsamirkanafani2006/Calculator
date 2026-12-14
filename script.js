// Select the page elements.
const display = document.getElementById('display');
const message = document.getElementById('message');
const keys = document.querySelector('.keys');
const historyList = document.getElementById('historyList');
const emptyHistory = document.getElementById('emptyHistory');
const clearHistoryButton = document.getElementById('clearHistoryButton');
const themeButton = document.getElementById('themeButton');
const validationForm = document.getElementById('validationForm');
const numberInput = document.getElementById('numberInput');
const validationMessage = document.getElementById('validationMessage');

// Calculator variables.
let currentNumber = '0';
let firstNumber = null;
let operator = null;
let waitingForSecondNumber = false;
let justCalculated = false;
let history = [];

// Load saved history.
function loadHistory() {
  const saved = localStorage.getItem('calculatorHistory');
  if (saved !== null) {
    try {
      history = JSON.parse(saved);
      if (!Array.isArray(history)) history = [];
    } catch (error) {
      history = [];
    }
  }
}

// Save history in the browser.
function saveHistory() {
  localStorage.setItem('calculatorHistory', JSON.stringify(history));
}

function updateDisplay() {
  display.textContent = currentNumber;
}

function showMessage(text) {
  message.textContent = text;
}

function clearCalculator() {
  currentNumber = '0';
  firstNumber = null;
  operator = null;
  waitingForSecondNumber = false;
  justCalculated = false;
  showMessage('');
  updateDisplay();
}

// Add a digit or decimal point.
function addNumber(value) {
  showMessage('');
  if (justCalculated && operator === null) {
    currentNumber = '0';
    justCalculated = false;
  }
  if (waitingForSecondNumber) {
    currentNumber = '0';
    waitingForSecondNumber = false;
  }
  if (value === '.') {
    if (!currentNumber.includes('.')) currentNumber += '.';
  } else if (currentNumber === '0') {
    currentNumber = value;
  } else if (currentNumber === '-0') {
    currentNumber = '-' + value;
  } else {
    currentNumber += value;
  }
  updateDisplay();
}

// Store the first number and operation.
function chooseOperator(selectedOperator) {
  showMessage('');
  if (operator !== null && !waitingForSecondNumber) calculateResult();
  firstNumber = Number(currentNumber);
  operator = selectedOperator;
  waitingForSecondNumber = true;
  justCalculated = false;
}

// Round long results.
function formatResult(number) {
  return String(parseFloat(number.toFixed(8)));
}

// Calculate the result using switch.
function calculateResult() {
  if (operator === null || firstNumber === null || waitingForSecondNumber) {
    showMessage('Enter a second number first.');
    return;
  }
  const secondNumber = Number(currentNumber);
  let result;
  switch (operator) {
    case '+': result = firstNumber + secondNumber; break;
    case '-': result = firstNumber - secondNumber; break;
    case '×': result = firstNumber * secondNumber; break;
    case '÷':
      if (secondNumber === 0) {
        clearCalculator();
        showMessage('Cannot divide by 0');
        return;
      }
      result = firstNumber / secondNumber;
      break;
  }
  if (!Number.isFinite(result)) {
    clearCalculator();
    showMessage('Invalid calculation.');
    return;
  }
  const expression = firstNumber + ' ' + operator + ' ' + secondNumber;
  currentNumber = formatResult(result);
  addHistory(expression + ' = ' + currentNumber, currentNumber);
  firstNumber = null;
  operator = null;
  waitingForSecondNumber = false;
  justCalculated = true;
  updateDisplay();
}

function deleteLastDigit() {
  showMessage('');
  if (justCalculated) {
    clearCalculator();
    return;
  }
  if (waitingForSecondNumber) return;
  currentNumber = currentNumber.slice(0, -1);
  if (currentNumber === '' || currentNumber === '-') currentNumber = '0';
  updateDisplay();
}

function changeSign() {
  showMessage('');
  if (currentNumber === '0') return;
  if (currentNumber.charAt(0) === '-') currentNumber = currentNumber.slice(1);
  else currentNumber = '-' + currentNumber;
  updateDisplay();
}

function calculatePercentage() {
  showMessage('');
  currentNumber = formatResult(Number(currentNumber) / 100);
  updateDisplay();
}

// Add each calculation to the history array.
function addHistory(calculation, result) {
  history.unshift({ calculation: calculation, result: result });
  if (history.length > 10) history.pop();
  saveHistory();
  renderHistory();
}

// Create history buttons with DOM methods.
function renderHistory() {
  historyList.innerHTML = '';
  emptyHistory.style.display = history.length === 0 ? 'block' : 'none';
  for (let i = 0; i < history.length; i++) {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'history-item';
    button.textContent = history[i].calculation;
    button.dataset.result = history[i].result;
    li.appendChild(button);
    historyList.appendChild(li);
  }
}

// Reuse a result by clicking its history item.
historyList.addEventListener('click', function(event) {
  if (event.target.classList.contains('history-item')) {
    currentNumber = event.target.dataset.result;
    firstNumber = null;
    operator = null;
    waitingForSecondNumber = false;
    justCalculated = true;
    showMessage('');
    updateDisplay();
  }
});

// Clear history and browser storage.
clearHistoryButton.addEventListener('click', function() {
  if (confirm('Clear calculation history?')) {
    history = [];
    historyList.innerHTML = '';
    localStorage.removeItem('calculatorHistory');
    renderHistory();
  }
});

// Handle calculator button clicks.
keys.addEventListener('click', function(event) {
  const button = event.target;
  if (button.tagName !== 'BUTTON') return;

  if (button.dataset.value !== undefined) {
    const value = button.dataset.value;
    if (value === '+' || value === '-' || value === '×' || value === '÷') {
      chooseOperator(value);
    } else {
      addNumber(value);
    }
  }

  if (button.dataset.action === 'clear') clearCalculator();
  else if (button.dataset.action === 'delete') deleteLastDigit();
  else if (button.dataset.action === 'equals') calculateResult();
  else if (button.dataset.action === 'percent') calculatePercentage();
  else if (button.dataset.action === 'sign') changeSign();
});

// Check that the entered value is not empty, invalid, or negative.
validationForm.addEventListener('submit', function(event) {
  event.preventDefault();

  const inputValue = numberInput.value;

  if (inputValue.trim() === '' || !Number.isFinite(Number(inputValue)) || Number(inputValue) < 0) {
    numberInput.classList.remove('valid');
    numberInput.classList.add('invalid');
    numberInput.setAttribute('aria-invalid', 'true');
    validationMessage.textContent = 'Please enter a valid non-negative number.';
    validationMessage.className = 'validation-message error';
  } else {
    numberInput.classList.remove('invalid');
    numberInput.classList.add('valid');
    numberInput.setAttribute('aria-invalid', 'false');
    validationMessage.textContent = 'Valid input!';
    validationMessage.className = 'validation-message success';
  }
});

// Remove the validation message when the user edits the value.
numberInput.addEventListener('input', function() {
  numberInput.classList.remove('invalid');
  numberInput.classList.remove('valid');
  numberInput.removeAttribute('aria-invalid');
  validationMessage.textContent = '';
  validationMessage.className = 'validation-message';
});

// Keyboard support.
document.addEventListener('keydown', function(event) {
  // Do not send keys typed in the validation field to the calculator.
  if (event.target === numberInput) return;

  const key = event.key;
  if (key >= '0' && key <= '9') addNumber(key);
  else if (key === '.') addNumber('.');
  else if (key === '+') chooseOperator('+');
  else if (key === '-') chooseOperator('-');
  else if (key === '*') chooseOperator('×');
  else if (key === '/') {
    event.preventDefault();
    chooseOperator('÷');
  } else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    calculateResult();
  } else if (key === 'Backspace') deleteLastDigit();
  else if (key === 'Escape') clearCalculator();
  else if (key === '%') calculatePercentage();
});

// Save and apply the selected theme.
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark');
    themeButton.textContent = 'Light Mode';
  } else {
    document.body.classList.remove('dark');
    themeButton.textContent = 'Dark Mode';
  }
  localStorage.setItem('calculatorTheme', theme);
}

themeButton.addEventListener('click', function() {
  if (document.body.classList.contains('dark')) applyTheme('light');
  else applyTheme('dark');
});

// Restore saved data when the page opens.
loadHistory();
renderHistory();
if (localStorage.getItem('calculatorTheme') === 'dark') applyTheme('dark');
else applyTheme('light');
updateDisplay();
