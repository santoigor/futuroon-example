import { PermissionsModule } from './modules/permissions/infra/permissions.module';
import { AcademicModule } from './modules/academic/infra/academic.module';
import { StudentsModule } from './modules/students/infra/students.module';
import { AuthModule } from './modules/auth/infra/auth.module';
import { UsersModule } from './modules/users/infra/users.module';
import { HealthModule } from './modules/health/infra/health.module';
import { DeveloperModule } from './modules/developer/infra/developer.module';
import { InstructorModule } from './modules/instructor/infra/instructor.module';
import { AdminImpactModule } from './modules/admin-impact/infra/admin-impact.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './shared/infra/database/database.module';
import { ObservabilityModule } from './shared/infra/observability/observability.module';
import { envSchema } from './env';
import { GlobalExceptionFilter } from './shared/infra/http/filters/global-exception.filter';

@Module({
  imports: [
    PermissionsModule,
    AuthModule,
    UsersModule,
    HealthModule,
    DeveloperModule,
    ConfigModule.forRoot({
      envFilePath: [`.env.${process.env.NODE_ENV}`, '.env'],
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),

    ObservabilityModule,
    DatabaseModule,
    AcademicModule,
    StudentsModule,
    InstructorModule,
    AdminImpactModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
