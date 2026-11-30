
const display = document.getElementById("display");
const expression = document.getElementById("expression");
const historyList = document.getElementById("historyList");

let current = "0";
let previous = "";
let justCalculated = false;
let history = [];

function updateDisplay() {
    display.textContent = current;
    expression.textContent = previous;
}

function addValue(value) {
    if (justCalculated && /[0-9.(]/.test(value)) {
        current = "0";
    }

    justCalculated = false;

    if (current === "0" && /[0-9]/.test(value)) {
        current = value;
    } else {
        current += value;
    }

    updateDisplay();
}

function clearAll() {
    current = "0";
    previous = "";
    justCalculated = false;
    updateDisplay();
}

function deleteLast() {
    if (current.length > 1) {
        current = current.slice(0, -1);
    } else {
        current = "0";
    }
    updateDisplay();
}

// Calculadora segura: aceita apenas expressões matemáticas.
function evaluateExpression(source) {
    let expr = source
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/π/g, "Math.PI")
        .replace(/\bpi\b/gi, "Math.PI")
        .replace(/√\(/g, "Math.sqrt(")
        .replace(/\bsqrt\(/gi, "Math.sqrt(")
        .replace(/\bsin\(/gi, "Math.sin(")
        .replace(/\bcos\(/gi, "Math.cos(")
        .replace(/\btan\(/gi, "Math.tan(")
        .replace(/\blog\(/gi, "Math.log10(")
        .replace(/\bln\(/gi, "Math.log(");

    if (!/^[0-9+\-*/().%\sA-Za-z]*$/.test(expr)) {
        throw new Error("Expressão inválida");
    }

    // Não permite nomes ou propriedades arbitrárias.
    if (/[A-Za-z]/.test(expr.replace(/Math\.(PI|sqrt|sin|cos|tan|log10|log)/g, ""))) {
        throw new Error("Expressão inválida");
    }

    expr = expr.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    if (/\/\s*0(?:\D|$)/.test(expr)) {
        throw new Error("Divisão por zero");
    }

    const result = Function('"use strict"; return (' + expr + ')')();

    if (typeof result !== "number" || !Number.isFinite(result)) {
        throw new Error("Resultado inválido");
    }

    return Number(result.toPrecision(12));
}

function calculate() {
    try {
        const original = current;
        const result = evaluateExpression(current);

        previous = original + " =";
        current = String(result);
        justCalculated = true;

        history.unshift({
            expression: original,
            result: current
        });

        renderHistory();
        updateDisplay();

    } catch (error) {
        previous = error.message;
        current = "Erro";
        updateDisplay();

        setTimeout(() => {
            if (current === "Erro") {
                current = "0";
                previous = "";
                updateDisplay();
            }
        }, 1500);
    }
}

function scientific(action) {
    if (action === "clear") return clearAll();
    if (action === "delete") return deleteLast();

    if (action === "sign") {
        current = current.startsWith("-")
            ? current.slice(1)
            : current === "0" ? "0" : "-" + current;
        updateDisplay();
        return;
    }

    if (action === "pi") {
        addValue("π");
        return;
    }

    if (action === "power") {
        addValue("**");
        return;
    }

    if (action === "sqrt") {
        current = `√(${current})`;
    } else if (action === "square") {
        current = `(${current})**2`;
    } else if (["sin", "cos", "tan", "log"].includes(action)) {
        current = `${action}(${current})`;
    }

    justCalculated = false;
    updateDisplay();
}

document.querySelectorAll("[data-value]").forEach(button => {
    button.addEventListener("click", () => {
        addValue(button.dataset.value);
    });
});

document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;

        if (action === "calculate") {
            calculate();
        } else {
            scientific(action);
        }
    });
});

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<p class="empty">Nenhum cálculo realizado.</p>';
        return;
    }

    history.forEach(item => {
        const element = document.createElement("div");
        element.className = "history-item";

        const exp = document.createElement("div");
        exp.className = "history-expression";
        exp.textContent = item.expression;

        const result = document.createElement("div");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        element.append(exp, result);

        element.addEventListener("click", () => {
            current = item.result;
            previous = item.expression + " =";
            justCalculated = true;
            updateDisplay();
        });

        historyList.appendChild(element);
    });
}

document.getElementById("clearHistory")
    .addEventListener("click", () => {
        history = [];
        renderHistory();
    });

document.getElementById("themeBtn")
    .addEventListener("click", () => {
        document.body.classList.toggle("light");
    });

// Teclado físico
document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        addValue(key);
    } else if (["+", "-", "*", "/", "%", "(", ")"].includes(key)) {
        addValue(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearAll();
    }
});

updateDisplay();
renderHistory();
