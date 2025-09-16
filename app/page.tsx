"use client"

import { useState, useEffect } from "react"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseList } from "@/components/expense-list"
import { UserWelcome } from "@/components/user-welcome"
import { SavingsSuggestions } from "@/components/savings-suggestions"
import { getExpenses, getBudgets, type Expense } from "@/lib/expense-storage"
import { analyzeExpenses, generateSavingsSuggestions } from "@/lib/expense-analytics"
import { getUser, type User } from "@/lib/user-storage"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, PiggyBank, BarChart3, Brain, Target, Sparkles, Receipt } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [analytics, setAnalytics] = useState({
    totalExpenses: 0,
    totalIncome: 0,
    netSavings: 0,
    categoryData: [],
  })

  useEffect(() => {
    const existingUser = getUser()
    setUser(existingUser)

    const loadedExpenses = getExpenses()
    setExpenses(loadedExpenses)
    setAnalytics(analyzeExpenses(loadedExpenses))
  }, [])

  const handleExpenseAdded = (expense: Expense) => {
    const updatedExpenses = [...expenses, expense]
    setExpenses(updatedExpenses)
    setAnalytics(analyzeExpenses(updatedExpenses))
  }

  const handleExpenseDeleted = (id: string) => {
    const updatedExpenses = expenses.filter((exp) => exp.id !== id)
    setExpenses(updatedExpenses)
    setAnalytics(analyzeExpenses(updatedExpenses))
  }

  const budgets = getBudgets()
  const suggestions = generateSavingsSuggestions(expenses, budgets)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <UserWelcome onUserSet={setUser} />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-12">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-5xl font-bold text-balance bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Expense Manager
              </h1>
            </div>
            <p className="text-lg text-muted-foreground text-pretty max-w-2xl leading-relaxed">
              Take control of your finances with intelligent tracking, insightful analytics, and personalized
              recommendations to achieve your financial goals.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="h-11 px-6 bg-card hover:bg-primary/5 hover:border-primary/30 border-border/50 shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link href="/analysis">
              <Button
                variant="outline"
                className="h-11 px-6 bg-card hover:bg-primary/5 hover:border-primary/30 border-border/50 shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105"
              >
                <Brain className="h-4 w-4 mr-2" />
                Analysis
              </Button>
            </Link>
            <Link href="/goals">
              <Button className="h-11 px-6 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-primary/40 hover:scale-105">
                <Target className="h-4 w-4 mr-2" />
                Goals
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="relative overflow-hidden bg-gradient-to-br from-card to-card/50 border-border/50 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 animate-fade-in group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent group-hover:from-primary/10 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Total Income</CardTitle>
              <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors duration-200">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-primary mb-1">PKR {analytics.totalIncome.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">All time earnings</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-card to-card/50 border-border/50 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 animate-fade-in group">
            <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 to-transparent group-hover:from-destructive/10 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Total Expenses</CardTitle>
              <div className="p-2 bg-destructive/10 rounded-lg group-hover:bg-destructive/20 transition-colors duration-200">
                <TrendingDown className="h-4 w-4 text-destructive" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-destructive mb-1">PKR {analytics.totalExpenses.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">All time spending</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-card to-card/50 border-border/50 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 animate-fade-in group">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent group-hover:from-accent/10 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Net Savings</CardTitle>
              <div className="p-2 bg-accent/10 rounded-lg group-hover:bg-accent/20 transition-colors duration-200">
                <PiggyBank className="h-4 w-4 text-accent" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div
                className={`text-3xl font-bold mb-1 ${analytics.netSavings >= 0 ? "text-primary" : "text-destructive"}`}
              >
                PKR {analytics.netSavings.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Income minus expenses</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-card to-card/50 border-border/50 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 animate-fade-in group">
            <div className="absolute inset-0 bg-gradient-to-br from-muted/20 to-transparent group-hover:from-muted/30 transition-all duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Transactions</CardTitle>
              <div className="p-2 bg-muted rounded-lg group-hover:bg-muted/80 transition-colors duration-200">
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold mb-1">{expenses.length}</div>
              <p className="text-xs text-muted-foreground">Total recorded</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Expense Form */}
          <div className="lg:col-span-1 animate-slide-in-up">
            <ExpenseForm onExpenseAdded={handleExpenseAdded} />
          </div>

          {/* Expense List */}
          <div className="lg:col-span-2 animate-slide-in-up space-y-6">
            <ExpenseList expenses={expenses} onExpenseDeleted={handleExpenseDeleted} />

            <SavingsSuggestions suggestions={suggestions} />
          </div>
        </div>
      </div>
    </div>
  )
}
