// tools/index.js

import { weatherTool } from "./weatherTool";
import { currencyTool } from "./currencyTool";
import { cryptoTool } from "./cryptoTool";
import { recipeTool } from "./recipeTool";
import { emailTool } from "./emailTool";
import { dsaRagTool } from "./dsaRagTool";
import { calculatorTool } from "./calculatorTool";

export const tools = {
  weather: weatherTool,
  currency: currencyTool,
  crypto: cryptoTool,
  recipe: recipeTool,
  email: emailTool,
  dsa_rag: dsaRagTool,
  calculator: calculatorTool,
};