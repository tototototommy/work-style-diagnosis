import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { Answer } from "@/lib/scoring";

/**
 * 診断の回答データ。個人情報（氏名・メール等）は保存しない。
 * 質問内容が後で変わっても読めるよう、質問・選択肢・タイプはIDで保存する。
 */
export const responses = pgTable(
  "responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    answers: jsonb("answers").$type<Answer[]>().notNull(),
    resultType: text("result_type").notNull(),
    scores: jsonb("scores").$type<Record<string, number>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  // 管理画面の「新しい順」表示を速くする
  (table) => [index("responses_created_at_idx").on(table.createdAt)],
);

export type ResponseRow = typeof responses.$inferSelect;
