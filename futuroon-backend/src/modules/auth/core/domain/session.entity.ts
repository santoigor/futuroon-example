export interface SessionProps {
  id?: string;
  userId: string;
  userName?: string | null;
  refreshToken: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: Date;
  createdAt?: Date;
}

export class Session {
  id?: string;
  userId: string;
  userName?: string | null;
  refreshToken: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: Date;
  createdAt: Date;

  constructor(props: SessionProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.userName = props.userName ?? null;
    this.refreshToken = props.refreshToken;
    this.ipAddress = props.ipAddress ?? null;
    this.userAgent = props.userAgent ?? null;
    this.expiresAt = props.expiresAt;
    this.createdAt = props.createdAt ?? new Date();
  }
}
