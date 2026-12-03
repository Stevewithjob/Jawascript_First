
const display = document.querySelector(".display span");
const buttons = document.querySelectorAll("button");

let currentNumber = "0";
let firstNumber = null;
let operator = null;
let startNewNumber = false;
let secondNumberReady = false;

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
    if (op === "*" || op === "×") return a * b;
    if (op === "÷") return b === 0 ? NaN : a / b;
    return b;
}

buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        const value = button.textContent.trim();

        // Číslice
        if (/^[0-9]$/.test(value)) {
            if (currentNumber === "Chyba" || startNewNumber) {
                currentNumber = value;
                startNewNumber = false;
            } else if (currentNumber === "0") {
                currentNumber = value;
            } else {
                currentNumber += value;
            }

            if (operator !== null) {
                secondNumberReady = true;
            }
        }

        // Desetinná čárka
        else if (value === ",") {
            if (currentNumber === "Chyba" || startNewNumber) {
                currentNumber = "0";
                startNewNumber = false;
            }

            if (!currentNumber.includes(".")) {
                currentNumber += ".";
            }

            if (operator !== null) {
                secondNumberReady = true;
            }
        }

        // Základní operace
        else if (["+", "-", "*", "×", "÷"].includes(value)) {
            if (currentNumber === "Chyba") return;

            if (operator !== null && secondNumberReady) {
                currentNumber = formatNumber(
                    calculate(
                        firstNumber,
                        Number(currentNumber),
                        operator
                    )
                );
            }

            firstNumber = Number(currentNumber);
            operator = value;
            secondNumberReady = false;
            startNewNumber = true;
        }

        // Rovná se
        else if (value === "=") {
            if (operator !== null && secondNumberReady) {
                currentNumber = formatNumber(
                    calculate(
                        firstNumber,
                        Number(currentNumber),
                        operator
                    )
                );

                firstNumber = null;
                operator = null;
                secondNumberReady = false;
                startNewNumber = true;
            }
        }

        // Odmocnina, druhá mocnina, převrácená hodnota, procenta, znaménko
        else if (["x²", "²√x", "¹/x", "%", "+/−"].includes(value)) {
            if (currentNumber === "Chyba") return;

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

            // Další číslice začne nové číslo místo připojení k výsledku.
            startNewNumber = true;

            // Zachová čekající operaci, například 12 + √9 = 15.
            if (operator !== null) {
                secondNumberReady = true;
            }
        }

        // CE – vymaže aktuální číslo
        else if (value === "CE") {
            currentNumber = "0";
            startNewNumber = false;

            if (operator !== null) {
                secondNumberReady = true;
            }
        }

        // C – vymaže vše
        else if (value === "C") {
            currentNumber = "0";
            firstNumber = null;
            operator = null;
            secondNumberReady = false;
            startNewNumber = false;
        }

        // Backspace
        else if (value === "⌫") {
            if (currentNumber !== "Chyba" && !startNewNumber) {
                currentNumber =
                    currentNumber.slice(0, -1) || "0";

                if (operator !== null) {
                    secondNumberReady = true;
                }
            }
        }

        updateDisplay();
    });
});

updateDisplay();
