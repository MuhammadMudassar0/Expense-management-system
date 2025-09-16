"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { SavingsSuggestion } from "@/lib/expense-analytics"
import { Lightbulb, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react"

interface SavingsSuggestionsProps {
  suggestions: SavingsSuggestion[]
}

export function SavingsSuggestions({ suggestions }: SavingsSuggestionsProps) {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      case "medium":
        return <TrendingDown className="h-4 w-4" />
      case "low":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Lightbulb className="h-4 w-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "outline"
    }
  }

  if (suggestions.length === 0) {
    return (
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-balance">
            <Lightbulb className="h-5 w-5 text-accent" />
            Savings Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Great job!</p>
            <p className="text-sm">
              No immediate savings suggestions. Keep tracking your expenses for personalized insights.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalPotentialSavings = suggestions.reduce((sum, suggestion) => sum + suggestion.potentialSavings, 0)

  return (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-balance">
          <Lightbulb className="h-5 w-5 text-accent" />
          Savings Suggestions
        </CardTitle>
        {totalPotentialSavings > 0 && (
          <Alert className="bg-primary/5 border-primary/20">
            <TrendingDown className="h-4 w-4" />
            <AlertDescription>
              You could potentially save <strong>PKR {totalPotentialSavings.toFixed(2)}</strong> by following these
              suggestions.
            </AlertDescription>
          </Alert>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="border rounded-lg p-4 hover:bg-primary/5 hover:border-primary/20 transition-all duration-200 hover:shadow-md group"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  {getPriorityIcon(suggestion.priority)}
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors duration-200">
                    {suggestion.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={getPriorityColor(suggestion.priority) as any} className="text-xs">
                    {suggestion.priority}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    PKR {suggestion.potentialSavings.toFixed(2)}
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-3 text-pretty">{suggestion.description}</p>

              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  {suggestion.category}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs bg-transparent hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
                >
                  Learn More
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
