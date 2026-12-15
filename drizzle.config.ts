import { defineConfig } from "drizzle-kit";

// ローカルでは .env.local から読み込む（Vercel等では環境変数が直接入っている）
try {
  process.loadEnvFile(".env.local");
} catch {
  // ファイルがなければ何もしない
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
