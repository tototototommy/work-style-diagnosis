import { describe, expect, it } from "vitest";
import { questions, types } from "@/content/diagnosis";
import { isCompleteAnswers, judge, type Answer } from "./scoring";

/** 各質問で、指定タイプに点が入る選択肢を選んだ回答を作る */
function answersFavoring(typeId: string): Answer[] {
  return questions.map((q) => {
    const option =
      q.options.find((o) => (o.scores[typeId] ?? 0) > 0) ?? q.options[0];
    return { questionId: q.id, optionId: option.id };
  });
}

describe("judge", () => {
  it("各タイプの得点を集計して最大のタイプを返す", () => {
    const answers: Answer[] = [
      { questionId: "q1", optionId: "b" }, // planner +2
      { questionId: "q3", optionId: "a" }, // planner +2
      { questionId: "q7", optionId: "d" }, // planner +2
      { questionId: "q2", optionId: "a" }, // leader +2
    ];
    const result = judge(answers);
    expect(result.resultType).toBe("planner");
    expect(result.scores.planner).toBe(6);
    expect(result.scores.leader).toBe(2);
  });

  it("1つの選択肢が複数タイプに加点する場合も反映される", () => {
    const result = judge([{ questionId: "q3", optionId: "d" }]); // leader+1, creator+1
    expect(result.scores.leader).toBe(1);
    expect(result.scores.creator).toBe(1);
  });

  it("同点のときはタイプ定義の並び順で先のものを選ぶ", () => {
    // creator と leader が同点 → types では leader が先
    const result = judge([{ questionId: "q3", optionId: "d" }]);
    expect(result.resultType).toBe("leader");
  });

  it("回答が空のときも全タイプ0点で先頭タイプになる", () => {
    const result = judge([]);
    expect(result.resultType).toBe(types[0].id);
    expect(Object.values(result.scores).every((s) => s === 0)).toBe(true);
  });

  it("scores には全タイプのキーが含まれる", () => {
    const result = judge(answersFavoring("supporter"));
    expect(Object.keys(result.scores)).toEqual(types.map((t) => t.id));
  });

  it("全タイプが、そのタイプを狙った回答で到達できる", () => {
    for (const t of types) {
      expect(judge(answersFavoring(t.id)).resultType).toBe(t.id);
    }
  });

  it("存在しない選択肢のIDは例外にする", () => {
    expect(() => judge([{ questionId: "q1", optionId: "zzz" }])).toThrow();
    expect(() => judge([{ questionId: "nope", optionId: "a" }])).toThrow();
  });
});

describe("isCompleteAnswers", () => {
  it("全質問に1回ずつ答えていれば true", () => {
    expect(isCompleteAnswers(answersFavoring("leader"))).toBe(true);
  });

  it("不足・重複・未知のIDは false", () => {
    const full = answersFavoring("leader");
    expect(isCompleteAnswers(full.slice(1))).toBe(false);
    expect(isCompleteAnswers([...full.slice(1), full[1]])).toBe(false);
    expect(
      isCompleteAnswers([
        ...full.slice(1),
        { questionId: "q1", optionId: "zzz" },
      ]),
    ).toBe(false);
  });
});

describe("コンテンツの整合性", () => {
  it("選択肢の加点先は存在するタイプIDだけ", () => {
    const typeIds = new Set(types.map((t) => t.id));
    for (const q of questions)
      for (const o of q.options)
        for (const id of Object.keys(o.scores))
          expect(typeIds.has(id)).toBe(true);
  });

  it("質問IDとタイプIDが重複していない", () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(new Set(types.map((t) => t.id)).size).toBe(types.length);
  });
});
