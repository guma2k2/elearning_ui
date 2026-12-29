/** A device that is signed in to the account. */
export interface Session {
  id: string;
  userAgent: string | null;
  ipAddress: string;
  createdAt: string;
  /** The API updates it at most every 5 minutes. */
  lastSeenAt: string;
  current: boolean;
}
