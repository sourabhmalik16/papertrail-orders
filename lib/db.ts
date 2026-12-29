import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { databaseUrl } from "./databaseUrl";
import { PrismaClient } from "./generated/prisma/client";

export function createDb(url: string = databaseUrl) {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

export type Db = ReturnType<typeof createDb>;

// Next.js reloads modules in development; keep one client across reloads.
const globals = globalThis as unknown as { db?: Db };

export const db = globals.db ?? createDb();
if (process.env.NODE_ENV !== "production") globals.db = db;
