"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { saveExpense, type Expense } from "@/lib/expense-storage"
import { PlusCircle, DollarSign, TrendingUp, TrendingDown } from "lucide-react"

interface ExpenseFormProps {
  onExpenseAdded: (expense: Expense) => void
}

const EXPENSE_CATEGORIES = [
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

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Business", "Gift", "Other"]

export function ExpenseForm({ onExpenseAdded }: ExpenseFormProps) {
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    type: "expense" as "expense" | "income",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amount || !formData.category) return

    const expense = saveExpense({
      amount: Number.parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
      date: formData.date,
      type: formData.type,
    })

    onExpenseAdded(expense)

    // Reset form
    setFormData({
      amount: "",
      category: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
      type: "expense",
    })
  }

  const categories = formData.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  return (
    <Card className="w-full bg-gradient-to-br from-card to-card/50 border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-balance text-xl">
          <div className={`p-2 rounded-xl ${formData.type === "expense" ? "bg-destructive/10" : "bg-primary/10"}`}>
            {formData.type === "expense" ? (
              <TrendingDown className="h-5 w-5 text-destructive" />
            ) : (
              <TrendingUp className="h-5 w-5 text-primary" />
            )}
          </div>
          Add New {formData.type === "expense" ? "Expense" : "Income"}
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Track your {formData.type === "expense" ? "spending" : "earnings"} to better manage your finances
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-3 p-1 bg-muted/50 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, type: "expense", category: "" }))}
              className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                formData.type === "expense"
                  ? "bg-card shadow-md text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TrendingDown className="h-4 w-4 mx-auto mb-1" />
              Expense
            </button>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, type: "income", category: "" }))}
              className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                formData.type === "income"
                  ? "bg-card shadow-md text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TrendingUp className="h-4 w-4 mx-auto mb-1" />
              Income
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="amount" className="text-sm font-semibold">
                Amount
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                  className="pl-10 h-12 text-lg font-medium bg-background/50 border-border/50 focus:bg-background focus:border-primary/50"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="date" className="text-sm font-semibold">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                className="h-12 bg-background/50 border-border/50 focus:bg-background focus:border-primary/50"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="category" className="text-sm font-semibold">
              Category
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="h-12 bg-background/50 border-border/50 focus:bg-background focus:border-primary/50">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/50">
                {categories.map((category) => (
                  <SelectItem key={category} value={category} className="focus:bg-muted/50">
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description <span className="text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Add a note about this transaction..."
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="bg-background/50 border-border/50 focus:bg-background focus:border-primary/50 resize-none"
            />
          </div>

          <Button
            type="submit"
            className={`w-full h-12 text-base font-semibold shadow-lg transition-all duration-200 ${
              formData.type === "expense"
                ? "bg-destructive hover:bg-destructive/90 shadow-destructive/25"
                : "bg-primary hover:bg-primary/90 shadow-primary/25"
            }`}
          >
            <PlusCircle className="h-5 w-5 mr-2" />
            Add {formData.type === "expense" ? "Expense" : "Income"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
