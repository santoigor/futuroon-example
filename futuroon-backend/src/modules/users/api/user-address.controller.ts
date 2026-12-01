import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

// Services
import { CreateAddressService } from '../core/application/create-address.service';
import { GetAddressService } from '../core/application/get-address.service';
import { UpdateAddressService } from '../core/application/update-address.service';

// DTOs API (com Swagger)
import { AddressResponseDto } from './dtos/address.response.dto';
import { CreateAddressDto, UpdateAddressDto } from './dtos/address.request.dto';

import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';

@ApiTags('User Addresses')
@ApiBearerAuth()
@Controller('users/addresses')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UserAddressController {
  constructor(
    private readonly createAddressService: CreateAddressService,
    private readonly getAddressService: GetAddressService,
    private readonly updateAddressService: UpdateAddressService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Criar novo endereço',
    description:
      'Cria um registro de endereço e retorna o ID para ser vinculado ao perfil.',
  })
  @ApiResponse({
    status: 201,
    description: 'Endereço criado com sucesso.',
    type: AddressResponseDto,
  })
  @ApiStandardErrors([400, 401])
  async create(@Body() dto: CreateAddressDto): Promise<AddressResponseDto> {
    const address = await this.transactionManager.run(() =>
      this.createAddressService.execute(dto),
    );
    return new AddressResponseDto(address);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar endereço por ID' })
  @ApiResponse({
    status: 200,
    description: 'Endereço encontrado.',
    type: AddressResponseDto,
  })
  @ApiStandardErrors([401, 404])
  async get(@Param('id') id: string): Promise<AddressResponseDto> {
    const address = await this.getAddressService.execute(id);
    return new AddressResponseDto(address);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar endereço' })
  @ApiResponse({
    status: 200,
    description: 'Endereço atualizado com sucesso.',
    type: AddressResponseDto,
  })
  @ApiStandardErrors([400, 401, 404])
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ): Promise<AddressResponseDto> {
    const address = await this.transactionManager.run(() =>
      this.updateAddressService.execute({
        ...dto,
        id,
      }),
    );
    return new AddressResponseDto(address);
  }
}
