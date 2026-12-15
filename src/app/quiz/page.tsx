import type { Metadata } from "next";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = { title: "診断中" };

export default function QuizPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-8">
      <Quiz />
    </main>
  );
}
