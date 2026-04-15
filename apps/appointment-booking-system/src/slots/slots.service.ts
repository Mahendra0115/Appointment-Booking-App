import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DayOfWeek } from '../availability/enums/day-of-week.enum';
import { UsersService } from '../users/users.service';
import { AvailabilityOverride } from '../availability/entities/availability-override.entity';
import { RecurringAvailability } from '../availability/entities/recurring-availability.entity';
import { BookingService } from '../booking/booking.service';
import { ResolvedAvailabilityWindow } from './interfaces/resolved-availability-window.interface';

@Injectable()
export class SlotsService {
  constructor(
    @InjectRepository(RecurringAvailability)
    private readonly recurringAvailabilityRepository: Repository<RecurringAvailability>,

    @InjectRepository(AvailabilityOverride)
    private readonly availabilityOverrideRepository: Repository<AvailabilityOverride>,

    private readonly usersService: UsersService,
    private readonly bookingService: BookingService,
  ) {}

  async getAvailableSlotsForDoctor(
    doctorId: string,
    date: string,
    slotDuration: number,
  ) {
    const doctor = await this.usersService.findById(doctorId);

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    if (slotDuration <= 0) {
      throw new BadRequestException('slotDuration must be greater than 0');
    }

    const windows = await this.resolveAvailabilityForDate(doctorId, date);

    const generatedSlots = this.generateSlotsFromWindows(windows, slotDuration);

    const futureSlots = this.filterFutureSlots(date, generatedSlots);

    const bookedSlots = await this.bookingService.findBookedSlotsForDoctor(
      doctorId,
      date,
    );

    const availableSlots = futureSlots.filter((slot) => {
      return !bookedSlots.some(
        (booking) =>
          booking.startTime === slot.startTime && booking.endTime === slot.endTime,
      );
    });

    return {
      doctorId,
      date,
      slotDuration,
      slots: availableSlots,
    };
  }

  private async resolveAvailabilityForDate(
    doctorId: string,
    date: string,
  ): Promise<ResolvedAvailabilityWindow[]> {
    const overrides = await this.availabilityOverrideRepository.find({
      where: {
        doctor: { id: doctorId },
        overrideDate: date,
      },
      order: { startTime: 'ASC' },
    });

    if (overrides.length > 0) {
      return overrides.map((override) => ({
        startTime: override.startTime,
        endTime: override.endTime,
      }));
    }

    const dayOfWeek = this.getDayOfWeekFromDate(date);

    const recurringAvailabilities = await this.recurringAvailabilityRepository.find({
      where: {
        doctor: { id: doctorId },
        dayOfWeek,
      },
      order: { startTime: 'ASC' },
    });

    return recurringAvailabilities.map((availability) => ({
      startTime: availability.startTime,
      endTime: availability.endTime,
    }));
  }

  private generateSlotsFromWindows(
    windows: ResolvedAvailabilityWindow[],
    slotDuration: number,
  ) {
    const slots: Array<{ startTime: string; endTime: string }> = [];

    for (const window of windows) {
      let currentStartMinutes = this.timeToMinutes(window.startTime);
      const windowEndMinutes = this.timeToMinutes(window.endTime);

      while (currentStartMinutes + slotDuration <= windowEndMinutes) {
        const slotStart = this.minutesToTime(currentStartMinutes);
        const slotEnd = this.minutesToTime(currentStartMinutes + slotDuration);

        slots.push({
          startTime: slotStart,
          endTime: slotEnd,
        });

        currentStartMinutes += slotDuration;
      }
    }

    return slots;
  }

  private filterFutureSlots(
    date: string,
    slots: Array<{ startTime: string; endTime: string }>,
  ) {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    if (date > today) {
      return slots;
    }

    if (date < today) {
      return [];
    }

    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return slots.filter((slot) => this.timeToMinutes(slot.startTime) > currentMinutes);
  }

 private getDayOfWeekFromDate(date: string): DayOfWeek {
  const dayIndex = new Date(date).getDay();

  const days: DayOfWeek[] = [
    DayOfWeek.SUNDAY,
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY,
  ];

  return days[dayIndex];
}

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60)
      .toString()
      .padStart(2, '0');
    const minutes = (totalMinutes % 60).toString().padStart(2, '0');

    return `${hours}:${minutes}`;
  }
}