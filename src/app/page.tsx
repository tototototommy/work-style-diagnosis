import Link from "next/link";
import {
  diagnosisDescription,
  diagnosisTitle,
  questions,
  types,
} from "@/content/diagnosis";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12 text-center">
      <p className="text-sm font-medium tracking-wide text-indigo-600">
        全{questions.length}問 ・ 約1分
      </p>
      <h1 className="mt-3 text-3xl leading-tight font-bold">
        {diagnosisTitle}
      </h1>
      <p className="mt-4 text-slate-600">{diagnosisDescription}</p>

      <ul className="mt-8 flex flex-wrap justify-center gap-2">
        {types.map((t) => (
          <li
            key={t.id}
            className="rounded-full bg-white px-3 py-1 text-xs text-slate-600 shadow-sm ring-1 ring-slate-200"
          >
            {t.name}
          </li>
        ))}
      </ul>

      <Link
        href="/quiz"
        className="mt-10 rounded-xl bg-indigo-600 px-6 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-indigo-700"
      >
        診断をはじめる
      </Link>
      <p className="mt-4 text-xs text-slate-500">
        氏名やメールアドレスの入力は不要です。
      </p>
    </main>
  );
}
