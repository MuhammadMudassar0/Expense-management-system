"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { deleteExpense, type Expense } from "@/lib/expense-storage"
import { Trash2, Search, Calendar, DollarSign, Tag, Receipt, TrendingUp, TrendingDown } from "lucide-react"

interface ExpenseListProps {
  expenses: Expense[]
  onExpenseDeleted: (id: string) => void
}

export function ExpenseList({ expenses, onExpenseDeleted }: ExpenseListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterType, setFilterType] = useState("all")

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || expense.category === filterCategory
    const matchesType = filterType === "all" || expense.type === filterType

    return matchesSearch && matchesCategory && matchesType
  })

  const categories = [...new Set(expenses.map((exp) => exp.category))]

  const handleDelete = (id: string) => {
    deleteExpense(id)
    onExpenseDeleted(id)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <Card className="w-full bg-gradient-to-br from-card to-card/50 border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-balance text-xl">
          <div className="p-2 bg-accent/10 rounded-xl">
            <Receipt className="h-5 w-5 text-accent" />
          </div>
          Recent Transactions
          <Badge variant="secondary" className="ml-auto">
            {filteredExpenses.length}
          </Badge>
        </CardTitle>

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/50"
            />
          </div>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-36 h-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border/50">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="expense">Expenses</SelectItem>
              <SelectItem value="income">Income</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-44 h-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border/50">
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <div className="p-4 bg-muted/30 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <DollarSign className="h-10 w-10 opacity-50" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No transactions found</h3>
            <p className="text-sm max-w-sm mx-auto leading-relaxed">
              {searchTerm || filterCategory !== "all" || filterType !== "all"
                ? "Try adjusting your filters to see more results"
                : "Add your first expense or income to get started with tracking your finances"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredExpenses
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((expense, index) => (
                <div
                  key={expense.id}
                  className="group flex items-center justify-between p-5 border border-border/50 rounded-xl hover:bg-muted/30 hover:border-border transition-all duration-200 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div
                      className={`p-2 rounded-lg ${expense.type === "expense" ? "bg-destructive/10" : "bg-primary/10"}`}
                    >
                      {expense.type === "expense" ? (
                        <TrendingDown className="h-4 w-4 text-destructive" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-primary" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`text-lg font-bold ${expense.type === "expense" ? "text-destructive" : "text-primary"}`}
                        >
                          {expense.type === "expense" ? "-" : "+"}${expense.amount.toFixed(2)}
                        </span>
                        <Badge variant="outline" className="shrink-0 bg-background/50">
                          <Tag className="h-3 w-3 mr-1" />
                          {expense.category}
                        </Badge>
                      </div>

                      <p className="font-medium text-sm text-foreground/80 truncate mb-1">
                        {expense.description || "No description"}
                      </p>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(expense.date)}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(expense.id)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 ml-4 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
