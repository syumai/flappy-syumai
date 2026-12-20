import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getDb() {
  const { DB } = env as Cloudflare.Env & { DB?: D1Database };
  if (!DB) {
    throw new Error(
      "Configure the DB binding in cloudflare.config.ts before using the D1 example."
    );
  }

  return drizzle(DB, { schema });
}
