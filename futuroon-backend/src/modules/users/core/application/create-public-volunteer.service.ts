import {
  ConflictException,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  CreateVolunteerInput,
  CreatedVolunteerResult,
  IVolunteerRepository,
} from '../ports/volunteer-repository.port';

@Injectable()
export class CreatePublicVolunteerService {
  constructor(
    @Inject(IVolunteerRepository)
    private readonly volunteerRepository: IVolunteerRepository,
  ) {}

  async execute(input: CreateVolunteerInput): Promise<CreatedVolunteerResult> {
    try {
      return await this.volunteerRepository.createPublicVolunteer(input);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Já existe registro com dados únicos informados (e-mail/CPF).',
        );
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new UnprocessableEntityException(
          'Não foi possível concluir o cadastro de voluntário.',
        );
      }

      throw error;
    }
  }
}
