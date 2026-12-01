import type { Request } from 'express';

export function extractClientIp(req: Request, ipAddress: string): string {
  const userIpHeader = req.headers['x-user-ip'];
  const userIp = Array.isArray(userIpHeader)
    ? userIpHeader[0]?.trim()
    : userIpHeader?.trim();

  if (userIp) {
    return userIp;
  }

  const forwardedForHeader = req.headers['x-forwarded-for'];
  const forwardedFor = Array.isArray(forwardedForHeader)
    ? forwardedForHeader[0]
    : forwardedForHeader;
  const forwardedIp = forwardedFor ? forwardedFor.split(',')[0]?.trim() : '';

  return forwardedIp || req.ip || ipAddress || '';
}
