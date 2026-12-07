import { create } from "zustand"
import axios from "axios"
import type { LoginOutput, ProfileOutput, TokenPair, ApiResponse } from "@url-shortener/shared"
import { getRefreshToken, setRefreshToken, removeRefreshToken } from "@/lib/tokens"

interface AuthUser {
  id: string
  name: string
  email: string
}

interface AuthState {
  accessToken: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  isInitialized: boolean
  setAuth: (output: LoginOutput) => void
  setAccessToken: (token: string) => void
  clearAuth: () => void
  initialize: () => Promise<void>
}

let initPromise: Promise<void> | null = null

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isInitialized: false,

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

  initialize: async () => {
    if (get().isInitialized) return
    if (initPromise) return initPromise

    initPromise = (async () => {
      const refreshToken = getRefreshToken()
      if (!refreshToken) {
        set({ isInitialized: true })
        return
      }

      try {
        const baseUrl = import.meta.env.VITE_API_URL
        const { data: tokenData } = await axios.post<ApiResponse<TokenPair>>(
          `${baseUrl}/auth/refresh`,
          { refreshToken },
        )
        const { accessToken, refreshToken: newRefreshToken } =
          tokenData.payload!
        setRefreshToken(newRefreshToken)

        const { data: profileData } =
          await axios.get<ApiResponse<ProfileOutput>>(
            `${baseUrl}/users/me`,
            { headers: { Authorization: `Bearer ${accessToken}` } },
          )
        const profile = profileData.payload!

        set({
          accessToken,
          user: { id: profile.id, name: profile.name, email: profile.email },
          isAuthenticated: true,
          isInitialized: true,
        })
      } catch {
        removeRefreshToken()
        set({ isInitialized: true })
      }
    })()

    return initPromise
  },
}))
