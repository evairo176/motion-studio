import { PrismaClient } from "@prisma/client";

/** Satu instance Prisma untuk seluruh proses. */
export const prisma = new PrismaClient();
