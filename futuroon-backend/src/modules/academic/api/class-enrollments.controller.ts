import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

import { ListClassStudentsService } from '../core/application/list-class-students.service';
import { EnrollStudentInClassService } from '../core/application/enroll-student-in-class.service';
import { CancelEnrollmentService } from '../core/application/cancel-enrollment.service';
import { EnsureClassExistsService } from '../core/application/ensure-class-exists.service';
import { EnrollStudentInClassDto } from './dtos/enroll-student.dto';
import { ClassStudentsResponseDto } from './dtos/class-students-response.dto';

@ApiTags('Class Enrollments')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('classes')
export class ClassEnrollmentsController {
  constructor(
    private readonly listClassStudentsService: ListClassStudentsService,
    private readonly enrollStudentInClassService: EnrollStudentInClassService,
    private readonly cancelEnrollmentService: CancelEnrollmentService,
    private readonly ensureClassExistsService: EnsureClassExistsService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Get(':id/students')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar alunos matriculados' })
  @ApiResponse({ status: 200, type: ClassStudentsResponseDto })
  @ApiStandardErrors([404])
  async listStudents(
    @Param('id') id: string,
  ): Promise<ClassStudentsResponseDto> {
    await this.ensureClassExistsService.execute(id);

    const result = await this.listClassStudentsService.execute(id);
    return ClassStudentsResponseDto.fromResult(result);
  }

  @Post(':id/enroll')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Matricular aluno na turma' })
  @ApiResponse({ status: 201 })
  @ApiStandardErrors([400, 404, 409])
  async enroll(
    @Param('id') id: string,
    @Body() body: EnrollStudentInClassDto,
  ): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.ensureClassExistsService.execute(id);

      await this.enrollStudentInClassService.execute({
        classId: id,
        studentId: body.studentId,
      });
    });
  }

  @Delete(':id/enroll/:studentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Cancelar matricula' })
  @ApiResponse({
    status: 204,
    description: 'Matricula cancelada com sucesso',
  })
  @ApiStandardErrors([404])
  async cancel(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
  ): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.cancelEnrollmentService.execute(studentId, id);
    });
  }
}
