// tools/cryptoTool.js

import axios from "axios";

export async function cryptoTool({ coin }) {
  if (!coin) {
    throw new Error("Cryptocurrency is required");
  }

  const response = await axios.get(
    "https://api.coingecko.com/api/v3/simple/price",
    {
      params: {
        ids: coin.toLowerCase(),
        vs_currencies: "usd,inr",
      },
    }
  );

  const coinData = response.data?.[coin.toLowerCase()];

  if (!coinData) {
    throw new Error(`Cryptocurrency "${coin}" was not found`);
  }

  return {
    coin: coin.toLowerCase(),
    usd: coinData.usd,
    inr: coinData.inr,
  };
}