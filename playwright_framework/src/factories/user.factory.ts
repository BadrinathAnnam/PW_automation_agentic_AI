import { faker } from '@faker-js/faker';

export const UserFactory = {
    createRandomUser: () => ({
        username: faker.internet.username(),
        email: faker.internet.email(),
        password: faker.internet.password({ length: 10 }),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
    }),
};
