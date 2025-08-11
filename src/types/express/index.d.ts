import { PrismaClient } from "../../generated/prisma";

declare global {
  namespace Express {
    // Extend built-in User type
    interface User {
      id: string;
      email?: string;
    }

    // Extend Request type for both user and prisma
    interface Request {
      user?: User; // Optional for unauthenticated requests
      prisma: PrismaClient; // Available after middleware attaches it
    }
  }
}

export {};
