
const display = document.querySelector(".display span");
const buttons = document.querySelectorAll("button");

let currentNumber = "0";
let firstNumber = null;
let operator = null;
let waitingForNumber = false;

function updateDisplay() {
    display.textContent = currentNumber.replace(".", ",");
}

function formatNumber(number) {
    if (!Number.isFinite(number)) return "Chyba";
    return String(Number(number.toPrecision(12)));
}

function calculate(a, b, op) {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "÷") return b === 0 ? NaN : a / b;
}

buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.textContent.trim();

        // Čísla
        if (/^[0-9]$/.test(value)) {
            if (currentNumber === "Chyba" || waitingForNumber) {
                currentNumber = value;
                waitingForNumber = false;
            } else if (currentNumber === "0") {
                currentNumber = value;
            } else {
                currentNumber += value;
            }
        }

        // Desetinná čárka
        else if (value === ",") {
            if (waitingForNumber || currentNumber === "Chyba") {
                currentNumber = "0";
                waitingForNumber = false;
            }

            if (!currentNumber.includes(".")) {
                currentNumber += ".";
            }
        }

        // Základní operátory
        else if (["+", "-", "*", "÷"].includes(value)) {
            if (operator !== null && !waitingForNumber) {
                const result = calculate(
                    firstNumber,
                    Number(currentNumber),
                    operator
                );

                currentNumber = formatNumber(result);
            }

            firstNumber = Number(currentNumber);
            operator = value;
            waitingForNumber = true;
        }

        // Rovná se
        else if (value === "=") {
            if (operator !== null && !waitingForNumber) {
                currentNumber = formatNumber(
                    calculate(
                        firstNumber,
                        Number(currentNumber),
                        operator
                    )
                );

                firstNumber = null;
                operator = null;
                waitingForNumber = true;
            }
        }

        // Speciální funkce
        else if (["x²", "²√x", "¹/x", "%", "+/−"].includes(value)) {
            const number = Number(currentNumber);
            let result = number;

            if (value === "x²") {
                result = number * number;
            } else if (value === "²√x") {
                result = number < 0 ? NaN : Math.sqrt(number);
            } else if (value === "¹/x") {
                result = number === 0 ? NaN : 1 / number;
            } else if (value === "%") {
                result = number / 100;
            } else if (value === "+/−") {
                result = -number;
            }

            currentNumber = formatNumber(result);

            // Zachováme operátor i první číslo.
            // Číslo po speciální funkci už je upravené.
            waitingForNumber = false;
        }

        // CE
        else if (value === "CE") {
            currentNumber = "0";
            waitingForNumber = false;
        }

        // C
        else if (value === "C") {
            currentNumber = "0";
            firstNumber = null;
            operator = null;
            waitingForNumber = false;
        }

        // Backspace
        else if (value === "⌫") {
            if (!waitingForNumber && currentNumber !== "Chyba") {
                currentNumber = currentNumber.slice(0, -1) || "0";
            }
        }

        updateDisplay();
    });
});

updateDisplay();
