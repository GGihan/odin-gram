import 'dotenv/config';
import { vi, beforeAll, afterAll, beforeEach } from 'vitest';
// import { resetDb } from "./helpers/resetDb.js";
// import { setIO } from "../src/sockets/socket.js";
// import { resetMockIO } from "./helpers/resetMockIO.js";

export const mockIO = {
  emit: vi.fn(),
  to: vi.fn().mockReturnThis(),
  in: vi.fn().mockReturnThis(),
  fetchSockets: vi.fn().mockResolvedValue([]),
};

// beforeAll(() => {
//   setIO(mockIO as any);
// });

// afterAll(() => {
//   setIO(null);
// });

// // Wipe the database test data before each test to guarantee test isolation
// beforeEach(async () => {
//   await resetDb();
//   resetMockIO();
// });
