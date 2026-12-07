export interface CreateLinkOutput {
  id: string;
  longUrl: string;
  shortCode: string;
  shortUrl: string;
  status: string;
  createdAt: string;
  expiresAt: string | null;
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

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetLinksOutput {
  data: LinkItemOutput[];
  meta: PaginationMeta;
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
  clicksOverTime: { date: string; clicks: number }[];
  referrers: { referrer: string; count: number }[];
  browsers: { browser: string; count: number }[];
  countries: { country: string; count: number }[];
}

export interface UpdateLinkStatusOutput {
  id: string;
  status: string;
}
