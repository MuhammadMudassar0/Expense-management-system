"use client"

import { useState, useEffect } from "react"
import { SavingsGoals } from "@/components/savings-goals"
import { getExpenses, getSavingsGoals } from "@/lib/expense-storage"
import { analyzeExpenses } from "@/lib/expense-analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Target, TrendingUp, Calendar, DollarSign } from "lucide-react"
import Link from "next/link"

export default function GoalsPage() {
  const [expenses, setExpenses] = useState([])
  const [goals, setGoals] = useState([])
  const [analytics, setAnalytics] = useState({
    totalExpenses: 0,
    totalIncome: 0,
    netSavings: 0,
    categoryData: [],
  })

  useEffect(() => {
    const loadedExpenses = getExpenses()
    const loadedGoals = getSavingsGoals()

    setExpenses(loadedExpenses)
    setGoals(loadedGoals)
    setAnalytics(analyzeExpenses(loadedExpenses))
  }, [])

  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const completedGoals = goals.filter((goal) => goal.currentAmount >= goal.targetAmount).length
  const monthlyNeeded =
    goals.length > 0
      ? goals.reduce((sum, goal) => {
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount)
          const monthsLeft = Math.max(
            1,
            Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)),
          )
          return sum + remaining / monthsLeft
        }, 0)
      : 0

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
            <h1 className="text-4xl font-bold text-balance">Savings Goals</h1>
            <p className="text-muted-foreground text-pretty">
              Set and track your financial goals to build a better future
            </p>
          </div>
        </div>

        {/* Goals Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
              <Target className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{goals.length}</div>
              <p className="text-xs text-muted-foreground">Active savings goals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{completedGoals}</div>
              <p className="text-xs text-muted-foreground">Goals achieved</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Target</CardTitle>
              <DollarSign className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalGoalsValue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Combined goal value</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Needed</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${monthlyNeeded.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">To meet all deadlines</p>
            </CardContent>
          </Card>
        </div>

        {/* Savings Insights */}
        {analytics.netSavings > 0 && monthlyNeeded > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-balance">Savings Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Current Savings Rate</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Based on your income and expenses, you're saving ${analytics.netSavings.toFixed(2)} per month.
                  </p>
                  {analytics.netSavings >= monthlyNeeded ? (
                    <p className="text-sm text-accent font-medium">
                      Great! You're saving enough to meet all your goals on time.
                    </p>
                  ) : (
                    <p className="text-sm text-destructive font-medium">
                      You need to save an additional ${(monthlyNeeded - analytics.netSavings).toFixed(2)} per month to
                      meet all goals.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Recommendations</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Consider automating your savings transfers</li>
                    <li>• Review your top spending categories for potential cuts</li>
                    <li>• Set up separate accounts for each goal</li>
                    <li>• Celebrate milestones to stay motivated</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Savings Goals Component */}
        <SavingsGoals />
      </div>
    </div>
  )
}
