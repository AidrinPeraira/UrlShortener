export interface GetLinkByIdInput {
  id: string;
  userId: string;
}

export interface LinkDetailOutput {
  id: string;
  longUrl: string;
  shortCode: string;
  shortUrl: string;
  status: string;
  createdAt: string;
  expiresAt: string | null;
  totalClicks: number;
}
