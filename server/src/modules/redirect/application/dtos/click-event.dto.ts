export interface ClickEventPayload {
  linkId: string;
  clickedAt: string;
  referrer: string | null;
  userAgent: string | null;
  ipAddress: string | null;
}
