import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { UserLookupsController } from '@/modules/users/api/user-lookups.controller';
import { ListEthnicRacialService } from '@/modules/users/core/application/list-ethnic-racial.service';
import { ListGenderIdentitiesService } from '@/modules/users/core/application/list-gender-identities.service';
import { ListSexualOrientationsService } from '@/modules/users/core/application/list-sexual-orientations.service';
import { ListEducationalLevelsService } from '@/modules/users/core/application/list-educational-levels.service';

describe('UserLookupsController (e2e)', () => {
  let app: INestApplication;

  // Mock Data
  const mockEthnicService = {
    execute: jest.fn().mockResolvedValue([
      { id: 1, name: 'Parda', ethnicity: 'Mestiça' },
      { id: 2, name: 'Branca', ethnicity: 'Europeia' },
    ]),
  };

  const mockGenderService = {
    execute: jest.fn().mockResolvedValue([
      { id: 1, name: 'Feminino' },
      { id: 2, name: 'Masculino' },
    ]),
  };

  const mockSexualOrientationService = {
    execute: jest.fn().mockResolvedValue([
      { id: 1, name: 'Heterossexual' },
      { id: 2, name: 'Homossexual' },
    ]),
  };

  const mockEducationalLevelsService = {
    execute: jest.fn().mockResolvedValue([
      { id: 1, level: 'Fundamental Completo' },
      { id: 2, level: 'Médio Completo' },
    ]),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UserLookupsController],
      providers: [
        { provide: ListEthnicRacialService, useValue: mockEthnicService },
        { provide: ListGenderIdentitiesService, useValue: mockGenderService },
        {
          provide: ListSexualOrientationsService,
          useValue: mockSexualOrientationService,
        },
        {
          provide: ListEducationalLevelsService,
          useValue: mockEducationalLevelsService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/users/lookups/ethnic-racial (GET)', () => {
    return request(app.getHttpServer())
      .get('/users/lookups/ethnic-racial')
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body.length).toBe(2);
        expect(res.body[0]).toHaveProperty('name', 'Parda');
      });
  });

  it('/users/lookups/gender-identities (GET)', () => {
    return request(app.getHttpServer())
      .get('/users/lookups/gender-identities')
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body[0]).toHaveProperty('name', 'Feminino');
      });
  });

  it('/users/lookups/sexual-orientations (GET)', () => {
    return request(app.getHttpServer())
      .get('/users/lookups/sexual-orientations')
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body[0]).toHaveProperty('name', 'Heterossexual');
      });
  });

  it('/users/lookups/educational-levels (GET)', () => {
    return request(app.getHttpServer())
      .get('/users/lookups/educational-levels')
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body[0]).toHaveProperty('level', 'Fundamental Completo');
      });
  });
});
