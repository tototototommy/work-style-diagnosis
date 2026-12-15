import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { diagnosisTitle, types } from "@/content/diagnosis";
import { findType } from "@/lib/scoring";
import { getLineUrl, getSiteUrl } from "@/lib/site";

export function generateStaticParams() {
  return types.map((t) => ({ typeId: t.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/result/[typeId]">): Promise<Metadata> {
  const type = findType((await params).typeId);
  if (!type) return {};
  const title = `${type.name}｜${diagnosisTitle}`;
  return {
    title,
    description: type.catchphrase,
    // OG画像は同じフォルダの opengraph-image.tsx が自動で設定される
    openGraph: { title, description: type.catchphrase },
  };
}

export default async function ResultPage({
  params,
}: PageProps<"/result/[typeId]">) {
  const type = findType((await params).typeId);
  if (!type) notFound();

  const lineUrl = getLineUrl();
  const shareUrl = `${getSiteUrl()}/result/${type.id}`;

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-8">
      <p className="text-center text-sm text-slate-500">あなたのタイプは…</p>
      <h1 className="mt-2 text-center text-3xl font-bold text-indigo-700">
        {type.name}
      </h1>
      <p className="mt-3 text-center text-lg font-medium">{type.catchphrase}</p>

      <dl className="mt-8 space-y-4">
        <Item label="強み" value={type.strength} />
        <Item label="注意点" value={type.caution} />
        <Item label="向いている役割" value={type.role} />
      </dl>

      {lineUrl && (
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 block rounded-xl bg-[#06c755] px-6 py-4 text-center font-bold text-white shadow-sm transition hover:opacity-90"
        >
          公式LINEに登録して詳しい解説を受け取る
        </a>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-center text-sm font-medium text-slate-600">
          結果をシェアする
        </h2>
        <ShareButtons url={shareUrl} text={`私は「${type.name}」でした！`} />
      </section>

      <Link
        href="/quiz"
        className="mt-10 block text-center text-sm text-slate-500 underline"
      >
        もう一度診断する
      </Link>
    </main>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <dt className="text-xs font-medium text-indigo-600">{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}
