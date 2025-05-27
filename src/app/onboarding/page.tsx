import { UserPreferencesForm } from "@/components/forms/UserPreferencesForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OnboardingPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Welcome to LazyPlate!</CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            Let's personalize your meal planning experience. Tell us a bit about your preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserPreferencesForm />
        </CardContent>
      </Card>
    </div>
  );
}
