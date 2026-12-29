import { readFileSync } from "node:fs";
import { createDb } from "../lib/db";
import { cleanOrder } from "../lib/importOrders";

// Loads orders.json into an empty database. With --reset it clears the database first.
const db = createDb();

if (process.argv.includes("--reset")) await db.order.deleteMany();

if ((await db.order.count()) > 0) {
  console.log("Database already has orders, leaving it as it is.");
} else {
  const raw = JSON.parse(readFileSync(new URL("../orders.json", import.meta.url), "utf8"));
  const { count } = await db.order.createMany({ data: raw.map(cleanOrder) });
  console.log(`Loaded ${count} orders.`);
}

await db.$disconnect();
