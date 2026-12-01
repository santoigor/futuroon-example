/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais declarados para uso por toda a aplicacao */

interface SessionItemDto {
  id: string;
  userName: string;
  ipAddress: string;
  device: string;
  browser: string;
  isCurrent: boolean;
  isOldest: boolean;
  canTerminate: boolean;
}

interface SessionsListResponseDto {
  data: SessionItemDto[];
}
