import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppointmentBooking } from './entities/appointment-booking.entity';
import { BookingService } from './booking.service';
import { SlotsModule } from '../slots/slots.module';
import { UsersModule } from '../users/users.module';
import { SchedulingModule } from '../scheduling/scheduling.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AppointmentBooking]),
    UsersModule,
    forwardRef(() => SlotsModule),
    SchedulingModule,
  ],
  providers: [BookingService],
  exports: [BookingService],
})
export class BookingModule {}
