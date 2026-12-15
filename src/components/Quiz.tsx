"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { questions } from "@/content/diagnosis";
import { judge, type Answer } from "@/lib/scoring";

/** 1問ずつ回答し、最後の回答で判定して結果ページへ移動する */
export function Quiz() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const index = answers.length;
  const question = questions[index];
  const progress = Math.round((index / questions.length) * 100);

  async function finish(finalAnswers: Answer[]) {
    setSubmitting(true);
    // 保存に失敗しても結果は見られるようにする（結果の判定はこの場でも行う）
    try {
      await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
    } catch {
      // 保存失敗は無視して結果へ進む
    }
    router.push(`/result/${judge(finalAnswers).resultType}`);
  }

  function select(optionId: string) {
    if (submitting) return;
    const next = [...answers, { questionId: question.id, optionId }];
    if (next.length === questions.length) {
      void finish(next);
    } else {
      setAnswers(next);
    }
  }

  if (submitting || !question) {
    return (
      <p className="py-24 text-center text-slate-600" role="status">
        結果を集計しています…
      </p>
    );
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
        <span>
          Q{index + 1} / {questions.length}
        </span>
        <span>{progress}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div
          className="h-full bg-indigo-600 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <h1 className="mt-8 text-xl leading-snug font-bold">{question.text}</h1>

      <ul className="mt-6 space-y-3">
        {question.options.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              onClick={() => select(option.id)}
              className="w-full rounded-xl bg-white px-4 py-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-400 active:bg-indigo-50"
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setAnswers(answers.slice(0, -1))}
        disabled={index === 0}
        className="mt-8 text-sm text-slate-500 underline disabled:invisible"
      >
        ← 前の質問に戻る
      </button>
    </div>
  );
}
