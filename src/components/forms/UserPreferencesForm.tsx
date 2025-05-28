
"use client";

import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox"; // Added
import { useToast } from "@/hooks/use-toast";
import type { UserPreferences } from "@/lib/types";
import { calculateDailyCalories, type CalorieCalculatorInputs } from "@/ai/flows/calculate-daily-calories";
import { AlertCircle, Calculator, Leaf, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertTitle } from "@/components/ui/alert";


const formSchema = z.object({
  dietaryRestrictions: z.string().min(2, "Please specify dietary restrictions (e.g., none, vegan, gluten-free)."),
  cuisinePreferences: z.string().min(2, "Please specify cuisine preferences (e.g., any, Italian, Mexican)."),
  budget: z.enum(["low", "medium", "high", "any"]),
  householdSize: z.coerce.number().min(1, "Household size must be at least 1.").max(10, "Household size cannot exceed 10."),
  
  numberOfDays: z.coerce.number().min(1, "Number of days must be at least 1.").max(7, "Plan duration cannot exceed 7 days."), // New
  mealsPerDay: z.coerce.number().min(1, "Meals per day must be at least 1.").max(6, "Meals per day cannot exceed 6."), // New
  includeWorkoutMeals: z.boolean().default(false).optional(), // New

  targetDailyCalories: z.coerce.number().positive("Target calories must be a positive number.").optional().nullable(),
  micronutrientPreferences: z.string().optional().nullable(),
  macronutrientTargets: z.string().optional().nullable(),
  allergies: z.string().optional().nullable(),

  age: z.coerce.number().min(1, "Age must be at least 1.").optional().nullable(),
  height: z.coerce.number().min(1, "Height in cm must be positive.").optional().nullable(),
  weight: z.coerce.number().min(1, "Weight in kg must be positive.").optional().nullable(),
  gender: z.enum(["male", "female", "other"]).optional().nullable(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "veryActive", "extraActive"]).optional().nullable(),
  goal: z.enum(["lose", "maintain", "gain"]).optional().nullable(),
  bodyFatPercentage: z.coerce.number().min(0).max(100, "Body fat % must be between 0 and 100.").optional().nullable(),
});

