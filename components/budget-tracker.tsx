"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { getBudgets, saveBudget, type Budget } from "@/lib/expense-storage"
import { analyzeExpenses } from "@/lib/expense-analytics"
import type { Expense } from "@/lib/expense-storage"
import { Target, Plus, AlertCircle, CheckCircle } from "lucide-react"

interface BudgetTrackerProps {
  expenses: Expense[]
}

const BUDGET_CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Other",
]

export function BudgetTracker({ expenses }: BudgetTrackerProps) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newBudget, setNewBudget] = useState({
    category: "",
    limit: "",
    period: "monthly" as "monthly" | "weekly",
  })

  useEffect(() => {
    const loadedBudgets = getBudgets()
    setBudgets(loadedBudgets)
  }, [])

  useEffect(() => {
    // Update spent amounts based on current expenses
    const { categoryData } = analyzeExpenses(expenses.filter((exp) => exp.type === "expense"))
    const updatedBudgets = budgets.map((budget) => {
      const categorySpending = categoryData.find((cat) => cat.category === budget.category)
      return {
        ...budget,
        spent: categorySpending?.amount || 0,
      }
    })
    setBudgets(updatedBudgets)

    // Save updated budgets
    updatedBudgets.forEach((budget) => saveBudget(budget))
  }, [expenses])

  const handleAddBudget = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBudget.category || !newBudget.limit) return

    const budget: Budget = {
      category: newBudget.category,
      limit: Number.parseFloat(newBudget.limit),
      spent: 0,
      period: newBudget.period,
    }

    saveBudget(budget)
    setBudgets([...budgets.filter((b) => b.category !== budget.category), budget])
    setNewBudget({ category: "", limit: "", period: "monthly" })
    setShowAddForm(false)
  }

  const getBudgetStatus = (budget: Budget) => {
    const percentage = (budget.spent / budget.limit) * 100
    if (percentage >= 100) return { status: "over", color: "destructive" }
    if (percentage >= 80) return { status: "warning", color: "default" }
    return { status: "good", color: "secondary" }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "over":
        return <AlertCircle className="h-4 w-4" />
      case "warning":
        return <AlertCircle className="h-4 w-4" />
      case "good":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Target className="h-4 w-4" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-balance">
            <Target className="h-5 w-5 text-accent" />
            Budget Tracker
          </CardTitle>
          <Button size="sm" onClick={() => setShowAddForm(!showAddForm)} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Budget
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {showAddForm && (
          <form onSubmit={handleAddBudget} className="mb-6 p-4 border rounded-lg bg-muted/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="budget-category">Category</Label>
                <Select
                  value={newBudget.category}
                  onValueChange={(value) => setNewBudget((prev) => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {BUDGET_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget-limit">Budget Limit</Label>
                <Input
                  id="budget-limit"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newBudget.limit}
                  onChange={(e) => setNewBudget((prev) => ({ ...prev, limit: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget-period">Period</Label>
                <Select
                  value={newBudget.period}
                  onValueChange={(value: "monthly" | "weekly") => setNewBudget((prev) => ({ ...prev, period: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Add Budget
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {budgets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No budgets set</p>
            <p className="text-sm">Create your first budget to track spending limits</p>
          </div>
        ) : (
          <div className="space-y-4">
            {budgets.map((budget) => {
              const { status, color } = getBudgetStatus(budget)
              const percentage = Math.min((budget.spent / budget.limit) * 100, 100)

              return (
                <div key={budget.category} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(status)}
                      <h3 className="font-semibold text-sm">{budget.category}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={color as any} className="text-xs">
                        {status === "over" ? "Over Budget" : status === "warning" ? "Near Limit" : "On Track"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {budget.period}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        ${budget.spent.toFixed(2)} of ${budget.limit.toFixed(2)}
                      </span>
                      <span
                        className={`font-medium ${percentage >= 100 ? "text-destructive" : percentage >= 80 ? "text-yellow-600" : "text-accent"}`}
                      >
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                    {budget.spent > budget.limit && (
                      <p className="text-xs text-destructive">
                        Over budget by ${(budget.spent - budget.limit).toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
