import type { Metadata } from "next";
import Link from "next/link";
import { types } from "@/content/diagnosis";
import { PAGE_SIZE, countByType, listResponses } from "@/lib/admin-queries";

export const metadata: Metadata = {
  title: "管理画面",
  robots: { index: false, follow: false },
};

// 常に最新のデータを表示する
export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  dateStyle: "short",
  timeStyle: "medium",
});

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const raw = Number((await searchParams).page);
  const page = Number.isInteger(raw) && raw >= 1 ? raw : 1;

  const [{ rows, total }, byType] = await Promise.all([
    listResponses(page),
    countByType(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const typeName = new Map(types.map((t) => [t.id, t.name]));

  // 現在のタイプ定義の順に並べ、定義から消えたタイプのデータは末尾に出す
  const counts = new Map(byType.map((r) => [r.resultType, r.count]));
  const stats = [
    ...types.map((t) => ({
      id: t.id,
      name: t.name,
      count: counts.get(t.id) ?? 0,
    })),
    ...byType
      .filter((r) => !typeName.has(r.resultType))
      .map((r) => ({
        id: r.resultType,
        name: r.resultType + "（未定義）",
        count: r.count,
      })),
  ];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">管理画面</h1>
        <a
          href="/admin/export"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          CSVダウンロード
        </a>
      </div>

      <section className="mt-8">
        <h2 className="font-bold">タイプ別の人数（全{total}件）</h2>
        <div className="mt-3 overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">タイプ</th>
                <th className="px-4 py-2 text-right font-medium">人数</th>
                <th className="px-4 py-2 text-right font-medium">割合</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-2">{s.name}</td>
                  <td className="px-4 py-2 text-right">{s.count}</td>
                  <td className="px-4 py-2 text-right">
                    {total === 0
                      ? "-"
                      : ((s.count / total) * 100).toFixed(1) + "%"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-bold">回答一覧（新しい順）</h2>
        <div className="mt-3 overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">回答日時（日本時間）</th>
                <th className="px-4 py-2 font-medium">判定タイプ</th>
                <th className="px-4 py-2 font-medium">回答</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    まだ回答がありません
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-2 whitespace-nowrap">
                    {dateFormat.format(row.createdAt)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {typeName.get(row.resultType) ?? row.resultType}
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-500">
                    {row.answers
                      .map((a) => a.questionId + ":" + a.optionId)
                      .join(" ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <nav className="mt-4 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link
              href={"/admin?page=" + (page - 1)}
              className="text-indigo-600 underline"
            >
              ← 新しい方へ
            </Link>
          ) : (
            <span />
          )}
          <span className="text-slate-500">
            {page} / {totalPages} ページ
          </span>
          {page < totalPages ? (
            <Link
              href={"/admin?page=" + (page + 1)}
              className="text-indigo-600 underline"
            >
              古い方へ →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </section>
    </main>
  );
}
