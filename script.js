const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const displayBox = document.getElementById("displayBox");
const historyListEl = document.getElementById("historyList");
const copyResultBtn = document.getElementById("copyResultBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const angleToggle = document.getElementById("angleToggle");
const themeToggle = document.getElementById("themeToggle");
const sciGrid = document.getElementById("sciGrid");
const basePanel = document.getElementById("basePanel");
const calcView = document.getElementById("calcView");
const graphView = document.getElementById("graphView");
const converterView = document.getElementById("converterView");

const valHex = document.getElementById("valHex");
const valDec = document.getElementById("valDec");
const valOct = document.getElementById("valOct");
const valBin = document.getElementById("valBin");

// Graphing elements
const graphInput = document.getElementById("graphInput");
const plotBtn = document.getElementById("plotBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const resetGraphBtn = document.getElementById("resetGraphBtn");
const graphScaleInfo = document.getElementById("graphScaleInfo");
const graphCanvas = document.getElementById("graphCanvas");
const graphError = document.getElementById("graphError");
const ctx = graphCanvas.getContext("2d");

// Converter elements
const convInput = document.getElementById("convInput");
const convFrom = document.getElementById("convFrom");
const convTo = document.getElementById("convTo");
const convOutput = document.getElementById("convOutput");

const STORAGE_KEY = "quantum_calc_history_v2";

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetScreen = false;
let isDegrees = true;
let graphRange = 10;
let activeCategory = "length";
let history = loadHistory();

const operatorSymbols = {
  "/": "÷",
  "*": "×",
  "-": "−",
  "+": "+",
};

function triggerError(msg = "Error") {
  currentInput = "Error";
  previousInput = "";
  operator = null;
  shouldResetScreen = true;
  expressionEl.textContent = msg;
  resultEl.textContent = "Error";
  displayBox.classList.remove("shake");
  void displayBox.offsetWidth;
  displayBox.classList.add("shake");
  updateProgrammerValues();
}

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors
  }
}

function formatClean(num) {
  if (!Number.isFinite(num)) return "Error";
  return Number(num.toPrecision(12)).toString();
}

function updateProgrammerValues() {
  const num = Number(currentInput);
  if (currentInput === "Error" || !Number.isFinite(num)) {
    valHex.textContent = "—";
    valDec.textContent = "—";
    valOct.textContent = "—";
    valBin.textContent = "—";
    return;
  }
  const intVal = Math.trunc(num);
  valHex.textContent = intVal.toString(16).toUpperCase();
  valDec.textContent = intVal.toString(10);
  valOct.textContent = intVal.toString(8);
  valBin.textContent = intVal.toString(2);
}

function updateDisplay() {
  resultEl.textContent = currentInput;
  if (operator && previousInput !== "") {
    expressionEl.textContent = `${previousInput} ${operatorSymbols[operator]}`;
  } else {
    expressionEl.textContent = "";
  }
  updateProgrammerValues();
}

function appendNumber(num) {
  if (currentInput === "Error" || shouldResetScreen) {
    currentInput = num === "." ? "0." : num;
    shouldResetScreen = false;
    updateDisplay();
    return;
  }
  if (num === "." && currentInput.includes(".")) return;
  currentInput = currentInput === "0" && num !== "." ? num : currentInput + num;
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (currentInput === "Error") return;
  if (operator && !shouldResetScreen) {
    calculate(false);
  }
  previousInput = currentInput;
  operator = nextOperator;
  shouldResetScreen = true;
  updateDisplay();
}

