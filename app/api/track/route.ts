import { errorResponse, readJson } from "@/lib/api";
import { TODAY } from "@/lib/clock";
import { db } from "@/lib/db";
import { trackOrder } from "@/lib/tracking";

// POST rather than GET, so the customer's email stays out of URLs and logs.
export async function POST(request: Request) {
  try {
    return Response.json(await trackOrder(db, await readJson(request), TODAY));
  } catch (error) {
    return errorResponse(error);
  }
}
