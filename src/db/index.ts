import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/** DB接続。DATABASE_URL が未設定のときは呼び出し時に分かりやすく失敗させる */
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("環境変数 DATABASE_URL が設定されていません");
  return drizzle(url, { schema });
}
