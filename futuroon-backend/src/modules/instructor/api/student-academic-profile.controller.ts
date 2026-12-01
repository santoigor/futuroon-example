import {
  Body,
  Controller,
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
import { CurrentUser } from '@/modules/auth/api/decorators/current-user.decorator';
import type { UserPayload } from '@/modules/auth/infra/strategies/jwt.strategy';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

import { GetStudentAcademicProfileService } from '../core/application/get-student-academic-profile.service';
import { CreatePedagogicalNoteService } from '../core/application/create-pedagogical-note.service';
import { StudentProfileViewPolicy } from './policies/student-profile-view.policy';

import {
  CreatePedagogicalNoteDto,
  PedagogicalNoteResponseDto,
} from './dtos/create-pedagogical-note.dto';
import {
  StudentCoordinatorResponseDto,
  StudentInstructorResponseDto,
} from './dtos/student-academic-profile-response.dto';

@ApiTags('Students Academic Profile')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('students')
export class StudentAcademicProfileController {
  constructor(
    private readonly getStudentAcademicProfileService: GetStudentAcademicProfileService,
    private readonly createPedagogicalNoteService: CreatePedagogicalNoteService,
    private readonly studentProfileViewPolicy: StudentProfileViewPolicy,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Get(':id/academic-profile')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.COORDINATOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Consultar perfil acadêmico do aluno' })
  @ApiResponse({ status: 200, type: StudentCoordinatorResponseDto })
  @ApiStandardErrors([404])
  async getProfile(
    @Param('id') studentId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<StudentInstructorResponseDto | StudentCoordinatorResponseDto> {
    const result =
      await this.getStudentAcademicProfileService.execute(studentId);

    return this.studentProfileViewPolicy.resolveResponse(result, user);
  }

  @Post(':id/notes')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.INSTRUTOR, UserRole.COORDINATOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Criar anotação pedagógica para um aluno' })
  @ApiResponse({ status: 201, type: PedagogicalNoteResponseDto })
  @ApiStandardErrors([404])
  async createNote(
    @Param('id') studentId: string,
    @Body() body: CreatePedagogicalNoteDto,
    @CurrentUser() user: UserPayload,
  ): Promise<PedagogicalNoteResponseDto> {
    return this.transactionManager.run(async () => {
      const result = await this.createPedagogicalNoteService.execute({
        studentId,
        authorId: user.id,
        classId: body.classId,
        type: body.type,
        title: body.title,
        observation: body.observation,
      });

      return result;
    });
  }
}
