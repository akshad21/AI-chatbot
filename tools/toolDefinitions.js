
export const toolDefinitions = [
  {
    name: "weather",
    description:
      "Get the current weather information for a specific city.",
    parameters: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "The name of the city.",
        },
      },
      required: ["city"],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "currency",
    description:
      "Convert an amount from one currency to another currency.",
    parameters: {
      type: "object",
      properties: {
        amount: {
          type: "number",
          description: "The amount of money to convert.",
        },
        from: {
          type: "string",
          description: "The source currency ISO code, e.g. USD.",
        },
        to: {
          type: "string",
          description: "The destination currency ISO code, e.g. INR.",
        },
      },
      required: ["amount", "from", "to"],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "crypto",
    description:
      "Get the current cryptocurrency price in USD and INR.",
    parameters: {
      type: "object",
      properties: {
        coin: {
          type: "string",
          description:
            "The cryptocurrency ID, for example bitcoin or ethereum.",
        },
      },
      required: ["coin"],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "recipe",
    description:
      "Find recipes based on ingredients, dish, diet, occasion, meal, or cuisine.",
    parameters: {
      type: "object",
      properties: {
        ingredients: {
          type: ["array", "null"],
          items: {
            type: "string",
          },
          description: "Ingredients available to the user.",
        },
        dish: {
          type: ["string", "null"],
          description: "The desired dish name.",
        },
        diet: {
          type: ["string", "null"],
          description:
            "Dietary requirement such as vegetarian, vegan, healthy, or high protein.",
        },
        occasion: {
          type: ["string", "null"],
          description:
            "Occasion such as Diwali, Ramadan, Christmas, etc.",
        },
        meal: {
          type: ["string", "null"],
          description:
            "Meal type such as breakfast, lunch, or dinner.",
        },
        cuisine: {
          type: ["string", "null"],
          description:
            "Cuisine type such as Indian, Italian, Chinese, etc.",
        },
      },
      required: [
        "ingredients",
        "dish",
        "diet",
        "occasion",
        "meal",
        "cuisine",
      ],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "email",
    description:
      "Generate a professional HTML marketing email for an event or occasion.",
    parameters: {
      type: "object",
      properties: {
        event: {
          type: "string",
          description:
            "The event or occasion for which the email should be generated.",
        },
      },
      required: ["event"],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "dsa_rag",
    description:
      "Search the DSA knowledge base and answer questions about data structures and algorithms.",
    parameters: {
      type: "object",
      properties: {
        question: {
          type: "string",
          description:
            "The DSA question that should be answered using the knowledge base.",
        },
      },
      required: ["question"],
      additionalProperties: false,
    },
    strict: true,
  },

  {
    name: "calculator",
    description:
      "Perform mathematical calculations and unit conversions. Use this tool when the user asks for arithmetic or temperature conversion. For Celsius to Fahrenheit conversion, use celsius_to_fahrenheit.",
    parameters: {
      type: "object",
      properties: {
        operation: {
          type: "string",
          description:
            "The mathematical operation to perform.",
          enum: [
            "add",
            "subtract",
            "multiply",
            "divide",
            "modulo",
            "power",
            "celsius_to_fahrenheit",
          ],
        },
        a: {
          type: "number",
          description: "First numeric value.",
        },
        b: {
          type: "number",
          description: "Second numeric value.",
        },
      },
      required: ["operation", "a", "b"],
      additionalProperties: false,
    },
    strict: true,
  },
];
