export const toolDefinitions = [
  {
    name: "weather",
    description:
      "Get the current weather information for a specific city.",
    parameters: {
      type: "OBJECT",
      properties: {
        city: {
          type: "STRING",
          description: "The name of the city.",
        },
      },
      required: ["city"],
    },
  },

  {
    name: "currency",
    description:
      "Convert an amount from one currency to another currency.",
    parameters: {
      type: "OBJECT",
      properties: {
        amount: {
          type: "NUMBER",
          description: "The amount of money to convert.",
        },
        from: {
          type: "STRING",
          description: "The source currency ISO code, e.g. USD.",
        },
        to: {
          type: "STRING",
          description: "The destination currency ISO code, e.g. INR.",
        },
      },
      required: ["amount", "from", "to"],
    },
  },

  {
    name: "crypto",
    description:
      "Get the current cryptocurrency price in USD and INR.",
    parameters: {
      type: "OBJECT",
      properties: {
        coin: {
          type: "STRING",
          description:
            "The cryptocurrency ID, for example bitcoin or ethereum.",
        },
      },
      required: ["coin"],
    },
  },

  {
    name: "recipe",
    description:
      "Find recipes based on ingredients, dish, diet, occasion, meal, or cuisine.",
    parameters: {
      type: "OBJECT",
      properties: {
        ingredients: {
          type: "ARRAY",
          items: {
            type: "STRING",
          },
          description: "Ingredients available to the user.",
        },

        dish: {
          type: "STRING",
          description: "The desired dish name.",
        },

        diet: {
          type: "STRING",
          description:
            "Dietary requirement such as vegetarian, vegan, healthy, or high protein.",
        },

        occasion: {
          type: "STRING",
          description:
            "Occasion such as Diwali, Ramadan, Christmas, etc.",
        },

        meal: {
          type: "STRING",
          description:
            "Meal type such as breakfast, lunch, or dinner.",
        },

        cuisine: {
          type: "STRING",
          description:
            "Cuisine type such as Indian, Italian, Chinese, etc.",
        },
      },
    },
  },

  {
    name: "email",
    description:
      "Generate a professional HTML marketing email for an event or occasion.",
    parameters: {
      type: "OBJECT",
      properties: {
        event: {
          type: "STRING",
          description:
            "The event or occasion for which the email should be generated.",
        },
      },
      required: ["event"],
    },
  },

  {
    name: "dsa_rag",
    description:
      "Search the DSA knowledge base and answer questions about data structures and algorithms.",
    parameters: {
      type: "OBJECT",
      properties: {
        question: {
          type: "STRING",
          description:
            "The DSA question that should be answered using the knowledge base.",
        },
      },
      required: ["question"],
    },
  },

{
  name: "calculator",
  description:
    "Perform mathematical calculations and unit conversions. Use this tool when the user asks for arithmetic or temperature conversion. For Celsius to Fahrenheit conversion, use celsius_to_fahrenheit.",

  parameters: {
    type: "OBJECT",

    properties: {
      operation: {
        type: "STRING",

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
        type: "NUMBER",
        description: "First numeric value.",
      },

      b: {
        type: "NUMBER",
        description: "Second numeric value.",
      },
    },

    required: ["operation", "a", "b"],
  },
}

];