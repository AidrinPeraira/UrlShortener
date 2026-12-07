export interface ResolveRedirectInput {
  shortCode: string;
  referrer: string | null;
  userAgent: string | null;
  ipAddress: string | null;
}

export interface ResolveRedirectOutput {
  longUrl: string;
}
