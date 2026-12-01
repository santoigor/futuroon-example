import { Session } from '../domain/session.entity';

export abstract class ISessionRepository {
  abstract create(session: Session): Promise<Session>;
  abstract deleteById(sessionId: string): Promise<void>;
  abstract deleteByRefreshToken(refreshToken: string): Promise<void>;
  abstract findAllByUserId(userId: string): Promise<Session[]>;
  abstract findByUserId(userId: string): Promise<Session | null>;
  abstract findById(id: string): Promise<Session | null>;
  abstract findByUserIdAndIpAndUserAgent(
    userId: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<Session | null>;
}
