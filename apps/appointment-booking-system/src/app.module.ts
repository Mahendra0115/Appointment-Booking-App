import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health/health.controller';

import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AccessTestModule } from './access-test/access-test.module';
import { DoctorModule } from './doctor/doctor.module';
import { PatientModule } from './patient/patient.module';
import { DiscoveryModule } from './discovery/discovery.module';
import { AvailabilityModule } from './availability/availability.module';   // update

import { SchedulingModule } from './scheduling/scheduling.module';

import { BookingModule } from './booking/booking.module';
import { SlotsModule } from './slots/slots.module';
import { ReschedulingModule } from './rescheduling/rescheduling.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig],
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');

        if (databaseUrl) {
          return {
            type: 'postgres' as const,
            url: databaseUrl,
            autoLoadEntities: true,
            synchronize: true,
            ssl: {
              rejectUnauthorized: false,
            },
          };
        }

        return {
          type: 'postgres' as const,
          host: configService.get<string>('DB_HOST'),
          port: Number(configService.get<string>('DB_PORT', '5432')),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_NAME'),
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),


    UsersModule,
    AuthModule,
    AccessTestModule,
    DoctorModule,
    PatientModule,
    DiscoveryModule,
    AvailabilityModule,
    BookingModule,
    SlotsModule,
    SchedulingModule,
    ReschedulingModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],

})

export class AppModule {}