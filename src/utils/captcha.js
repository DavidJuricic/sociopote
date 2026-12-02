exports.generate = () => {
    const number1 = Math.floor(Math.random() * 9) + 1
    const number2 = Math.floor(Math.random() * 9) + 1
    const operators = ["+", "-", "*"];
    const operator = operators[Math.floor(Math.random() * operators.length)]
    const operationString = number1.toString() + " " + operator + " " + number2.toString()
    return operationString
}
exports.check = (operationString, attempt) => {
    const number1 = parseInt(operationString[0])
    const number2 = parseInt(operationString[4])
    const operator = operationString[2]
    const result = (operator === "+") ? (number1 + number2) : (operator === "-") ? (number1 - number2) : (number1 * number2);
    return result === parseInt(attempt)
}
