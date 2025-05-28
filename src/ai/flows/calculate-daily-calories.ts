'use server';
/**
 * @fileOverview A Genkit flow to calculate estimated daily caloric needs.
 *
 * - calculateDailyCalories - A function that calculates daily calories.
 * - CalculateDailyCaloriesInput - The input type for the function.
 * - CalculateDailyCaloriesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { CalorieCalculatorInputs, CalorieCalculatorOutput } from '@/lib/types';

const CalculateDailyCaloriesInputSchema = z.object({
  age: z.number().int().positive().describe('Age in years.'),
  height: z.number().positive().describe('Height in centimeters.'),
  weight: z.number().positive().describe('Weight in kilograms.'),
  gender: z.enum(['male', 'female', 'other']).describe('Gender of the user.'),
  activityLevel: z
    .enum(['sedentary', 'light', 'moderate', 'active', 'veryActive', 'extraActive'])
    .describe(
      'Activity level: sedentary, light, moderate, active, veryActive, extraActive.'
    ),
  goal: z.enum(['lose', 'maintain', 'gain']).describe('Weight goal: lose, maintain, gain.'),
  bodyFatPercentage: z.number().min(0).max(100).optional().describe('Body fat percentage (optional).'),
});
// Re-exporting under original names for consistency with lib/types.ts
export type {CalorieCalculatorInputs, CalorieCalculatorOutput};


export async function calculateDailyCalories(
  input: CalorieCalculatorInputs
): Promise<CalorieCalculatorOutput> {
  return calculateDailyCaloriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'calculateDailyCaloriesPrompt',
  input: {schema: CalculateDailyCaloriesInputSchema},
  output: {schema: z.object({ estimatedDailyCalories: z.number() }) },
  prompt: `You are a nutritional expert. Calculate the estimated daily caloric needs based on the following inputs.
Provide only the final estimated daily calories as a number in the 'estimatedDailyCalories' field of a JSON object.

Inputs:
Age: {{{age}}} years
Height: {{{height}}} cm
Weight: {{{weight}}} kg
Gender: {{{gender}}}
Activity Level: {{{activityLevel}}} (Values: sedentary, light, moderate, active, veryActive, extraActive)
Goal: {{{goal}}} (Values: lose, maintain, gain)
Body Fat Percentage (optional): {{#if bodyFatPercentage}}{{{bodyFatPercentage}}}%{{else}}Not provided{{/if}}

Calculation Steps:
1.  Calculate Basal Metabolic Rate (BMR).
    *   If Body Fat Percentage is provided and is a reasonable number (e.g., 5-50% for males, 10-60% for females), you may use the Katch-McArdle formula: BMR = 370 + (21.6 * Lean Body Mass in kg). Lean Body Mass (LBM) = Weight (kg) * (1 - (BodyFatPercentage / 100)).
    *   Otherwise, or if Body Fat Percentage is not reliable/provided, use the Mifflin-St Jeor formula:
        *   For Men: BMR = (10 * {{{weight}}}) + (6.25 * {{{height}}}) - (5 * {{{age}}}) + 5
        *   For Women: BMR = (10 * {{{weight}}}) + (6.25 * {{{height}}}) - (5 * {{{age}}}) - 161
        *   If gender is 'other', use the male formula as a default or make a reasonable estimation. Note if an estimation was made.
2.  Calculate Total Daily Energy Expenditure (TDEE) by multiplying BMR by an activity factor based on '{{{activityLevel}}}':
    *   sedentary (little or no exercise): BMR * 1.2
    *   light (light exercise/sports 1-3 days/week): BMR * 1.375
    *   moderate (moderate exercise/sports 3-5 days/week): BMR * 1.55
    *   active (hard exercise/sports 6-7 days a week): BMR * 1.725
    *   veryActive (very hard exercise/sports & physical job): BMR * 1.725 (Note: Using same as 'active' for simplicity, can be higher e.g. 1.9)
    *   extraActive (very hard exercise/sports & physical job or 2x training): BMR * 1.9
3.  Adjust TDEE based on the '{{{goal}}}':
    *   lose: TDEE - 500 calories. Ensure the result is not below a safe minimum (e.g., 1200 calories for women, 1500 for men). If it is, adjust to the safe minimum.
    *   maintain: TDEE
    *   gain: TDEE + 500 calories.

Return ONLY the final estimated daily calories as a number.
Example output: { "estimatedDailyCalories": 2350 }
Do not include any other text, explanation, or units in the output. Just the JSON with the number.
`,
});

const calculateDailyCaloriesFlow = ai.defineFlow(
  {
    name: 'calculateDailyCaloriesFlow',
    inputSchema: CalculateDailyCaloriesInputSchema,
    outputSchema: z.object({ estimatedDailyCalories: z.number() }),
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to get a response from the calorie calculation prompt.");
    }
    return output;
  }
);
