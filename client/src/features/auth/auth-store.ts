import { create } from "zustand"
import type { LoginOutput } from "@url-shortener/shared"
import { setRefreshToken, removeRefreshToken } from "@/lib/tokens"

interface AuthUser {
  id: string
  name: string
  email: string
}

interface AuthState {
  accessToken: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  setAuth: (output: LoginOutput) => void
  setAccessToken: (token: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,

  setAuth: (output: LoginOutput) => {
    setRefreshToken(output.refreshToken)
    set({
      accessToken: output.accessToken,
      user: output.user,
      isAuthenticated: true,
    })
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token })
  },

  clearAuth: () => {
    removeRefreshToken()
    set({
      accessToken: null,
      user: null,
      isAuthenticated: false,
    })
  },
}))
