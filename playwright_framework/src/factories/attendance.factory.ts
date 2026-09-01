import { faker } from '@faker-js/faker';

export interface ShiftDefinition {
  shiftName: string;
  startTime: string;
  endTime: string;
  nominalHours: number;
}

export interface GeneratedPunchData {
  date: string;
  punchInTime: string;
  punchOutTime: string;
  note: string;
  latitude: number;
  longitude: number;
  withinGeofence: boolean;
}

export class AttendanceFactory {
  static readonly STANDARD_SHIFTS: ShiftDefinition[] = [
    { shiftName: 'Shift 1', startTime: '07:00 AM', endTime: '04:00 PM', nominalHours: 9 },
    { shiftName: 'Shift 2', startTime: '09:00 AM', endTime: '06:00 PM', nominalHours: 9 },
    { shiftName: 'Shift 3', startTime: '10:00 AM', endTime: '07:00 PM', nominalHours: 9 },
    { shiftName: 'Shift 4', startTime: '12:00 PM', endTime: '09:00 PM', nominalHours: 9 },
    { shiftName: 'Shift 5', startTime: '04:00 PM', endTime: '01:00 AM', nominalHours: 9 },
  ];

  /**
   * Generates dynamic punch data with geofencing coordinates
   */
  static createPunchData(overrides?: Partial<GeneratedPunchData>): GeneratedPunchData {
    const today = new Date().toISOString().split('T')[0];

    return {
      date: today,
      punchInTime: '09:00 AM',
      punchOutTime: '06:00 PM',
      note: faker.lorem.sentence({ min: 3, max: 8 }),
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
      withinGeofence: true,
      ...overrides,
    };
  }

  /**
   * Get shift details by name
   */
  static getShift(name: string): ShiftDefinition | undefined {
    return this.STANDARD_SHIFTS.find((s) => s.shiftName.toLowerCase() === name.toLowerCase());
  }
}
