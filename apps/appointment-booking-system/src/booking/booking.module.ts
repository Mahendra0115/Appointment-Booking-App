import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppointmentBooking } from './entities/appointment-booking.entity';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { UsersModule } from '../users/users.module';
import { SchedulingModule } from '../scheduling/scheduling.module';
import { SlotsModule } from '../slots/slots.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AppointmentBooking]),
    UsersModule,
    SchedulingModule,
    forwardRef(() => SlotsModule),
  ],
  providers: [BookingService],
  controllers: [BookingController],
  exports: [BookingService],
})
export class BookingModule {}