import type { Request } from 'express';

export function extractUserAgent(req: Request): string {
  const getHeader = (headerName: string): string => {
    const headerValue = req.headers[headerName];

    if (typeof headerValue === 'string') {
      return headerValue;
    }

    if (Array.isArray(headerValue) && headerValue.length > 0) {
      const first = headerValue[0];
      if (typeof first === 'string') {
        return first;
      }
    }

    return '';
  };

  // Primeiro tenta o header customizado x-user-agent
  const customUserAgent = getHeader('x-user-agent');
  if (customUserAgent) {
    return customUserAgent;
  }

  // Se não existir, cai para o headers padrão user-agent
  return getHeader('user-agent');
}
