"use strict";

(() => {
  const expressionDisplay = document.querySelector(".expression");
  const valueDisplay = document.querySelector(".value");
  const keys = document.querySelector(".keys");
  const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  let currentValue = "0";
  let storedValue = null;
  let pendingOperator = null;
  let waitingForOperand = false;
  let expression = "";
  let hasError = false;

  function formatResult(value) {
    const rounded = Number(value.toPrecision(12));
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  function render() {
    expressionDisplay.textContent = expression;
    valueDisplay.textContent = currentValue;
  }

  function clear() {
    currentValue = "0";
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = false;
    expression = "";
    hasError = false;
    render();
  }

  function startNewEntry() {
    currentValue = "0";
    expression = "";
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = false;
    hasError = false;
  }

  function prepareForInput() {
    if (hasError) {
      startNewEntry();
      return;
    }

    if (waitingForOperand) {
      currentValue = "0";
      waitingForOperand = false;
      if (pendingOperator === null) {
        expression = "";
      }
    }
  }

  function inputDigit(digit) {
    prepareForInput();

    if (currentValue.replace("-", "").replace(".", "").length >= 12) {
      return;
    }

    currentValue = currentValue === "0"
      ? digit
      : currentValue === "-0"
        ? `-${digit}`
        : currentValue + digit;
    updatePendingExpression();
    render();
  }

  function inputDecimal() {
    prepareForInput();

    if (!currentValue.includes(".")) {
      currentValue += ".";
    }

    updatePendingExpression();
    render();
  }

  function updatePendingExpression() {
    if (pendingOperator !== null && storedValue !== null) {
      expression = `${formatResult(storedValue)} ${symbols[pendingOperator]} ${currentValue}`;
    }
  }

  function calculate(left, right, operator) {
    switch (operator) {
      case "+":
        return left + right;
      case "-":
        return left - right;
      case "*":
        return left * right;
      case "/":
        return right === 0 ? null : left / right;
      default:
        return null;
    }
  }

  function showError(message) {
    currentValue = "Error";
    expression = message;
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = true;
    hasError = true;
    render();
  }

  function chooseOperator(operator) {
    if (hasError) {
      return;
    }

    const inputValue = Number(currentValue);

    if (pendingOperator !== null && !waitingForOperand) {
      const result = calculate(storedValue, inputValue, pendingOperator);
      if (result === null || !Number.isFinite(result)) {
        showError(result === null ? "Cannot divide by zero" : "Result is too large");
        return;
      }
      currentValue = formatResult(result);
    }

    storedValue = Number(currentValue);
    pendingOperator = operator;
    waitingForOperand = true;
    expression = `${currentValue} ${symbols[operator]}`;
    render();
  }

  function equals() {
    if (hasError || pendingOperator === null || storedValue === null || waitingForOperand) {
      return;
    }

    const left = storedValue;
    const right = Number(currentValue);
    const operator = pendingOperator;
    const result = calculate(left, right, operator);

    if (result === null || !Number.isFinite(result)) {
      showError(result === null ? "Cannot divide by zero" : "Result is too large");
      return;
    }

    expression = `${formatResult(left)} ${symbols[operator]} ${currentValue} =`;
    currentValue = formatResult(result);
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = true;
    render();
  }

  function toggleSign() {
    if (hasError) {
      return;
    }

    currentValue = currentValue.startsWith("-")
      ? currentValue.slice(1)
      : `-${currentValue}`;
    updatePendingExpression();
    render();
  }

  function percent() {
    if (hasError) {
      return;
    }

    currentValue = formatResult(Number(currentValue) / 100);
    waitingForOperand = false;
    updatePendingExpression();
    render();
  }

  function handleAction(action, value) {
    switch (action) {
      case "clear":
        clear();
        break;
      case "digit":
        inputDigit(value);
        break;
      case "decimal":
        inputDecimal();
        break;
      case "operator":
        chooseOperator(value);
        break;
      case "equals":
        equals();
        break;
      case "sign":
        toggleSign();
        break;
      case "percent":
        percent();
        break;
      default:
        break;
    }
  }

  keys.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (button && keys.contains(button)) {
      handleAction(button.dataset.action, button.dataset.value);
    }
  });

  document.addEventListener("keydown", (event) => {
    const { key } = event;
    if (/^\d$/.test(key)) {
      handleAction("digit", key);
    } else if (key === ".") {
      handleAction("decimal");
    } else if (["+", "-", "*", "/"].includes(key)) {
      handleAction("operator", key);
    } else if (key === "Enter" || key === "=") {
      handleAction("equals");
    } else if (key === "%") {
      handleAction("percent");
    } else if (key === "Escape" || key === "Delete") {
      handleAction("clear");
    } else if (key === "Backspace" && !hasError) {
      currentValue = currentValue.length > 1
        ? currentValue.slice(0, -1)
        : "0";
      if (currentValue === "-") {
        currentValue = "0";
      }
      updatePendingExpression();
      render();
    } else {
      return;
    }
    event.preventDefault();
  });

  clear();
})();
