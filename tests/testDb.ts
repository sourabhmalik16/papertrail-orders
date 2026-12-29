import { readdirSync, readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { createDb } from "@/lib/db";
import { cleanOrder } from "@/lib/importOrders";

export const sampleOrders = JSON.parse(readFileSync("orders.json", "utf8")).map(cleanOrder);

/** A throwaway database built from the real migrations and the sample data. */
export async function createTestDb() {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "papertrail-")), "test.db");
  const sqlite = new Database(file);
  for (const entry of readdirSync("prisma/migrations", { withFileTypes: true })) {
    if (entry.isDirectory()) {
      sqlite.exec(readFileSync(`prisma/migrations/${entry.name}/migration.sql`, "utf8"));
    }
  }
  sqlite.close();

  const db = createDb(`file:${file}`);
  await db.order.createMany({ data: sampleOrders });
  return db;
}
