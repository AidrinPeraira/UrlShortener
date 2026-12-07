import { LinkStatus } from '@url-shortener/shared';

export interface GetLinksInput {
  userId: string;
  page?: number;
  limit?: number;
  status?: LinkStatus;
  search?: string;
}

export interface LinkItemOutput {
  id: string;
  longUrl: string;
  shortCode: string;
  shortUrl: string;
  status: string;
  createdAt: string;
  expiresAt: string | null;
  totalClicks: number;
}

export interface GetLinksOutput {
  data: LinkItemOutput[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
