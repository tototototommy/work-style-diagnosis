import { count, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { responses } from "@/db/schema";

export const PAGE_SIZE = 20;

/** 回答一覧（新しい順）。page は1始まり */
export async function listResponses(page: number) {
  const db = getDb();
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(responses)
      .orderBy(desc(responses.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(responses),
  ]);
  return { rows, total };
}

/** タイプ別の人数 */
export async function countByType() {
  return getDb()
    .select({ resultType: responses.resultType, count: count() })
    .from(responses)
    .groupBy(responses.resultType);
}

/** CSV出力用の全件（新しい順） */
export async function listAllResponses() {
  return getDb().select().from(responses).orderBy(desc(responses.createdAt));
}
