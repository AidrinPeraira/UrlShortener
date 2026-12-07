import { useAuthStore } from "@/features/auth/auth-store"

export function useAuth() {
  return useAuthStore((state) => ({
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    setAuth: state.setAuth,
    clearAuth: state.clearAuth,
  }))
}