export function UserPreferencesForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculatorError, setCalculatorError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dietaryRestrictions: "",
      cuisinePreferences: "",
      budget: "medium",
      householdSize: 1,
      numberOfDays: 7, // Default
      mealsPerDay: 3, // Default
      includeWorkoutMeals: false, // Default
      targetDailyCalories: undefined,
      micronutrientPreferences: "",
      macronutrientTargets: "",
      allergies: "",
      age: undefined,
      height: undefined,
      weight: undefined,
      gender: undefined,
      activityLevel: undefined,
      goal: undefined,
      bodyFatPercentage: undefined,
    },
  });

  useEffect(() => {
    const storedPrefs = localStorage.getItem("userPreferences");
    if (storedPrefs) {
      try {
        const parsedPrefs = JSON.parse(storedPrefs) as UserPreferences;
        const prefsToSet: Partial<z.infer<typeof formSchema>> = {
          ...parsedPrefs,
          numberOfDays: parsedPrefs.numberOfDays || 7,
          mealsPerDay: parsedPrefs.mealsPerDay || 3,
          includeWorkoutMeals: parsedPrefs.includeWorkoutMeals || false,
          targetDailyCalories: parsedPrefs.targetDailyCalories ? Number(parsedPrefs.targetDailyCalories) : undefined,
          macronutrientTargets: parsedPrefs.macronutrientTargets || "",
          allergies: parsedPrefs.allergies || "",
          age: parsedPrefs.age ? Number(parsedPrefs.age) : undefined,
          height: parsedPrefs.height ? Number(parsedPrefs.height) : undefined,
          weight: parsedPrefs.weight ? Number(parsedPrefs.weight) : undefined,
          bodyFatPercentage: parsedPrefs.bodyFatPercentage ? Number(parsedPrefs.bodyFatPercentage) : undefined,
        };
        form.reset(prefsToSet);
      } catch (error) {
        console.error("Failed to parse user preferences from localStorage", error);
      }
    }
  }, [form]);


  async function handleCalculateCalories() {
    const { age, height, weight, gender, activityLevel, goal, bodyFatPercentage } = form.getValues();

    if (!age || !height || !weight || !gender || !activityLevel || !goal) {
      setCalculatorError("Please fill in all required fields for calculation: Age, Height, Weight, Gender, Activity Level, and Goal.");
      toast({
        title: "Missing Information",
        description: "Required fields for calorie calculation are missing.",
        variant: "destructive",
      });
      return;
    }
    setCalculatorError(null);
    setIsCalculating(true);
    try {
      const inputs: CalorieCalculatorInputs = {
        age,
        height,
        weight,
        gender,
        activityLevel,
        goal,
        bodyFatPercentage: bodyFatPercentage || undefined, 
      };
      const result = await calculateDailyCalories(inputs);
      if (result && typeof result.estimatedDailyCalories === 'number') {
        form.setValue("targetDailyCalories", Math.round(result.estimatedDailyCalories));
        toast({
          title: "Calories Calculated!",
          description: `Estimated daily calories: ${Math.round(result.estimatedDailyCalories)}. This has been updated in the form.`,
        });
      } else {
        throw new Error("Invalid response from calorie calculator.");
      }
    } catch (error) {
      console.error("Calorie calculation error:", error);
      setCalculatorError("Could not calculate calories. Please check your inputs or try again later.");
      toast({
        title: "Calculation Error",
        description: "Failed to calculate daily calories.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  }


  async function onSubmit(values: z.infer<typeof formSchema>) {
    const preferences: UserPreferences = {
        ...values,
        householdSize: Number(values.householdSize),
        numberOfDays: Number(values.numberOfDays),
        mealsPerDay: Number(values.mealsPerDay),
        includeWorkoutMeals: values.includeWorkoutMeals || false,
        targetDailyCalories: values.targetDailyCalories ? Number(values.targetDailyCalories) : undefined,
        micronutrientPreferences: values.micronutrientPreferences || undefined,
        macronutrientTargets: values.macronutrientTargets || undefined,
        allergies: values.allergies || undefined,
        age: values.age ? Number(values.age) : undefined,
        height: values.height ? Number(values.height) : undefined,
        weight: values.weight ? Number(values.weight) : undefined,
        gender: values.gender || undefined,
        activityLevel: values.activityLevel || undefined,
        goal: values.goal || undefined,
        bodyFatPercentage: values.bodyFatPercentage ? Number(values.bodyFatPercentage) : undefined,
    };
    
    try {
      localStorage.setItem("userPreferences", JSON.stringify(preferences));
      toast({
        title: "Preferences Saved",
        description: "Your meal preferences have been saved successfully.",
        action: <Leaf className="text-green-500"/>
      });
      router.push("/meal-plan");
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not save preferences. Please try again.",
        variant: "destructive",
      });
    }
  }
  
  const numberFieldOnChange = (field: any, e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    field.onChange(value === '' ? undefined : Number(value));
  };
  
  const optionalStringFieldOnChange = (field: any, e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    const value = e.target.value;
    field.onChange(value === '' ? undefined : value);
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="dietaryRestrictions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dietary Restrictions</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Vegan, Gluten-free, None" {...field} />
                  </FormControl>
                  <FormDescription>
                    List any dietary needs or restrictions.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="allergies"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Allergies</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Peanuts, Shellfish, Gluten" {...field} onChange={e => optionalStringFieldOnChange(field, e)} value={field.value ?? ''}/>
                  </FormControl>
                  <FormDescription>
                    List any food allergies. Separate multiple allergies with commas. Meals will strictly avoid these.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cuisinePreferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cuisine Preferences</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Italian, Mexican, Any" {...field} />
                  </FormControl>
                  <FormDescription>
                    What types of food do you enjoy?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekly Budget</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select budget" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="any">Any / Flexible</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="householdSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Household Size</FormLabel>
                    <FormControl>
                      <Input type="number" min="1" max="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Separator />

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Meal Plan Structure</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="numberOfDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Days in Plan</FormLabel>
                     <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value || 7)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select number of days" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[...Array(7)].map((_, i) => (
                          <SelectItem key={i + 1} value={String(i + 1)}>{i + 1} Day{i + 1 > 1 ? 's' : ''}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>How many days should the meal plan cover?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mealsPerDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meals Per Day</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value || 3)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select meals per day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[...Array(6)].map((_, i) => (
                          <SelectItem key={i + 1} value={String(i + 1)}>{i + 1} Meal{i + 1 > 1 ? 's' : ''}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>How many main meals per day?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="includeWorkoutMeals"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Include Pre & Post-Workout Meals?</FormLabel>
                    <FormDescription>
                      Check this if you&apos;d like dedicated pre-workout and post-workout meals in your plan.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Separator />

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Calorie & Nutrient Goals (Optional)</CardTitle>
            <CardDescription>
              Provide your target daily calories, macronutrient targets (e.g., high protein, 40P/30C/30F), and any specific micronutrients you're focusing on.
              Or, use our calculator below for calorie estimation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="targetDailyCalories"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Daily Calories</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 2000" {...field} onChange={e => numberFieldOnChange(field, e)} value={field.value ?? ''}/>
                  </FormControl>
                  <FormDescription>
                    Your desired daily caloric intake. Can be auto-filled by the calculator.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="macronutrientTargets"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Macronutrient Targets</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., High Protein, Low Carb or 40% Protein, 30% Carbs, 30% Fat" {...field} onChange={e => optionalStringFieldOnChange(field, e)} value={field.value ?? ''}/>
                  </FormControl>
                  <FormDescription>
                    Specify your desired macronutrient distribution or focus.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="micronutrientPreferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Micronutrient Preferences</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., High in Iron, Vitamin D, Omega-3" {...field} onChange={e => optionalStringFieldOnChange(field, e)} value={field.value ?? ''}/>
                  </FormControl>
                  <FormDescription>
                    List any specific vitamins or minerals you want to focus on.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Separator />
        
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Daily Calorie Calculator</CardTitle>
            <CardDescription>
              Fill this section to estimate your daily calorie needs. This will update the "Target Daily Calories" field above.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (Years)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 30" {...field} onChange={e => numberFieldOnChange(field, e)} value={field.value ?? ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (cm)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 175" {...field} onChange={e => numberFieldOnChange(field, e)} value={field.value ?? ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 70" {...field} onChange={e => numberFieldOnChange(field, e)} value={field.value ?? ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="activityLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select activity level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                      <SelectItem value="light">Lightly active (light exercise/sports 1-3 days/week)</SelectItem>
                      <SelectItem value="moderate">Moderately active (moderate exercise/sports 3-5 days/week)</SelectItem>
                      <SelectItem value="active">Active (hard exercise/sports 6-7 days a week)</SelectItem>
                      <SelectItem value="veryActive">Very active (very hard exercise/sports & physical job)</SelectItem>
                       <SelectItem value="extraActive">Extra active (very hard exercise/sports & physical job or 2x training)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Goal</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select goal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="lose">Lose Weight</SelectItem>
                        <SelectItem value="maintain">Maintain Weight</SelectItem>
                        <SelectItem value="gain">Gain Weight</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bodyFatPercentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body Fat % (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 15" {...field} onChange={e => numberFieldOnChange(field, e)} value={field.value ?? ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {calculatorError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <FormDescription>{calculatorError}</FormDescription>
              </Alert>
            )}
            <Button type="button" variant="outline" onClick={handleCalculateCalories} disabled={isCalculating} className="w-full sm:w-auto">
              {isCalculating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
              Calculate Estimated Calories
            </Button>
          </CardContent>
        </Card>
        
        <Separator />

        <Button type="submit" size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
          Save Preferences & Get Meal Plan
        </Button>
      </form>
    </Form>
  );
}
