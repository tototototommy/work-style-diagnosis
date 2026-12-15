import { questions, types } from "@/content/diagnosis";
import type { ResponseRow } from "@/db/schema";

/** CSVの1セル分。カンマ・改行・引用符を含む場合は囲む */
function cell(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

/**
 * 回答データをCSV文字列にする。列は content/diagnosis.ts の質問・タイプから作るので、
 * 質問数やタイプ数を変えても自動で追従する。Excelで文字化けしないようBOMを付ける。
 */
export function toCsv(rows: ResponseRow[]): string {
  const typeName = new Map(types.map((t) => [t.id, t.name]));
  const header = [
    "回答ID",
    "回答日時",
    "判定タイプID",
    "判定タイプ名",
    ...questions.map((q) => q.id + "の選択肢ID"),
    ...types.map((t) => t.name + "の点数"),
  ];

  const lines = rows.map((row) => {
    const chosen = new Map(row.answers.map((a) => [a.questionId, a.optionId]));
    return [
      row.id,
      row.createdAt.toISOString(),
      row.resultType,
      typeName.get(row.resultType) ?? "（現在は未定義のタイプ）",
      ...questions.map((q) => chosen.get(q.id) ?? ""),
      ...types.map((t) => row.scores[t.id] ?? 0),
    ];
  });

  return (
    "﻿" + [header, ...lines].map((r) => r.map(cell).join(",")).join("\r\n")
  );
}
