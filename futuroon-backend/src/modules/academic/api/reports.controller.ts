import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { GetMonthlyClassReportService } from '../core/application/get-monthly-class-report.service';
import { GetStudentCertificateReportService } from '../core/application/get-student-certificate-report.service';
import {
  MonthlyClassReportQueryDto,
  MonthlyClassReportResponseDto,
} from './dtos/monthly-class-report.dto';
import {
  StudentCertificateQueryDto,
  StudentCertificateResponseDto,
} from './dtos/student-certificate-report.dto';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
@Roles(UserRole.ADMIN, UserRole.COORDINATOR)
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReportsController {
  constructor(
    private readonly getMonthlyClassReportService: GetMonthlyClassReportService,
    private readonly getStudentCertificateReportService: GetStudentCertificateReportService,
  ) {}

  @Get('classes/:id/monthly')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary:
      'Relatório mensal de turma com ementa, aulas e alunos matriculados',
  })
  @ApiResponse({ status: 200, type: MonthlyClassReportResponseDto })
  @ApiStandardErrors([400, 401, 403, 404, 500])
  async getMonthlyClassReport(
    @Param('id') classId: string,
    @Query() query: MonthlyClassReportQueryDto,
  ): Promise<MonthlyClassReportResponseDto> {
    const result = await this.getMonthlyClassReportService.execute(
      classId,
      query.year,
      query.month,
    );
    return MonthlyClassReportResponseDto.fromResult(result);
  }

  @Get('students/:id/certificate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Dados para declaração de conclusão ou matrícula de aluno',
  })
  @ApiResponse({ status: 200, type: StudentCertificateResponseDto })
  @ApiStandardErrors([400, 401, 403, 404, 500])
  async getStudentCertificate(
    @Param('id') studentId: string,
    @Query() query: StudentCertificateQueryDto,
  ): Promise<StudentCertificateResponseDto> {
    const result = await this.getStudentCertificateReportService.execute(
      studentId,
      query.type,
    );
    return StudentCertificateResponseDto.fromResult(result);
  }
}
