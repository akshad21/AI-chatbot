export function calculatorTool({ operation, a, b }) {
  if (!operation) {
    throw new Error("Operation is required");
  }

  if (typeof a !== "number") {
    throw new Error("a must be a number");
  }

  let result;

  switch (operation) {
    case "add":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }
      result = a + b;
      break;

    case "subtract":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }
      result = a - b;
      break;

    case "multiply":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }
      result = a * b;
      break;

    case "divide":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }

      if (b === 0) {
        throw new Error("Cannot divide by zero");
      }

      result = a / b;
      break;

    case "modulo":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }

      if (b === 0) {
        throw new Error("Cannot perform modulo by zero");
      }

      result = a % b;
      break;

    case "power":
      if (typeof b !== "number") {
        throw new Error("b is required");
      }

      result = Math.pow(a, b);
      break;

    case "celsius_to_fahrenheit":
      result = (a * 9) / 5 + 32;
      break;

    default:
      throw new Error(
        `Unsupported operation: ${operation}`
      );
  }

  return {
    operation,
    input: a,
    secondInput: b ?? null,
    result: Number(result.toFixed(3)),
  };
}