function calculate(recordHistory = true) {
  if (!operator || previousInput === "" || currentInput === "Error") return;
  const prev = parseFloat(previousInput);
  const curr = parseFloat(currentInput);
  if (Number.isNaN(prev) || Number.isNaN(curr)) return;

  let computed;
  switch (operator) {
    case "+":
      computed = prev + curr;
      break;
    case "-":
      computed = prev - curr;
      break;
    case "*":
      computed = prev * curr;
      break;
    case "/":
      if (curr === 0) {
        triggerError("Cannot divide by zero");
        return;
      }
      computed = prev / curr;
      break;
    default:
      return;
  }

  const cleanResult = formatClean(computed);
  if (cleanResult === "Error") {
    triggerError("Overflow");
    return;
  }

  const fullExpr = `${prev} ${operatorSymbols[operator]} ${curr}`;
  if (recordHistory) {
    addToHistory(fullExpr, cleanResult);
    expressionEl.textContent = `${fullExpr} =`;
  }

  currentInput = cleanResult;
  previousInput = "";
  operator = null;
  shouldResetScreen = true;
  resultEl.textContent = currentInput;
  updateProgrammerValues();
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function applyScientific(fn) {
  if (fn === "pi") {
    currentInput = formatClean(Math.PI);
    shouldResetScreen = true;
    updateDisplay();
    return;
  }
  if (fn === "e") {
    currentInput = formatClean(Math.E);
    shouldResetScreen = true;
    updateDisplay();
    return;
  }

  const val = parseFloat(currentInput);
  if (Number.isNaN(val) || currentInput === "Error") return;

  const rad = isDegrees ? (val * Math.PI) / 180 : val;
  let res;
  let label = "";

  switch (fn) {
    case "sin":
      res = Math.sin(rad);
      label = `sin(${val}${isDegrees ? "°" : ""})`;
      break;
    case "cos":
      res = Math.cos(rad);
      label = `cos(${val}${isDegrees ? "°" : ""})`;
      break;
    case "tan":
      res = Math.tan(rad);
      label = `tan(${val}${isDegrees ? "°" : ""})`;
      break;
    case "log":
      res = Math.log10(val);
      label = `log(${val})`;
      break;
    case "ln":
      res = Math.log(val);
      label = `ln(${val})`;
      break;
    case "sqrt":
      res = Math.sqrt(val);
      label = `√(${val})`;
      break;
    case "square":
      res = val * val;
      label = `(${val})²`;
      break;
    case "fact":
      res = factorial(val);
      label = `${val}!`;
      break;
    default:
      return;
  }

  const clean = formatClean(res);
  if (clean === "Error") {
    triggerError("Math domain error");
    return;
  }

  addToHistory(label, clean);
  expressionEl.textContent = `${label} =`;
  currentInput = clean;
  previousInput = "";
  operator = null;
  shouldResetScreen = true;
  resultEl.textContent = currentInput;
  updateProgrammerValues();
}

function applyPercent() {
  if (currentInput === "Error") return;
  const val = parseFloat(currentInput);
  if (Number.isNaN(val)) return;
  currentInput = formatClean(val / 100);
  updateDisplay();
}

function negateNumber() {
  if (currentInput === "Error" || currentInput === "0") return;
  currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : "-" + currentInput;
  updateDisplay();
}

function deleteLast() {
  if (currentInput === "Error" || shouldResetScreen) {
    clearAll();
    return;
  }
  currentInput = currentInput.length <= 1 ? "0" : currentInput.slice(0, -1);
  updateDisplay();
}

function clearAll() {
  currentInput = "0";
  previousInput = "";
  operator = null;
  shouldResetScreen = false;
  updateDisplay();
}

function addToHistory(expr, res) {
  history.unshift({ expr, res });
  if (history.length > 25) history.pop();
  saveHistory();
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyListEl.innerHTML = `<li class="history-empty">No calculations yet.</li>`;
    return;
  }
  historyListEl.innerHTML = history
    .map(
      (item, index) => `
      <li class="history-item" data-index="${index}">
        <div class="history-expr">${item.expr}</div>
        <div class="history-res">= ${item.res}</div>
      </li>
    `
    )
    .join("");
}

// Graphing Engine (safe math parser without eval)
function compileFunction(expr) {
  const cleaned = expr
    .trim()
    .replace(/\^/g, "**")
    .replace(/\bsin\b/g, "Math.sin")
    .replace(/\bcos\b/g, "Math.cos")
    .replace(/\btan\b/g, "Math.tan")
    .replace(/\bsqrt\b/g, "Math.sqrt")
    .replace(/\babs\b/g, "Math.abs")
    .replace(/\blog\b/g, "Math.log10")
    .replace(/\bln\b/g, "Math.log")
    .replace(/\bpi\b/gi, "Math.PI")
    .replace(/\be\b/g, "Math.E");

  if (!/^[0-9xX+\-*/().\sMathSINCOSTQRLGBP_E]+$/.test(cleaned)) {
    throw new Error("Unsupported characters in expression.");
  }

  // eslint-disable-next-line no-new-func
  return new Function("x", `return (${cleaned});`);
}

function drawGraph() {
  graphError.textContent = "";
  graphScaleInfo.textContent = `Range: [-${graphRange}, ${graphRange}]`;

  const w = graphCanvas.width;
  const h = graphCanvas.height;
  const isLight = document.body.classList.contains("light-theme");

  ctx.clearRect(0, 0, w, h);

  // Axes
  const zeroX = w / 2;
  const zeroY = h / 2;
  ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.25)" : "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(0, zeroY);
  ctx.lineTo(w, zeroY);
  ctx.moveTo(zeroX, 0);
  ctx.lineTo(zeroX, h);
  ctx.stroke();

  let fn;
  try {
    fn = compileFunction(graphInput.value);
  } catch (err) {
    graphError.textContent = err.message || "Invalid function.";
    return;
  }

  ctx.strokeStyle = isLight ? "#7c3aed" : "#22d3ee";
  ctx.lineWidth = 2.4;
  ctx.beginPath();

  let started = false;
  for (let px = 0; px <= w; px++) {
    const x = -graphRange + (px / w) * (2 * graphRange);
    let y;
    try {
      y = fn(x);
    } catch {
      started = false;
      continue;
    }

    if (!Number.isFinite(y) || Math.abs(y) > graphRange * 10) {
      started = false;
      continue;
    }

    const py = zeroY - (y / graphRange) * (h / 2);
    if (!started) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
}

