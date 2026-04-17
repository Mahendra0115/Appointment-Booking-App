import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppointmentBooking } from './entities/appointment-booking.entity';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { SchedulingModule } from 'src/scheduling/scheduling.module';
import { SlotsModule } from 'src/slots/slots.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AppointmentBooking]),
    UsersModule,
    SchedulingModule,
    forwardRef(() => SlotsModule),
  ],
  controllers: [BookingController],
  providers: [BookingService],
  exports: [BookingService],
})
export class BookingModule {}