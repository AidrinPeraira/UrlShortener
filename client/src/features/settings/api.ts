import { apiClient } from "@/lib/api-client"
import type { ProfileOutput, ApiResponse } from "@url-shortener/shared"

export async function getProfile(): Promise<ProfileOutput> {
  const res = await apiClient.get<ApiResponse<ProfileOutput>>("/users/me")
  return res.data.payload!
}
