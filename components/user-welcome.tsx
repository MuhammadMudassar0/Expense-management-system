"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Settings, Sparkles } from "lucide-react"
import { getUser, saveUser, type User as UserType } from "@/lib/user-storage"

interface UserWelcomeProps {
  onUserSet?: (user: UserType) => void
}

export function UserWelcome({ onUserSet }: UserWelcomeProps) {
  const [user, setUser] = useState<UserType | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const existingUser = getUser()
    setUser(existingUser)
    setIsLoading(false)
    if (!existingUser) {
      setIsEditing(true)
    }
  }, [])

  const handleSaveName = () => {
    if (name.trim()) {
      const newUser = saveUser(name)
      setUser(newUser)
      setIsEditing(false)
      onUserSet?.(newUser)
    }
  }

  const handleEditName = () => {
    setName(user?.name || "")
    setIsEditing(true)
  }

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-20 bg-muted/50 rounded-lg"></div>
      </div>
    )
  }

  if (isEditing) {
    return (
      <Card className="bg-gradient-to-r from-primary/5 via-primary/3 to-accent/5 border-primary/20 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="p-2 bg-primary/10 rounded-lg">
              <User className="h-4 w-4 text-primary" />
            </div>
            Welcome to Expense Manager
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="userName" className="text-sm font-medium">
              What should we call you?
            </Label>
            <Input
              id="userName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="bg-background/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all duration-200"
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              autoFocus
            />
          </div>
          <Button
            onClick={handleSaveName}
            disabled={!name.trim()}
            className="w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-primary/40"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Get Started
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-r from-primary/5 via-primary/3 to-accent/5 border-primary/20 shadow-lg hover:shadow-xl transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors duration-200">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-balance">Welcome back, {user?.name}!</h2>
              <p className="text-sm text-muted-foreground">Ready to manage your finances?</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEditName}
            className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary/10"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
