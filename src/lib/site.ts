/** 公開URL（末尾スラッシュなし）。OG画像やシェアURLの組み立てに使う */
export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (url) return url.replace(/\/$/, "");
  // Vercelのプレビュー環境では自動で設定されるURLを使う
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/** 公式LINEのURL。未設定なら undefined（ボタンは非表示にする） */
export function getLineUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_LINE_URL || undefined;
}
