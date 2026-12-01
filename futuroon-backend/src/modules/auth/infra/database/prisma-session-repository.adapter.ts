import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ISessionRepository } from '../../core/ports/session-repository.port';
import { Session } from '../../core/domain/session.entity';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';

@Injectable()
export class PrismaSessionRepository implements ISessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private isNotFoundError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    );
  }

  async create(session: Session): Promise<Session> {
    const raw = await this.client.session.create({
      data: {
        ...(session.id ? { id: session.id } : {}),
        userId: session.userId,
        refreshToken: session.refreshToken,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        expiresAt: session.expiresAt,
        createdAt: session.createdAt,
      },
    });

    return new Session({
      id: raw.id,
      userId: raw.userId,
      refreshToken: raw.refreshToken,
      ipAddress: raw.ipAddress,
      userAgent: raw.userAgent,
      expiresAt: raw.expiresAt,
      createdAt: raw.createdAt,
    });
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.client.session.delete({ where: { id } });
    } catch (error: unknown) {
      // Ignora apenas quando a sessão já não existe.
      if (!this.isNotFoundError(error)) {
        throw error;
      }
    }
  }

  async deleteByRefreshToken(refreshToken: string): Promise<void> {
    try {
      await this.client.session.delete({ where: { refreshToken } });
    } catch (error: unknown) {
      if (!this.isNotFoundError(error)) {
        throw error;
      }
    }
  }

  async findAllByUserId(userId: string): Promise<Session[]> {
    const raws = await this.client.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    return raws.map(
      (raw) =>
        new Session({
          id: raw.id,
          userId: raw.userId,
          userName: raw.user?.name ?? null,
          refreshToken: raw.refreshToken,
          ipAddress: raw.ipAddress,
          userAgent: raw.userAgent,
          expiresAt: raw.expiresAt,
          createdAt: raw.createdAt,
        }),
    );
  }

  async findById(id: string): Promise<Session | null> {
    const raw = await this.client.session.findUnique({
      where: { id },
    });

    if (!raw) return null;

    return new Session({
      id: raw.id,
      userId: raw.userId,
      refreshToken: raw.refreshToken,
      ipAddress: raw.ipAddress,
      userAgent: raw.userAgent,
      expiresAt: raw.expiresAt,
      createdAt: raw.createdAt,
    });
  }

  async findByUserId(userId: string): Promise<Session | null> {
    const raw = await this.client.session.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!raw) return null;

    return new Session({
      id: raw.id,
      userId: raw.userId,
      refreshToken: raw.refreshToken,
      ipAddress: raw.ipAddress,
      userAgent: raw.userAgent,
      expiresAt: raw.expiresAt,
      createdAt: raw.createdAt,
    });
  }

  async findByUserIdAndIpAndUserAgent(
    userId: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<Session | null> {
    const raw = await this.client.session.findFirst({
      where: { userId, ipAddress, userAgent },
      orderBy: { createdAt: 'desc' },
    });

    if (!raw) return null;

    return new Session({
      id: raw.id,
      userId: raw.userId,
      refreshToken: raw.refreshToken,
      ipAddress: raw.ipAddress,
      userAgent: raw.userAgent,
      expiresAt: raw.expiresAt,
      createdAt: raw.createdAt,
    });
  }
}
