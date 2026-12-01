import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { JwtAuthGuard } from '@/shared/api/guards/jwt-auth.guard';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';

import { CreateInterestedStudentService } from '../core/application/create-interested-student.service';
import { CreateManyInterestedStudentsService } from '../core/application/create-many-interested-students.service';
import { EnrollStudentCompleteService } from '../core/application/enroll-student-complete.service';
import { EnrollManyStudentsService } from '../core/application/enroll-many-students.service';
import { GetStudentService } from '../core/application/get-student.service';
import { UpdateStudentCompleteService } from '../core/application/update-student-complete.service';
import { ListStudentsService } from '../core/application/list-students.service';
import { ListStudentsLookupService } from '../core/application/list-students-lookup.service';

import { CreateInterestedStudentDto } from './dtos/create-interested-student.dto';
import { CreateManyInterestedStudentsDto } from './dtos/create-many-interested-students.dto';
import { CreateManyInterestedStudentsResponseDto } from './dtos/create-many-interested-students-response.dto';
import { EnrollStudentDto } from './dtos/enroll-student.dto';
import { EnrollManyStudentsDto } from './dtos/enroll-many-students.dto';
import { EnrollManyStudentsResponseDto } from './dtos/enroll-many-students-response.dto';
import { UpdateStudentDto } from './dtos/update-student.dto';
import { StudentResponseDto } from './dtos/student-response.dto';
import { ListStudentsQueryDto } from './dtos/list-students-query.dto';
import { StudentStatusFilter } from './dtos/list-students-query.dto';
import {
  ListStudentsResponseDto,
  StudentListItemDto,
} from './dtos/list-students-response.dto';
import { StudentLookupResponseDto } from './dtos/student-lookup-response.dto';
import { StudentStatus } from '../core/domain/student-status.enum';
import {
  EnrollStudentCompleteCommand,
  StudentEnrollmentContactCommand,
  StudentEnrollmentPersonalInformationCommand,
  StudentEnrollmentSubmittedDocumentsCommand,
  UpdateStudentCompleteCommand,
} from '../core/application/commands/student-enrollment.command';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

@ApiTags('Students')
@ApiBearerAuth()
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
/**
 * Diretriz LGPD e integridade referencial:
 * qualquer exclusão de estudante deve ser implementada no service como
 * SOFT DELETE (inativação) ou ANONIMIZAÇÃO dos dados pessoais.
 * Hard delete não é permitido para preservar diários de classe, notas e relatórios históricos.
 */
export class StudentsController {
  constructor(
    private readonly createInterestedStudentService: CreateInterestedStudentService,
    private readonly createManyInterestedStudentsService: CreateManyInterestedStudentsService,
    private readonly enrollStudentCompleteService: EnrollStudentCompleteService,
    private readonly enrollManyStudentsService: EnrollManyStudentsService,
    private readonly getStudentService: GetStudentService,
    private readonly updateStudentCompleteService: UpdateStudentCompleteService,
    private readonly listStudentsService: ListStudentsService,
    private readonly listStudentsLookupService: ListStudentsLookupService,

    private readonly transactionManager: ITransactionManager,
  ) {}

  private mapPersonalInformation(
    value:
      | EnrollStudentDto['personalInformation']
      | UpdateStudentDto['personalInformation'],
  ): StudentEnrollmentPersonalInformationCommand {
    return {
      cpf: value?.cpf,
      birthDate: value?.birthDate,
      disability: value?.disability,
      ethnicityId: value?.ethnicityId,
      genderIdentityId: value?.genderIdentityId,
      sexualOrientationId: value?.sexualOrientationId,
      address: value?.address
        ? {
            zipCode: value.address.zipCode,
            street: value.address.street,
            number: value.address.number,
            complement: value.address.complement,
            neighborhood: value.address.neighborhood,
            city: value.address.city,
            state: value.address.state,
          }
        : undefined,
    };
  }

  private mapSubmittedDocuments(
    value:
      | EnrollStudentDto['submittedDocuments']
      | UpdateStudentDto['submittedDocuments'],
  ): StudentEnrollmentSubmittedDocumentsCommand {
    return {
      identityCard: value?.identityCard,
      proofOfResidence: value?.proofOfResidence,
      proofOfSchooling: value?.proofOfSchooling,
      other: value?.other,
    };
  }

  private mapContacts(
    value:
      | Array<{
          id?: string;
          name?: string;
          relationship?: string;
          phone?: string;
          type?: string;
        }>
      | undefined,
  ): StudentEnrollmentContactCommand[] | undefined {
    return value?.map((contact) => ({
      id: contact.id,
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      type: contact.type,
    }));
  }

  private toEnrollStudentCommand(
    dto: EnrollStudentDto,
  ): EnrollStudentCompleteCommand {
    return {
      name: dto.name,
      socialName: dto.socialName,
      email: dto.email,
      phone: dto.phone,
      courseName: dto.courseName,
      allergies: dto.allergies,
      educationalLevelId: dto.educationalLevelId,
      cpf: dto.personalInformation?.cpf,
      personalInformation: this.mapPersonalInformation(dto.personalInformation),
      submittedDocuments: this.mapSubmittedDocuments(dto.submittedDocuments),
      contacts: this.mapContacts(dto.contacts),
    };
  }

