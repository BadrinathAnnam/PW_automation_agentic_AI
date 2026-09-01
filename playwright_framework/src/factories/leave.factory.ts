import { faker } from '@faker-js/faker';

export interface GeneratedLeaveRequest {
  leaveType: string;
  fromDate: string;
  toDate: string;
  comments: string;
}

export class LeaveFactory {
  static readonly LEAVE_TYPES = [
    'CAN - Bereavement',
    'CAN - FMLA',
    'CAN - Matrnity',
    'CAN - Personal',
    'CAN - Vacation',
    'US - Casual',
    'US - Medical',
  ];

  /**
   * Create dynamic leave request data
   */
  static create(overrides?: Partial<GeneratedLeaveRequest>): GeneratedLeaveRequest {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const fromDate = today.toISOString().split('T')[0];
    const toDate = nextWeek.toISOString().split('T')[0];

    return {
      leaveType: faker.helpers.arrayElement(this.LEAVE_TYPES),
      fromDate,
      toDate,
      comments: faker.lorem.sentence({ min: 4, max: 10 }),
      ...overrides,
    };
  }
}
