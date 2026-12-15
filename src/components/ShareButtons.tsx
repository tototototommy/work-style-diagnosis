"use client";

import { useState } from "react";

type Props = { url: string; text: string };

/** X・LINE・Facebook のシェアボタンと、リンクのコピー */
export function ShareButtons({ url, text }: Props) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);

  const links = [
    { label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    {
      label: "LINE",
      href: `https://social-plugins.line.me/lineit/share?url=${u}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
  ];

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const buttonClass =
    "rounded-lg bg-white px-3 py-3 text-center text-sm font-medium shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-400";

  return (
    <div className="grid grid-cols-2 gap-3">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
        >
          {l.label}
        </a>
      ))}
      <button type="button" onClick={copy} className={buttonClass}>
        {copied ? "コピーしました" : "リンクをコピー"}
      </button>
    </div>
  );
}
