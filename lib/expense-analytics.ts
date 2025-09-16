import type { Expense, Budget } from "./expense-storage"

export interface CategorySpending {
  category: string
  amount: number
  percentage: number
}

export interface MonthlyTrend {
  month: string
  expenses: number
  income: number
  savings: number
}

export interface SavingsSuggestion {
  id: string
  title: string
  description: string
  potentialSavings: number
  category: string
  priority: "high" | "medium" | "low"
}

export const analyzeExpenses = (expenses: Expense[]) => {
  const totalExpenses = expenses.filter((exp) => exp.type === "expense").reduce((sum, exp) => sum + exp.amount, 0)

  const totalIncome = expenses.filter((exp) => exp.type === "income").reduce((sum, exp) => sum + exp.amount, 0)

  const categorySpending = expenses
    .filter((exp) => exp.type === "expense")
    .reduce(
      (acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount
        return acc
      },
      {} as Record<string, number>,
    )

  const categoryData: CategorySpending[] = Object.entries(categorySpending)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: (amount / totalExpenses) * 100,
    }))
    .sort((a, b) => b.amount - a.amount)

  return {
    totalExpenses,
    totalIncome,
    netSavings: totalIncome - totalExpenses,
    categoryData,
  }
}

export const getMonthlyTrends = (expenses: Expense[]): MonthlyTrend[] => {
  const monthlyData = expenses.reduce(
    (acc, exp) => {
      const month = new Date(exp.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })

      if (!acc[month]) {
        acc[month] = { expenses: 0, income: 0 }
      }

      if (exp.type === "expense") {
        acc[month].expenses += exp.amount
      } else {
        acc[month].income += exp.amount
      }

      return acc
    },
    {} as Record<string, { expenses: number; income: number }>,
  )

  return Object.entries(monthlyData)
    .map(([month, data]) => ({
      month,
      expenses: data.expenses,
      income: data.income,
      savings: data.income - data.expenses,
    }))
    .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
    .slice(-6) // Last 6 months
}

export const generateSavingsSuggestions = (expenses: Expense[], budgets: Budget[]): SavingsSuggestion[] => {
  const suggestions: SavingsSuggestion[] = []
  const categorySpending = analyzeExpenses(expenses).categoryData

  // High spending categories
  categorySpending.slice(0, 3).forEach((category, index) => {
    if (category.amount > 500) {
      suggestions.push({
        id: `high-spending-${index}`,
        title: `Reduce ${category.category} Spending`,
        description: `You've spent PKR ${category.amount.toFixed(2)} on ${category.category} this month. Consider reducing by 20% to save PKR ${(category.amount * 0.2).toFixed(2)}.`,
        potentialSavings: category.amount * 0.2,
        category: category.category,
        priority: "high",
      })
    }
  })

  if (Array.isArray(budgets)) {
    // Budget overruns
    budgets.forEach((budget) => {
      if (budget.spent > budget.limit) {
        const overspend = budget.spent - budget.limit
        suggestions.push({
          id: `budget-overrun-${budget.category}`,
          title: `${budget.category} Budget Exceeded`,
          description: `You've exceeded your ${budget.category} budget by PKR ${overspend.toFixed(2)}. Consider adjusting your spending habits.`,
          potentialSavings: overspend,
          category: budget.category,
          priority: "high",
        })
      }
    })
  }

  // General suggestions
  const totalMonthlyExpenses = categorySpending.reduce((sum, cat) => sum + cat.amount, 0)
  if (totalMonthlyExpenses > 2000) {
    suggestions.push({
      id: "general-savings",
      title: "Implement the 50/30/20 Rule",
      description:
        "Allocate 50% for needs, 30% for wants, and 20% for savings. This could help you save more systematically.",
      potentialSavings: totalMonthlyExpenses * 0.1,
      category: "General",
      priority: "medium",
    })
  }

  if (suggestions.length === 0) {
    suggestions.push(
      {
        id: "track-expenses",
        title: "Start Tracking Daily Expenses",
        description:
          "Begin by recording all your daily expenses to identify spending patterns and areas for improvement.",
        potentialSavings: 0,
        category: "General",
        priority: "medium",
      },
      {
        id: "emergency-fund",
        title: "Build an Emergency Fund",
        description:
          "Aim to save 3-6 months of expenses for unexpected situations. Start with small, consistent contributions.",
        potentialSavings: 0,
        category: "Savings",
        priority: "high",
      },
      {
        id: "review-subscriptions",
        title: "Review Monthly Subscriptions",
        description: "Cancel unused subscriptions and services to reduce recurring expenses and increase savings.",
        potentialSavings: 200,
        category: "Subscriptions",
        priority: "medium",
      },
    )
  }

  return suggestions.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 }
    return priorityOrder[b.priority] - priorityOrder[a.priority]
  })
}
