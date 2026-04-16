import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AppointmentBooking } from './entities/appointment-booking.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(AppointmentBooking)
    private readonly appointmentBookingRepository: Repository<AppointmentBooking>,
  ) {}

  async findBookedSlotsForDoctor(doctorId: string, bookingDate: string) {
    return this.appointmentBookingRepository.find({
      where: {
        doctor: { id: doctorId },
        bookingDate,
        status: 'BOOKED',
      },
    });
  }

  async countBookedWithinWindow(
    doctorId: string,
    bookingDate: string,
    windowStartTime: string,
    windowEndTime: string,
  ) {
    const bookedAppointments = await this.appointmentBookingRepository.find({
      where: {
        doctor: { id: doctorId },
        bookingDate,
        status: 'BOOKED',
      },
    });

    return bookedAppointments.filter(
      (booking) =>
        booking.startTime >= windowStartTime && booking.endTime <= windowEndTime,
    ).length;
  }
}