import { listAllResponses } from "@/lib/admin-queries";
import { toCsv } from "@/lib/csv";

// 常に最新のデータを返す
export const dynamic = "force-dynamic";

/** 回答データのCSVダウンロード（/admin 配下なので Basic 認証の対象） */
export async function GET() {
  const csv = toCsv(await listAllResponses());
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="responses-' + date + '.csv"',
    },
  });
}
