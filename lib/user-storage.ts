export interface User {
  name: string
  createdAt: string
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null

  const userData = localStorage.getItem("expense-user")
  if (!userData) return null

  try {
    return JSON.parse(userData)
  } catch {
    return null
  }
}

export function saveUser(name: string): User {
  const user: User = {
    name: name.trim(),
    createdAt: new Date().toISOString(),
  }

  localStorage.setItem("expense-user", JSON.stringify(user))
  return user
}

export function clearUser(): void {
  localStorage.removeItem("expense-user")
}
