// tools/currencyTool.js

import axios from "axios";

export async function currencyTool({ amount, from, to }) {
  if (amount === undefined || amount === null) {
    throw new Error("Amount is required");
  }

  if (!from || !to) {
    throw new Error("Both from and to currencies are required");
  }

  const response = await axios.get(
    `https://open.er-api.com/v6/latest/${from.toUpperCase()}`
  );

  const rates = response.data?.rates;

  if (!rates || !rates[to.toUpperCase()]) {
    throw new Error(
      `Exchange rate not available for ${from.toUpperCase()} to ${to.toUpperCase()}`
    );
  }

  const rate = rates[to.toUpperCase()];
  const converted = Number(amount) * rate;

  return {
    amount: Number(amount),
    from: from.toUpperCase(),
    to: to.toUpperCase(),
    exchangeRate: rate,
    convertedAmount: Number(converted.toFixed(2)),
  };
}