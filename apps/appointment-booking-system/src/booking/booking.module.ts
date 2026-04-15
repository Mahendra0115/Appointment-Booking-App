import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppointmentBooking } from './entities/appointment-booking.entity';
import { BookingService } from './booking.service';

@Module({
  imports: [TypeOrmModule.forFeature([AppointmentBooking])],
  providers: [BookingService],
  exports: [BookingService],
})
export class BookingModule {}