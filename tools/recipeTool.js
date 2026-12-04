// tools/recipeTool.js

import axios from "axios";

export async function recipeTool({
  ingredients,
  dish,
  diet,
  occasion,
  meal,
  cuisine,
}) {
  const response = await axios.get(
    "https://dummyjson.com/recipes"
  );

  const recipes = response.data?.recipes || [];

  let filteredRecipes = recipes;

  // Filter by ingredients
  if (ingredients?.length) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      ingredients.every((ingredient) =>
        recipe.ingredients?.some((item) =>
          item
            .toLowerCase()
            .includes(ingredient.toLowerCase())
        )
      )
    );
  }

  // Filter by dish
  if (dish) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      recipe.name
        ?.toLowerCase()
        .includes(dish.toLowerCase())
    );
  }

  // Filter by occasion / meal
  if (occasion) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      recipe.mealType?.some((mealType) =>
        mealType
          .toLowerCase()
          .includes(occasion.toLowerCase())
      )
    );
  }

  // Filter by meal
  if (meal) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      recipe.mealType?.some((mealType) =>
        mealType
          .toLowerCase()
          .includes(meal.toLowerCase())
      )
    );
  }

  // Filter by cuisine
  if (cuisine) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      recipe.cuisine
        ?.toLowerCase()
        .includes(cuisine.toLowerCase())
    );
  }

  // Filter by diet
  if (diet) {
    const normalizedDiet = diet.toLowerCase();

    filteredRecipes = filteredRecipes.filter((recipe) => {
      if (normalizedDiet.includes("vegetarian")) {
        return recipe.tags?.some(
          (tag) => tag.toLowerCase() === "vegetarian"
        );
      }

      if (normalizedDiet.includes("vegan")) {
        return recipe.tags?.some(
          (tag) => tag.toLowerCase() === "vegan"
        );
      }

      if (normalizedDiet.includes("healthy")) {
        return recipe.caloriesPerServing <= 500;
      }

      if (normalizedDiet.includes("high protein")) {
        return recipe.proteinPerServing >= 20;
      }

      return true;
    });
  }

  if (!filteredRecipes.length) {
    return {
      found: false,
      message: "No matching recipes were found.",
      recipes: [],
    };
  }

  // Return multiple recipes instead of only the first one.
  const selectedRecipes = filteredRecipes.slice(0, 5);

  return {
    found: true,
    count: selectedRecipes.length,
    recipes: selectedRecipes.map((recipe) => ({
      id: recipe.id,
      name: recipe.name,
      cuisine: recipe.cuisine,
      mealType: recipe.mealType,
      difficulty: recipe.difficulty,
      caloriesPerServing: recipe.caloriesPerServing,
      prepTimeMinutes: recipe.prepTimeMinutes,
      cookTimeMinutes: recipe.cookTimeMinutes,
      servings: recipe.servings,
      ingredients: recipe.ingredients,
      instructions: recipe.instructions,
      tags: recipe.tags,
    })),
  };
}