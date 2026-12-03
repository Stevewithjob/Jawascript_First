
const display = document.querySelector(".display span");
const buttons = document.querySelectorAll("button");

let currentNumber = "0";
let firstNumber = null;
let operator = null;
let newNumber = false;

function updateDisplay() {
    display.textContent = currentNumber.replace(".", ",");
}

function calculate(a, b, op) {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "÷") {
        return b !== 0 ? a / b : "Chyba";
    }
}

buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.textContent.trim();

        // Čísla
        if ("0123456789".includes(value) && value !== "") {
            if (currentNumber === "0" || newNumber) {
                currentNumber = value;
                newNumber = false;
            } else {
                currentNumber += value;
            }
        }

        // Desetinná čárka
        else if (value === ",") {
            if (newNumber) {
                currentNumber = "0";
                newNumber = false;
            }

            if (!currentNumber.includes(".")) {
                currentNumber += ".";
            }
        }

        // Operátory
        else if (["+", "-", "*", "÷"].includes(value)) {
            if (operator !== null && !newNumber) {
                currentNumber = String(
                    calculate(
                        firstNumber,
                        Number(currentNumber),
                        operator
                    )
                );
            }

            firstNumber = Number(currentNumber);
            operator = value;
            newNumber = true;
        }

        // Výsledek
        else if (value === "=") {
            if (operator !== null && !newNumber) {
                currentNumber = String(
                    calculate(
                        firstNumber,
                        Number(currentNumber),
                        operator
                    )
                );

                operator = null;
                firstNumber = null;
                newNumber = true;
            }
        }

        // CE
        else if (value === "CE") {
            currentNumber = "0";
        }

        // C
        else if (value === "C") {
            currentNumber = "0";
            firstNumber = null;
            operator = null;
            newNumber = false;
        }

        // Smazání poslední číslice
        else if (value === "⌫") {
            if (!newNumber) {
                currentNumber =
                    currentNumber.slice(0, -1) || "0";
            }
        }

        // Změna znaménka
        else if (value === "+/−") {
            currentNumber = String(-Number(currentNumber));
        }

        // Procenta
        else if (value === "%") {
            currentNumber = String(Number(currentNumber) / 100);
        }

        // Druhá mocnina
        else if (value === "x²") {
            currentNumber = String(Number(currentNumber) ** 2);
            newNumber = true;
        }

        // Odmocnina
        else if (value === "²√x") {
            currentNumber = Number(currentNumber) >= 0
                ? String(Math.sqrt(Number(currentNumber)))
                : "Chyba";

            newNumber = true;
        }

        // Převrácená hodnota
        else if (value === "¹/x") {
            currentNumber = Number(currentNumber) !== 0
                ? String(1 / Number(currentNumber))
                : "Chyba";

            newNumber = true;
        }

        // Ošetření dělení nulou a dalších chyb
        if (currentNumber === "Infinity" ||
            currentNumber === "NaN" ||
            currentNumber === "-Infinity") {
            currentNumber = "Chyba";
        }

        updateDisplay();
    });
});

updateDisplay();