// Unit Converter
const unitData = {
  length: {
    units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, mi: 1609.344 },
    convert: (val, from, to) => (val * unitData.length.units[from]) / unitData.length.units[to],
  },
  mass: {
    units: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523125 },
    convert: (val, from, to) => (val * unitData.mass.units[from]) / unitData.mass.units[to],
  },
  temp: {
    units: { C: "Celsius", F: "Fahrenheit", K: "Kelvin" },
    convert: (val, from, to) => {
      if (from === to) return val;
      let celsius;
      if (from === "C") celsius = val;
      else if (from === "F") celsius = ((val - 32) * 5) / 9;
      else celsius = val - 273.15;

      if (to === "C") return celsius;
      if (to === "F") return (celsius * 9) / 5 + 32;
      return celsius + 273.15;
    },
  },
  data: {
    units: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
    convert: (val, from, to) => (val * unitData.data.units[from]) / unitData.data.units[to],
  },
};

function populateUnits(cat) {
  const keys = Object.keys(unitData[cat].units);
  convFrom.innerHTML = keys.map((u) => `<option value="${u}">${u}</option>`).join("");
  convTo.innerHTML = keys.map((u, idx) => `<option value="${u}" ${idx === 1 ? "selected" : ""}>${u}</option>`).join("");
  updateConversion();
}

function updateConversion() {
  const val = parseFloat(convInput.value);
  if (Number.isNaN(val)) {
    convOutput.textContent = "—";
    return;
  }
  const out = unitData[activeCategory].convert(val, convFrom.value, convTo.value);
  convOutput.textContent = formatClean(out);
}

// Mode Switching
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const mode = tab.dataset.mode;

    const isCalcMode = mode === "standard" || mode === "scientific" || mode === "programmer";
    calcView.classList.toggle("hidden", !isCalcMode);
    graphView.classList.toggle("hidden", mode !== "graphing");
    converterView.classList.toggle("hidden", mode !== "converter");

    sciGrid.classList.toggle("hidden", mode !== "scientific");
    basePanel.classList.toggle("hidden", mode !== "programmer");

    if (mode === "graphing") drawGraph();
    if (mode === "converter") updateConversion();
  });
});

// Event Listeners
document.querySelectorAll("[data-number]").forEach((btn) => {
  btn.addEventListener("click", () => appendNumber(btn.dataset.number));
});
document.querySelectorAll("[data-operator]").forEach((btn) => {
  btn.addEventListener("click", () => chooseOperator(btn.dataset.operator));
});
document.querySelectorAll("[data-sci]").forEach((btn) => {
  btn.addEventListener("click", () => applyScientific(btn.dataset.sci));
});
document.querySelector('[data-action="clear"]').addEventListener("click", clearAll);
document.querySelector('[data-action="delete"]').addEventListener("click", deleteLast);
document.querySelector('[data-action="percent"]').addEventListener("click", applyPercent);
document.querySelector('[data-action="negate"]').addEventListener("click", negateNumber);
document.querySelector('[data-action="equals"]').addEventListener("click", () => calculate(true));

angleToggle.addEventListener("click", () => {
  isDegrees = !isDegrees;
  angleToggle.textContent = isDegrees ? "DEG" : "RAD";
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");
  themeToggle.textContent = isLight ? "Dark" : "Light";
  if (!graphView.classList.contains("hidden")) drawGraph();
});

plotBtn.addEventListener("click", drawGraph);
graphInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") drawGraph();
});
zoomInBtn.addEventListener("click", () => {
  graphRange = Math.max(2, graphRange / 2);
  drawGraph();
});
zoomOutBtn.addEventListener("click", () => {
  graphRange = Math.min(100, graphRange * 2);
  drawGraph();
});
resetGraphBtn.addEventListener("click", () => {
  graphRange = 10;
  drawGraph();
});

document.querySelectorAll(".conv-cat").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".conv-cat").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.cat;
    populateUnits(activeCategory);
  });
});
convInput.addEventListener("input", updateConversion);
convFrom.addEventListener("change", updateConversion);
convTo.addEventListener("change", updateConversion);

historyListEl.addEventListener("click", (e) => {
  const item = e.target.closest(".history-item");
  if (!item) return;
  const chosen = history[Number(item.dataset.index)];
  if (!chosen) return;
  currentInput = chosen.res;
  previousInput = "";
  operator = null;
  shouldResetScreen = true;
  updateDisplay();
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

copyResultBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultEl.textContent);
    copyResultBtn.textContent = "Copied!";
    setTimeout(() => (copyResultBtn.textContent = "Copy"), 1200);
  } catch {
    copyResultBtn.textContent = "Failed";
    setTimeout(() => (copyResultBtn.textContent = "Copy"), 1200);
  }
});

window.addEventListener("keydown", (e) => {
  if (!calcView.classList.contains("hidden")) {
    if (e.key >= "0" && e.key <= "9") appendNumber(e.key);
    else if (e.key === ".") appendNumber(".");
    else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
    else if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      calculate(true);
    } else if (e.key === "Backspace") deleteLast();
    else if (e.key === "Escape") clearAll();
    else if (e.key === "%") applyPercent();
  }
});

populateUnits(activeCategory);
renderHistory();
updateDisplay();