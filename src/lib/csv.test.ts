import { describe, expect, it } from "vitest";
import { questions, types } from "@/content/diagnosis";
import type { ResponseRow } from "@/db/schema";
import { toCsv } from "./csv";

const row: ResponseRow = {
  id: "11111111-1111-1111-1111-111111111111",
  answers: questions.map((q) => ({ questionId: q.id, optionId: "a" })),
  resultType: "leader",
  scores: { leader: 4 },
  createdAt: new Date("2026-01-02T03:04:05Z"),
};

describe("toCsv", () => {
  it("BOM付きで、列数は質問数・タイプ数に追従する", () => {
    const csv = toCsv([row]);
    expect(csv.startsWith("﻿")).toBe(true);
    const [header, line] = csv.slice(1).split("\r\n");
    const columns = 4 + questions.length + types.length;
    expect(header.split(",")).toHaveLength(columns);
    expect(line.split(",")).toHaveLength(columns);
    expect(line).toContain("2026-01-02T03:04:05.000Z");
  });

  it("未定義のタイプや点数のないタイプも壊れない", () => {
    const csv = toCsv([{ ...row, resultType: "removed", scores: {} }]);
    expect(csv).toContain("（現在は未定義のタイプ）");
  });

  it("データなしならヘッダーのみ", () => {
    expect(toCsv([]).split("\r\n")).toHaveLength(1);
  });
});
