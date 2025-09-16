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
import { getSavingsGoals, saveSavingsGoal, type SavingsGoal } from "@/lib/expense-storage"
import { Target, Plus, Calendar, DollarSign, TrendingUp } from "lucide-react"

const GOAL_CATEGORIES = [
  "Emergency Fund",
  "Vacation",
  "Car Purchase",
  "Home Down Payment",
  "Education",
  "Retirement",
  "Investment",
  "Other",
]

export function SavingsGoals() {
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newGoal, setNewGoal] = useState({
    name: "",
    targetAmount: "",
    currentAmount: "",
    deadline: "",
    category: "",
  })

  useEffect(() => {
    const loadedGoals = getSavingsGoals()
    setGoals(loadedGoals)
  }, [])

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGoal.name || !newGoal.targetAmount || !newGoal.deadline || !newGoal.category) return

    const goal = saveSavingsGoal({
      name: newGoal.name,
      targetAmount: Number.parseFloat(newGoal.targetAmount),
      currentAmount: Number.parseFloat(newGoal.currentAmount) || 0,
      deadline: newGoal.deadline,
      category: newGoal.category,
    })

    setGoals([...goals, goal])
    setNewGoal({ name: "", targetAmount: "", currentAmount: "", deadline: "", category: "" })
    setShowAddForm(false)
  }

  const getGoalStatus = (goal: SavingsGoal) => {
    const percentage = (goal.currentAmount / goal.targetAmount) * 100
    const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

    if (percentage >= 100) return { status: "completed", color: "default", daysLeft }
    if (daysLeft < 0) return { status: "overdue", color: "destructive", daysLeft }
    if (daysLeft < 30) return { status: "urgent", color: "default", daysLeft }
    return { status: "on-track", color: "secondary", daysLeft }
  }

  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const overallProgress = totalGoalsValue > 0 ? (totalSaved / totalGoalsValue) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-balance">
            <Target className="h-5 w-5 text-accent" />
            Savings Goals
          </CardTitle>
          <Button size="sm" onClick={() => setShowAddForm(!showAddForm)} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Goal
          </Button>
        </div>

        {goals.length > 0 && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground">
                ${totalSaved.toFixed(2)} of ${totalGoalsValue.toFixed(2)}
              </span>
            </div>
            <Progress value={overallProgress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">{overallProgress.toFixed(1)}% complete</p>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {showAddForm && (
          <form onSubmit={handleAddGoal} className="mb-6 p-4 border rounded-lg bg-muted/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="goal-name">Goal Name</Label>
                <Input
                  id="goal-name"
                  placeholder="e.g., Emergency Fund"
                  value={newGoal.name}
                  onChange={(e) => setNewGoal((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="goal-category">Category</Label>
                <Select
                  value={newGoal.category}
                  onValueChange={(value) => setNewGoal((prev) => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {GOAL_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="goal-target">Target Amount</Label>
                <Input
                  id="goal-target"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newGoal.targetAmount}
                  onChange={(e) => setNewGoal((prev) => ({ ...prev, targetAmount: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="goal-current">Current Amount</Label>
                <Input
                  id="goal-current"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newGoal.currentAmount}
                  onChange={(e) => setNewGoal((prev) => ({ ...prev, currentAmount: e.target.value }))}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="goal-deadline">Target Date</Label>
                <Input
                  id="goal-deadline"
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal((prev) => ({ ...prev, deadline: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Add Goal
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {goals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No savings goals yet</p>
            <p className="text-sm">Set your first savings goal to start tracking your progress</p>
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => {
              const { status, color, daysLeft } = getGoalStatus(goal)
              const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
              const remaining = goal.targetAmount - goal.currentAmount

              return (
                <div key={goal.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-sm">{goal.name}</h3>
                      <p className="text-xs text-muted-foreground">{goal.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={color as any} className="text-xs">
                        {status === "completed"
                          ? "Completed"
                          : status === "overdue"
                            ? "Overdue"
                            : status === "urgent"
                              ? "Urgent"
                              : "On Track"}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        ${goal.currentAmount.toFixed(2)} of ${goal.targetAmount.toFixed(2)}
                      </span>
                      <span className="font-medium text-accent">{percentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={percentage} className="h-2" />

                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        <span>${remaining.toFixed(2)} remaining</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {daysLeft < 0
                            ? `${Math.abs(daysLeft)} days overdue`
                            : daysLeft === 0
                              ? "Due today"
                              : `${daysLeft} days left`}
                        </span>
                      </div>
                    </div>

                    {percentage >= 100 && (
                      <div className="flex items-center gap-1 text-xs text-accent">
                        <TrendingUp className="h-3 w-3" />
                        <span>Goal achieved! Congratulations!</span>
                      </div>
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
