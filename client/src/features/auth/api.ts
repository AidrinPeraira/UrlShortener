import { apiClient } from "@/lib/api-client"
import type {
  SignupInput,
  LoginInput,
  LogoutInput,
  VerifyOtpInput,
  ResendOtpInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
  LoginOutput,
  TokenPair,
  ApiResponse,
} from "@url-shortener/shared"

export async function signup(data: SignupInput): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>("/auth/signup", data)
  return res.data.message
}

export async function login(data: LoginInput): Promise<LoginOutput> {
  const res = await apiClient.post<ApiResponse<LoginOutput>>(
    "/auth/login",
    data,
  )
  return res.data.payload!
}

export async function logout(data: LogoutInput): Promise<void> {
  await apiClient.post("/auth/logout", data)
}

export async function verifyOtp(data: VerifyOtpInput): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>(
    "/auth/verify-otp",
    data,
  )
  return res.data.message
}

export async function resendOtp(data: ResendOtpInput): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>(
    "/auth/resend-otp",
    data,
  )
  return res.data.message
}

export async function forgotPassword(
  data: ForgotPasswordInput,
): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>(
    "/auth/forgot-password",
    data,
  )
  return res.data.message
}

export async function resetPassword(
  data: ResetPasswordInput,
): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>(
    "/auth/reset-password",
    data,
  )
  return res.data.message
}

export async function changePassword(
  data: ChangePasswordInput,
): Promise<string> {
  const res = await apiClient.post<ApiResponse<never>>(
    "/auth/change-password",
    data,
  )
  return res.data.message
}

export async function refreshToken(refreshToken: string): Promise<TokenPair> {
  const res = await apiClient.post<ApiResponse<TokenPair>>("/auth/refresh", {
    refreshToken,
  })
  return res.data.payload!
}
