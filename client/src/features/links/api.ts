import { apiClient } from "@/lib/api-client"
import type {
  CreateLinkInput,
  CreateLinkOutput,
  GetLinksInput,
  GetLinksOutput,
  GetLinkByIdQuery,
  LinkDetailOutput,
  UpdateLinkStatusOutput,
  ApiResponse,
} from "@url-shortener/shared"

export async function createLink(
  data: CreateLinkInput,
): Promise<CreateLinkOutput> {
  const res = await apiClient.post<ApiResponse<CreateLinkOutput>>("/urls", data)
  return res.data.payload!
}

export async function getLinks(
  params: Partial<GetLinksInput>,
): Promise<GetLinksOutput> {
  const res = await apiClient.get<ApiResponse<GetLinksOutput>>("/urls", {
    params,
  })
  return res.data.payload!
}

export async function getLinkById(
  id: string,
  params?: Partial<GetLinkByIdQuery>,
): Promise<LinkDetailOutput> {
  const res = await apiClient.get<ApiResponse<LinkDetailOutput>>(
    `/urls/${id}`,
    { params },
  )
  return res.data.payload!
}

export async function activateLink(
  id: string,
): Promise<UpdateLinkStatusOutput> {
  const res = await apiClient.patch<ApiResponse<UpdateLinkStatusOutput>>(
    `/urls/${id}/activate`,
  )
  return res.data.payload!
}

export async function deactivateLink(
  id: string,
): Promise<UpdateLinkStatusOutput> {
  const res = await apiClient.patch<ApiResponse<UpdateLinkStatusOutput>>(
    `/urls/${id}/deactivate`,
  )
  return res.data.payload!
}

export async function deleteLink(id: string): Promise<void> {
  await apiClient.delete(`/urls/${id}`)
}
