
// src/ai/flows/provide-recipe-instructions.ts
'use server';
/**
 * @fileOverview AI agent that provides simple and easy-to-follow recipes for each meal in the plan, including preparation and cooking times, and estimated nutritional information.
 *
 * - provideRecipeInstructions - A function that handles the recipe instruction generation process.
 * - ProvideRecipeInstructionsInput - The input type for the provideRecipeInstructions function.
 * - ProvideRecipeInstructionsOutput - The return type for the provideRecipeInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideRecipeInstructionsInputSchema = z.object({
  mealName: z.string().describe('The name of the meal for which to generate instructions. This may include multiple components (e.g., "Grilled Salmon with Roasted Asparagus").'),
  mealType: z.string().describe('The type of the meal (e.g., "Meal 1", "Pre-workout Meal", "Snack"). This provides context for the recipe style.'),
  ingredients: z.string().describe('A comma separated list of ingredients required for the meal.'),
  cuisine: z.string().describe('The cuisine of the meal.'),
});
export type ProvideRecipeInstructionsInput = z.infer<
  typeof ProvideRecipeInstructionsInputSchema
>;

const ProvideRecipeInstructionsOutputSchema = z.object({
  recipeName: z.string().describe('The name of the recipe (should match the input mealName).'),
  prepTime: z.string().describe('The preparation time for the recipe (e.g., "15 minutes").'),
  cookTime: z.string().describe('The cooking time for the recipe (e.g., "20 minutes").'),
  instructions: z
    .string()
    .describe('Simple, easy-to-follow, numbered instructions for preparing the ENTIRE meal, with each step on a new line. If the meal has multiple components (e.g., a main dish and a side), provide clear, separate instructions for each component, possibly using subheadings like "For the [Component Name]:".'),
  estimatedCalories: z.number().optional().describe('An estimated calorie count for the meal.'),
  estimatedMacronutrients: z.string().optional().describe('Estimated macronutrients for the meal (e.g., "P: 30g, C: 50g, F: 15g" or "Protein: 30g, Carbs: 50g, Fat: 15g").')
});
export type ProvideRecipeInstructionsOutput = z.infer<
  typeof ProvideRecipeInstructionsOutputSchema
>;

export async function provideRecipeInstructions(
  input: ProvideRecipeInstructionsInput
): Promise<ProvideRecipeInstructionsOutput> {
  return provideRecipeInstructionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideRecipeInstructionsPrompt',
  input: {schema: ProvideRecipeInstructionsInputSchema},
  output: {schema: ProvideRecipeInstructionsOutputSchema},
  prompt: `You are a recipe generation expert. You take a meal name, its type (e.g., "Meal 1", "Pre-workout Meal"), a list of ingredients, and the cuisine of the meal, then return a clear, easy-to-follow recipe with preparation and cooking times.

Meal Name: {{{mealName}}}
Meal Type: {{{mealType}}}
Ingredients: {{{ingredients}}}
Cuisine: {{{cuisine}}}

IMPORTANT INSTRUCTIONS FOR RECIPE GENERATION:
1.  **Completeness**: The instructions MUST cover ALL components mentioned in the '{{{mealName}}}'. For example, if the meal is "Chicken Stir-fry with Rice", provide instructions for both the stir-fry AND cooking the rice. If a component is very simple (e.g., "serve with a slice of bread"), explicitly state that.
2.  **Multi-Component Meals**: If '{{{mealName}}}' consists of multiple distinct parts (e.g., "Grilled Salmon" and "Quinoa Salad"), structure the instructions clearly. Use subheadings for each component (e.g., "For the Grilled Salmon:", "For the Quinoa Salad:"). Under each subheading, provide numbered steps for that specific component.
3.  **Formatting**:
    *   All instructions MUST be a numbered list (e.g., "1. First step.", "2. Second step.", etc.).
    *   Each step MUST start on a new line.
    *   Ensure steps are clear, concise, and comprehensive, suitable for an adult home cook. Each step should be actionable and easy to understand.
4.  **Contextual Adjustments**:
    *   If the Meal Type is "Pre-workout Meal" or "Post-workout Meal", aim for recipes that are generally quicker to prepare or simpler.
    *   For "Snack" type meals, keep recipes very simple or suggest ready-to-eat options if applicable.

Nutritional Information:
Provide an estimated calorie count for the meal (as a number) and an approximation of its macronutrient content (e.g., "Protein: 30g, Carbs: 50g, Fat: 15g"). These are estimates.

Respond with a recipe, prep time, cook time, estimated calories, and estimated macronutrients in the format specified by the schema. Ensure the 'recipeName' in the output matches the input '{{{mealName}}}'.
The 'instructions' field in your JSON output should contain the fully formatted, numbered list of steps as a single string, with newlines separating each step and component.`,
});

const provideRecipeInstructionsFlow = ai.defineFlow(
  {
    name: 'provideRecipeInstructionsFlow',
    inputSchema: ProvideRecipeInstructionsInputSchema,
    outputSchema: ProvideRecipeInstructionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output || !output.instructions) {
        // Log the problematic output for debugging
        console.error("AI did not return valid recipe instructions. Input:", input, "Output:", output);
        throw new Error("AI did not return valid recipe instructions. Missing 'instructions' field.");
    }
    // Basic check for instruction format (starts with a number and a dot)
    if (!/^\s*1\.\s/.test(output.instructions) && output.instructions.toLowerCase() !== "no recipe needed" && output.instructions.toLowerCase() !== "ready to eat") {
        console.warn("AI returned instructions that might not be correctly formatted (doesn't start with '1.'). Output instructions:", output.instructions);
        // Consider if you want to throw an error here or try to re-prompt, or let it pass.
        // For now, letting it pass but logging a warning.
    }
    return output;
  }
);

