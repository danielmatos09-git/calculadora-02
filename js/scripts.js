const result = document.getElementById("result");
const buttons = document.querySelectorAll(".buttons button");
const deleteBtn = document.querySelector(".fa-delete-left");
let current = "";

// atualizar display
function updateDisplay() {
    result.innerHTML = formatDisplay(current || "0");
}


// adicionar valor
function addValue(value) {
    const operators = ["+", "-", "×", "÷"];
    const lastChar = current.slice(-1);

    // não começa com operador (exceto "(")
    if (current === "" && operators.includes(value)) return;

    // evita operador duplicado
    if (operators.includes(value) && operators.includes(lastChar)) return;

    // vírgula duplicada
    if (value === ",") {
        let parts = current.split(/[+\-×÷()]/);
        let lastNumber = parts[parts.length - 1];
        if (lastNumber.includes(",")) return;
    }

    // 👇 TRATAMENTO DE PARÊNTESES

    // adiciona multiplicação automática: 5( → 5×(
    if (value === "(" && /\d|\)/.test(lastChar)) {
        current += "×(";
        updateDisplay();
        return;
    }

    // evita fechar parêntese errado
    if (value === ")") {
        let open = (current.match(/\(/g) || []).length;
        let close = (current.match(/\)/g) || []).length;

        if (open <= close) return; // não deixa fechar sem abrir
    }

    current += value;
    updateDisplay();
}

// limpar
function clearAll() {
    current = "";
    updateDisplay();
}

// apagar
function deleteLast() {
    current = current.slice(0, -1);
    updateDisplay();
}

// inverter sinal

function toggleSign() {
    if (!current) return;

    let match = current.match(/(\d+([.,]\d+)?)$/);

    if (!match) return;

    let number = match[0];
    let index = current.lastIndexOf(number);

    if (current[index - 1] === "-") {
        current = current.slice(0, index - 1) + current.slice(index);
    } else {
        current = current.slice(0, index) + "-" + number;
    }

    updateDisplay();
}

function handleParenthesis() {
    const lastChar = current.slice(-1);

    let open = (current.match(/\(/g) || []).length;
    let close = (current.match(/\)/g) || []).length;

    if (current === "" || "+-×÷(".includes(lastChar)) {
        current += "(";
    } else if (open > close) {
        current += ")";
    } else {
        current += "×(";
    }

    updateDisplay();
}

function formatDisplay(value) {
    return value
        .replace(/\(/g, '<span style="color:#00c853">(</span>')
        .replace(/\)/g, '<span style="color:#00c853">)</span>');
}

//  CORREÇÃO REAL DA PORCENTAGEM
function processPercentage(expr) {
    // 100+10% → 100+(100*0.1)
    expr = expr.replace(
        /(\d+(\.\d+)?)([+\-])(\d+(\.\d+)?)%/g,
        (_, base, __, op, val) => {
            return `${base}${op}(${base}*${val}/100)`;
        }
    );

    // 200*10% → 200*(10/100)
    expr = expr.replace(
        /(\d+(\.\d+)?)([\*\/])(\d+(\.\d+)?)%/g,
        (_, base, __, op, val) => {
            return `${base}${op}(${val}/100)`;
        }
    );

    // 50% → (50/100)
    expr = expr.replace(
        /(\d+(\.\d+)?)%/g,
        (_, val) => `(${val}/100)`
    );

    return expr;
}

// calcular
function calculate() {
    try {
        if (!current) return;

        let expression = current
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/,/g, ".");

        // remove operador no final
        expression = expression.replace(/[+\-*/]$/, "");

        // processa %
        expression = processPercentage(expression);

        // valida expressão
        if (!/^[0-9+\-*/().\s]+$/.test(expression)) throw "Erro";

        let resultValue = Function('"use strict"; return (' + expression + ')')();

        if (!Number.isFinite(resultValue)) throw "Erro";

        current = resultValue.toString().replace(".", ",");
        updateDisplay();

    } catch {
        current = "";
        result.innerText = "Erro";
    }
}

// eventos botões
buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const value = btn.innerText;

        if (value === "C") return clearAll();
        if (value === "=") return calculate();
        if (value === "+/-") return toggleSign();
        if (value === "( )") return handleParenthesis();

        addValue(value);
    });
});

// apagar
deleteBtn.addEventListener("click", deleteLast);

// teclado
document.addEventListener("keydown", (e) => {
    const key = e.key;

    if (!isNaN(key)) addValue(key);

    if (key === "+") addValue("+");
    if (key === "-") addValue("-");
    if (key === "*") addValue("×");
    if (key === "/") addValue("÷");

    if (key === "," || key === ".") addValue(",");

    if (key === "Enter") calculate();
    if (key === "Backspace") deleteLast();
    if (key === "Escape") clearAll();

    if (key === "(" || key === ")") addValue(key);
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => console.log("Service Worker registrado"))
    .catch(err => console.log("Erro:", err));
}