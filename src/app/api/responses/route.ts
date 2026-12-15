import { getDb } from "@/db";
import { responses } from "@/db/schema";
import { isCompleteAnswers, judge, type Answer } from "@/lib/scoring";

/**
 * 回答の保存API。
 * 判定はクライアントの値を信用せず、サーバー側で回答から再計算して保存する。
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const answers = (body as { answers?: Answer[] } | null)?.answers;

  if (!Array.isArray(answers) || !isCompleteAnswers(answers)) {
    return Response.json(
      { error: "回答の形式が正しくありません" },
      { status: 400 },
    );
  }

  // 余計なフィールドを保存しないよう、IDだけを取り出し直す
  const cleanAnswers = answers.map(({ questionId, optionId }) => ({
    questionId,
    optionId,
  }));
  const { resultType, scores } = judge(cleanAnswers);

  try {
    await getDb()
      .insert(responses)
      .values({ answers: cleanAnswers, resultType, scores });
  } catch (error) {
    console.error("回答の保存に失敗しました", error);
    return Response.json({ error: "保存に失敗しました" }, { status: 500 });
  }

  return Response.json({ resultType }, { status: 201 });
}
