"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingBasket } from "lucide-react";

interface GroceryListDisplayProps {
  groceryList: string;
}

export function GroceryListDisplay({ groceryList }: GroceryListDisplayProps) {
  // Attempt to parse and format the grocery list if it's structured
  // For simplicity, we'll split by common delimiters and group if possible.
  // A more robust solution would depend on a consistent AI output format.
  const formattedList = groceryList
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary flex items-center gap-2">
          <ShoppingBasket className="w-6 h-6" /> Grocery List
        </CardTitle>
        <CardDescription>Your optimized shopping list for the week.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 w-full rounded-md border p-4 bg-card/30">
          {formattedList.length > 0 ? (
            <ul className="space-y-2">
              {formattedList.map((item, index) => {
                // Simple check for category headers (e.g., "Fruits:", "Vegetables:")
                const isCategory = item.endsWith(':') && !item.includes(',');
                return (
                  <li key={index} className={`text-foreground/90 ${isCategory ? 'font-semibold text-accent mt-3 text-lg' : 'ml-4 list-disc list-inside'}`}>
                    {item}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-muted-foreground">Your grocery list will appear here once your meal plan is generated.</p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
