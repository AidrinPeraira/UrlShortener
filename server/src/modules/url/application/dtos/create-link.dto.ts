export interface CreateLinkInput {
  userId: string;
  longUrl: string;
  expiresAt?: string;
}

export interface CreateLinkOutput {
  id: string;
  longUrl: string;
  shortCode: string;
  shortUrl: string;
  status: string;
  createdAt: string;
  expiresAt: string | null;
}
