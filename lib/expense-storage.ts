export interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  type: "expense" | "income"
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
}

export interface Budget {
  category: string
  limit: number
  spent: number
  period: "monthly" | "weekly"
}

const STORAGE_KEYS = {
  EXPENSES: "expense-tracker-expenses",
  SAVINGS_GOALS: "expense-tracker-savings-goals",
  BUDGETS: "expense-tracker-budgets",
} as const

// Expense Management
export const getExpenses = (): Expense[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEYS.EXPENSES)
  return stored ? JSON.parse(stored) : []
}

export const saveExpense = (expense: Omit<Expense, "id">): Expense => {
  const expenses = getExpenses()
  const newExpense: Expense = {
    ...expense,
    id: Date.now().toString(),
  }
  expenses.push(newExpense)
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
  return newExpense
}

export const updateExpense = (id: string, updates: Partial<Expense>): void => {
  const expenses = getExpenses()
  const index = expenses.findIndex((exp) => exp.id === id)
  if (index !== -1) {
    expenses[index] = { ...expenses[index], ...updates }
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
  }
}

export const deleteExpense = (id: string): void => {
  const expenses = getExpenses().filter((exp) => exp.id !== id)
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
}

// Savings Goals Management
export const getSavingsGoals = (): SavingsGoal[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEYS.SAVINGS_GOALS)
  return stored ? JSON.parse(stored) : []
}

export const saveSavingsGoal = (goal: Omit<SavingsGoal, "id">): SavingsGoal => {
  const goals = getSavingsGoals()
  const newGoal: SavingsGoal = {
    ...goal,
    id: Date.now().toString(),
  }
  goals.push(newGoal)
  localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals))
  return newGoal
}

// Budget Management
export const getBudgets = (): Budget[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEYS.BUDGETS)
  return stored ? JSON.parse(stored) : []
}

export const saveBudget = (budget: Budget): void => {
  const budgets = getBudgets()
  const existingIndex = budgets.findIndex((b) => b.category === budget.category)
  if (existingIndex !== -1) {
    budgets[existingIndex] = budget
  } else {
    budgets.push(budget)
  }
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets))
}
