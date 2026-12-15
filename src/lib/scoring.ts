import {
  questions as defaultQuestions,
  types as defaultTypes,
  type DiagnosisType,
  type Question,
} from "@/content/diagnosis";

/** 1問ぶんの回答。DBにもこの形で保存する */
export type Answer = { questionId: string; optionId: string };

export type DiagnosisResult = {
  /** 判定されたタイプID */
  resultType: string;
  /** タイプIDごとの合計点 */
  scores: Record<string, number>;
};

/**
 * 回答から各タイプの合計点を計算し、最大点のタイプを返す純粋関数。
 * 同点のときは types の並び順で先のタイプを優先する。
 * 存在しない質問・選択肢のIDが含まれる場合は例外を投げる。
 */
export function judge(
  answers: Answer[],
  questions: Question[] = defaultQuestions,
  types: DiagnosisType[] = defaultTypes,
): DiagnosisResult {
  const scores: Record<string, number> = Object.fromEntries(
    types.map((t) => [t.id, 0]),
  );

  for (const { questionId, optionId } of answers) {
    const option = questions
      .find((q) => q.id === questionId)
      ?.options.find((o) => o.id === optionId);
    if (!option) {
      throw new Error(`不明な回答です: ${questionId}/${optionId}`);
    }
    for (const [typeId, point] of Object.entries(option.scores)) {
      if (typeId in scores) scores[typeId] += point;
    }
  }

  // reduce は先に出たタイプを残すので、同点なら並び順が先のタイプが勝つ
  const resultType = types.reduce((best, t) =>
    scores[t.id] > scores[best.id] ? t : best,
  ).id;

  return { resultType, scores };
}

/** 全質問に1つずつ回答済みで、重複や未知のIDがないかを確認する（API入力の検証用） */
export function isCompleteAnswers(
  answers: Answer[],
  questions: Question[] = defaultQuestions,
): boolean {
  if (answers.length !== questions.length) return false;
  return questions.every((q) => {
    const matched = answers.filter((a) => a.questionId === q.id);
    return (
      matched.length === 1 &&
      q.options.some((o) => o.id === matched[0].optionId)
    );
  });
}

export function findType(
  typeId: string,
  types: DiagnosisType[] = defaultTypes,
): DiagnosisType | undefined {
  return types.find((t) => t.id === typeId);
}
