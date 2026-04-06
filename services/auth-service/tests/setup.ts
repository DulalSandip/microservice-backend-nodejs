// Mock environment variables
process.env.JWT_SECRET = "jwt-secret-key-for-development";
process.env.JWT_REFRESH_SECRET = "jwt-refresh-secret-key-for-development";
process.env.JWT_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";
process.env.BCRYPT_ROUNDS = "10";
process.env.NODE_ENV = "test";

//Mock prisma client
const mockPrismaClient = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findmany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    deletemany: jest.fn(),
  },

  $disconnect: jest.fn(),
  $connect: jest.fn(),
};

// Mock database module
jest.mock("../src/database.ts", () => mockPrismaClient);

//mock test utils
global.mockPrisma = mockPrismaClient;

// helper function to reset mocks before each tests run

export function resetAllMocks() {
  Object.values(mockPrismaClient.user).forEach((mock) => {
    if (jest.isMockFunction(mock)) {
      mock.mockReset();
    }
  });

  Object.values(mockPrismaClient.refreshToken).forEach((mock) => {
    if (jest.isMockFunction(mock)) {
      mock.mockReset();
    }
  });
}

declare global {
  var mockPrisma: typeof mockPrismaClient;
}
