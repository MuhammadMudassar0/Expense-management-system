"use client"

import { useState, useEffect } from "react"
import { SavingsSuggestions } from "@/components/savings-suggestions"
import { BudgetTracker } from "@/components/budget-tracker"
import { getExpenses, getBudgets } from "@/lib/expense-storage"
import { generateSavingsSuggestions, analyzeExpenses } from "@/lib/expense-analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Brain, Target, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function AnalysisPage() {
  const [expenses, setExpenses] = useState([])
  const [budgets, setBudgets] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [analytics, setAnalytics] = useState({
    totalExpenses: 0,
    totalIncome: 0,
    netSavings: 0,
    categoryData: [],
  })

  useEffect(() => {
    const loadedExpenses = getExpenses()
    const loadedBudgets = getBudgets()

    setExpenses(loadedExpenses)
    setBudgets(loadedBudgets)

    const analyticsData = analyzeExpenses(loadedExpenses)
    setAnalytics(analyticsData)

    const suggestionsData = generateSavingsSuggestions(loadedExpenses, loadedBudgets)
    setSuggestions(suggestionsData)
  }, [])

  const averageMonthlyExpenses =
    analytics.totalExpenses /
    Math.max(1, new Set(expenses.map((exp) => new Date(exp.date).toISOString().slice(0, 7))).size)
  const topSpendingCategory = analytics.categoryData[0]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-balance">Expense Analysis</h1>
            <p className="text-muted-foreground text-pretty">
              Get personalized insights and recommendations to improve your financial health
            </p>
          </div>
        </div>

        {/* Analysis Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Average</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${averageMonthlyExpenses.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Average monthly expenses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Category</CardTitle>
              <Target className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topSpendingCategory?.category || "N/A"}</div>
              <p className="text-xs text-muted-foreground">
                {topSpendingCategory ? `${topSpendingCategory.percentage.toFixed(1)}% of spending` : "No data"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Suggestions</CardTitle>
              <Brain className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{suggestions.length}</div>
              <p className="text-xs text-muted-foreground">Personalized recommendations</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Budget Tracker */}
          <BudgetTracker expenses={expenses} />

          {/* Savings Suggestions */}
          <SavingsSuggestions suggestions={suggestions} />
        </div>
      </div>
    </div>
  )
}
