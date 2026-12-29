import path from "node:path";

// Absolute, so the Prisma CLI and the running app always open the same file.
export const databaseUrl =
  process.env.DATABASE_URL ?? `file:${path.join(process.cwd(), "dev.db")}`;