  private toUpdateStudentCommand(
    dto: UpdateStudentDto,
  ): UpdateStudentCompleteCommand {
    return {
      name: dto.name,
      socialName: dto.socialName,
      phone: dto.phone,
      email: dto.email,
      allergies: dto.allergies,
      status: dto.status,
      educationalLevelId: dto.educationalLevelId,
      personalInformation: dto.personalInformation
        ? this.mapPersonalInformation(dto.personalInformation)
        : undefined,
      submittedDocuments: dto.submittedDocuments
        ? this.mapSubmittedDocuments(dto.submittedDocuments)
        : undefined,
      contacts: this.mapContacts(dto.contacts),
    };
  }

  @Get()
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Listar estudantes',
    description:
      'Retorna uma lista paginada de estudantes com filtros de status e opções de ordenação.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de estudantes retornada com sucesso.',
    type: ListStudentsResponseDto,
  })
  async list(@Query() query: ListStudentsQueryDto) {
    const page = Number(query.page ?? 0);
    const pageSize = Number(query.pageSize ?? 10);
    const orderBy = (query.orderBy ?? 'createdAt') as
      | 'name'
      | 'status'
      | 'createdAt'
      | 'updatedAt';
    const order = query.order ?? 'desc';
    const search = query.search?.trim() || undefined;

    const statusFilter =
      query.status === StudentStatusFilter.ALL || !query.status
        ? undefined
        : (query.status as unknown as StudentStatus);

    const result = await this.listStudentsService.execute({
      page,
      pageSize,
      status: statusFilter,
      search,
      orderBy,
      order,
    });

    const items = result.data.map((student) =>
      StudentListItemDto.fromEntity(student),
    );

    return ListStudentsResponseDto.create(items, page, pageSize, result.total);
  }

  @Post('interested')
  @ApiOperation({ summary: 'Cadastrar estudante como interessado' })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 201,
    description: 'Estudante cadastrado como interessado com sucesso.',
    type: StudentResponseDto,
  })
  async createInterested(@Body() dto: CreateInterestedStudentDto) {
    const student = await this.transactionManager.run(() =>
      this.createInterestedStudentService.execute(dto),
    );
    return StudentResponseDto.fromEntity(student);
  }

  @Post('interested/batch')
  @ApiOperation({ summary: 'Cadastrar múltiplos estudantes como interessados' })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 201,
    description: 'Estudantes cadastrados como interessados com sucesso.',
    type: CreateManyInterestedStudentsResponseDto,
  })
  async createManyInterested(
    @Body() dto: CreateManyInterestedStudentsDto,
  ): Promise<CreateManyInterestedStudentsResponseDto> {
    const result = await this.transactionManager.run(async () =>
      this.createManyInterestedStudentsService.execute(dto.students),
    );
    return CreateManyInterestedStudentsResponseDto.fromResult(result);
  }

  @Post('enroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Matricular estudante' })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 200,
    description: 'Estudante matriculado com sucesso.',
    type: StudentResponseDto,
  })
  async enroll(@Body() dto: EnrollStudentDto) {
    return this.transactionManager.run(async () => {
      const enrolledStudent = await this.enrollStudentCompleteService.execute(
        this.toEnrollStudentCommand(dto),
      );
      return StudentResponseDto.fromEntity(enrolledStudent);
    });
  }

  @Post('enroll/batch')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Matricular múltiplos estudantes',
  })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 201,
    description: 'Todos os estudantes foram matriculados com sucesso.',
    type: EnrollManyStudentsResponseDto,
  })
  @ApiStandardErrors([400])
  async enrollMany(
    @Body() dto: EnrollManyStudentsDto,
  ): Promise<EnrollManyStudentsResponseDto> {
    const commands = dto.students.map((studentDto) =>
      this.toEnrollStudentCommand(studentDto),
    );

    const result = await this.transactionManager.run(() =>
      this.enrollManyStudentsService.execute(commands),
    );

    return EnrollManyStudentsResponseDto.fromResult(result);
  }

  @Get('lookup')
  @ApiOperation({ summary: 'Listar estudantes para lookup' })
  @ApiResponse({ status: 200, type: [StudentLookupResponseDto] })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  async lookup(): Promise<StudentLookupResponseDto[]> {
    const students = await this.listStudentsLookupService.execute();
    return students.map((student) =>
      StudentLookupResponseDto.fromDomain(student),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar detalhes do estudante' })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 200,
    description: 'Detalhes do estudante retornados com sucesso.',
    type: StudentResponseDto,
  })
  async get(@Param('id') id: string) {
    const student = await this.getStudentService.execute(id);
    return StudentResponseDto.fromEntity(student);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar estudante' })
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({
    status: 200,
    description: 'Estudante atualizado com sucesso.',
    type: StudentResponseDto,
  })
  async update(@Param('id') id: string, @Body() dto: UpdateStudentDto) {
    return this.transactionManager.run(async () => {
      const updatedStudent = await this.updateStudentCompleteService.execute(
        id,
        this.toUpdateStudentCommand(dto),
      );
      return StudentResponseDto.fromEntity(updatedStudent);
    });
  }
}
