---
to: test/<%= h.changeCase.lower(module) %>/<%= h.changeCase.param(name) %>.e2e-spec.ts
---
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { <%= h.changeCase.pascal(module) %>Module } from '../../src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module';
import { Prisma<%= h.changeCase.pascal(entity) %>Repository } from '../../src/modules/<%= h.changeCase.lower(module) %>/infra/database/prisma-<%= h.changeCase.param(entity) %>-repository.adapter';

describe('<%= h.changeCase.pascal(name) %> (E2E)', () => {
  let app: INestApplication;

  const mockRepository = {};

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [<%= h.changeCase.pascal(module) %>Module],
    })
      .overrideProvider(Prisma<%= h.changeCase.pascal(entity) %>Repository)
      .useValue(mockRepository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', async () => {
     expect(app).toBeDefined();
  });
});