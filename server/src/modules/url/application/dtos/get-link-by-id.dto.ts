export interface GetLinkByIdInput {
  id: string;
  userId: string;
  from?: string;
  to?: string;
  granularity?: 'day' | 'hour';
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
