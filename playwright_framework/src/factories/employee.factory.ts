import { faker } from '@faker-js/faker';

export interface GeneratedEmployee {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
  username: string;
  password: string;
  jobTitle: string;
}

export class EmployeeFactory {
  /**
   * Create a single random employee data payload
   */
  static create(overrides?: Partial<GeneratedEmployee>): GeneratedEmployee {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const employeeId = faker.number.int({ min: 10000, max: 99999 }).toString();

    return {
      firstName,
      middleName: faker.person.middleName(),
      lastName,
      employeeId,
      username: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${employeeId}`,
      password: `Pass@${faker.internet.password({ length: 10 })}!`,
      jobTitle: faker.person.jobTitle(),
      ...overrides,
    };
  }

  /**
   * Create multiple random employee payloads
   */
  static createMany(count: number): GeneratedEmployee[] {
    return Array.from({ length: count }, () => this.create());
  }
}
