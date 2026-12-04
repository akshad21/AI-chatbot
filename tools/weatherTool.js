// tools/weatherTool.js

import axios from "axios";

export async function weatherTool({ city }) {
  if (!city) {
    throw new Error("City is required");
  }

  const response = await axios.get(
    "https://api.openweathermap.org/data/2.5/weather",
    {
      params: {
        q: city,
        appid: process.env.OPENWEATHER_API_KEY,
        units: "metric",
      },
    }
  );

  const weather = response.data;
const result = {
  city: weather.name,
  country: weather.sys?.country,
  temperature: weather.main?.temp,
  temperatureUnit: "°C",
  feelsLike: weather.main?.feels_like,
  condition: weather.weather?.[0]?.description,
  humidity: weather.main?.humidity,
  humidityUnit: "%",
  windSpeed: weather.wind?.speed,
  windSpeedUnit: "m/s",
};

console.log("🌤️ WEATHER TOOL RESULT:",JSON.stringify(result, null, 2));

return result;

}