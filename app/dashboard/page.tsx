"use client"

import { useState, useEffect } from "react"
import { ExpenseCharts } from "@/components/expense-charts"
import { getExpenses } from "@/lib/expense-storage"
import { analyzeExpenses, getMonthlyTrends } from "@/lib/expense-analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, BarChart3, TrendingUp, PieChart } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [expenses, setExpenses] = useState([])
  const [analytics, setAnalytics] = useState({
    totalExpenses: 0,
    totalIncome: 0,
    netSavings: 0,
    categoryData: [],
  })
  const [monthlyTrends, setMonthlyTrends] = useState([])

  useEffect(() => {
    const loadedExpenses = getExpenses()
    setExpenses(loadedExpenses)
    const analyticsData = analyzeExpenses(loadedExpenses)
    setAnalytics(analyticsData)
    setMonthlyTrends(getMonthlyTrends(loadedExpenses))
  }, [])

  const savingsRate = analytics.totalIncome > 0 ? (analytics.netSavings / analytics.totalIncome) * 100 : 0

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
            <h1 className="text-4xl font-bold text-balance">Financial Dashboard</h1>
            <p className="text-muted-foreground text-pretty">Visualize your spending patterns and financial trends</p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${savingsRate >= 0 ? "text-accent" : "text-destructive"}`}>
                {savingsRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                {savingsRate >= 20 ? "Excellent!" : savingsRate >= 10 ? "Good progress" : "Room for improvement"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Category</CardTitle>
              <PieChart className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.categoryData[0]?.category || "N/A"}</div>
              <p className="text-xs text-muted-foreground">
                {analytics.categoryData[0] ? `$${analytics.categoryData[0].amount.toFixed(2)}` : "No data"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Categories</CardTitle>
              <BarChart3 className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.categoryData.length}</div>
              <p className="text-xs text-muted-foreground">Active spending categories</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <ExpenseCharts categoryData={analytics.categoryData} monthlyTrends={monthlyTrends} />
      </div>
    </div>
  )
}
