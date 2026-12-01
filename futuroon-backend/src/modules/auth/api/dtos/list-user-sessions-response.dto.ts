import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { UAParser } from 'ua-parser-js';
import type { ListUserSessionsResult } from '../../core/application/list-user-sessions.service';

class SessionDeviceInfoDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({
    example: 'Maria Silva',
    required: false,
    nullable: true,
    description: 'Nome do usuário vinculado à sessão',
  })
  userName: string | null;

  @ApiProperty({ example: '192.168.0.1', required: false, nullable: true })
  ipAddress: string | null;

  @ApiProperty({
    example: 'Windows',
    description: 'Sistema operacional detectado a partir do user-agent',
  })
  device: string;

  @ApiProperty({
    example: 'Chrome',
    description: 'Navegador detectado a partir do user-agent',
  })
  browser: string;

  @ApiProperty({ example: true })
  isCurrent: boolean;

  @ApiProperty({ example: true })
  isOldest: boolean;

  @ApiProperty({ example: false })
  canTerminate: boolean;
}

@ApiExtraModels(SessionDeviceInfoDto)
export class ListUserSessionsResponseDto {
  @ApiProperty({
    description: 'Lista de sessões ativas do usuário',
    type: () => SessionDeviceInfoDto,
    isArray: true,
  })
  data: SessionDeviceInfoDto[];

  static fromResult(
    result: ListUserSessionsResult,
  ): ListUserSessionsResponseDto {
    const parser = new UAParser();

    const data = result.sessions.map((session) => {
      parser.setUA(session.userAgent ?? '');
      const osName = parser.getOS().name || 'Desconhecido';
      const browserName = parser.getBrowser().name || 'Desconhecido';

      const dto = new SessionDeviceInfoDto();
      dto.id = session.id;
      dto.userName = session.userName ?? null;
      dto.ipAddress = session.ipAddress ?? null;
      dto.device = osName;
      dto.browser = browserName;
      dto.isCurrent = session.isCurrent;
      dto.isOldest = session.isOldest;
      dto.canTerminate = session.canTerminate;
      return dto;
    });

    const response = new ListUserSessionsResponseDto();
    response.data = data;
    return response;
  }
}
