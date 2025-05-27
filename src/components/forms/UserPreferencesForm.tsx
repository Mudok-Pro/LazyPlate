"use client";

import * as z from "zod"; // Added this import
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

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
import { useToast } from "@/hooks/use-toast";
import type { UserPreferences } from "@/lib/types";
// import { saveUserPreferences } from "@/actions/userPreferencesActions"; // Server action (conceptual for now)

const formSchema = z.object({
  dietaryRestrictions: z.string().min(2, "Please specify dietary restrictions (e.g., none, vegan, gluten-free)."),
  cuisinePreferences: z.string().min(2, "Please specify cuisine preferences (e.g., any, Italian, Mexican)."),
  budget: z.enum(["low", "medium", "high", "any"]),
  householdSize: z.coerce.number().min(1, "Household size must be at least 1.").max(10, "Household size cannot exceed 10."),
  mealsPerWeek: z.coerce.number().min(1, "Meals per week must be at least 1.").max(21, "Meals per week cannot exceed 21 (3 meals/day)."),
});

export function UserPreferencesForm() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dietaryRestrictions: "",
      cuisinePreferences: "",
      budget: "medium",
      householdSize: 1,
      mealsPerWeek: 7,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const preferences: UserPreferences = values;
    
    // For demo: Save to localStorage directly from client-side
    // In a real app with server actions truly on the server, this would be an API call or DB interaction.
    try {
      localStorage.setItem("userPreferences", JSON.stringify(preferences));
      toast({
        title: "Preferences Saved",
        description: "Your meal preferences have been saved successfully.",
      });
      router.push("/meal-plan");
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not save preferences. Please try again.",
        variant: "destructive",
      });
    }

    // Conceptual Server Action call:
    // const result = await saveUserPreferences(preferences);
    // if (result.success) {
    //   localStorage.setItem("userPreferences", JSON.stringify(preferences)); // Still need this for client-side access
    //   toast({
    //     title: "Preferences Saved",
    //     description: "Your meal preferences have been saved successfully.",
    //   });
    //   router.push("/meal-plan");
    // } else {
    //   toast({
    //     title: "Error",
    //     description: result.error || "Could not save preferences. Please try again.",
    //     variant: "destructive",
    //   });
    // }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
        <FormField
          control={form.control}
          name="budget"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Weekly Budget</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your budget range" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="any">Any / Flexible</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Approximate budget for weekly groceries.
              </FormDescription>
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
              <FormDescription>
                Number of people to plan meals for.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="mealsPerWeek"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meals Per Week</FormLabel>
              <FormControl>
                <Input type="number" min="1" max="21" {...field} />
              </FormControl>
              <FormDescription>
                How many main meals (breakfast, lunch, dinner) to plan.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
          Save Preferences & Get Meal Plan
        </Button>
      </form>
    </Form>
  );
}
