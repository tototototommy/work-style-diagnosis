/**
 * OG画像用の日本語フォントを取得する。
 * next/og の標準フォントは日本語を含まないため、Google Fonts から
 * 「画像に使う文字だけ」を含むサブセットを取得する（数十KB程度）。
 */
export async function loadJapaneseFont(text: string): Promise<ArrayBuffer> {
  const chars = encodeURIComponent([...new Set(text)].join(""));
  const cssRes = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${chars}`,
  );
  const css = await cssRes.text();
  const fontUrl = css.match(/src: url\((.+?)\) format/)?.[1];
  if (!fontUrl) throw new Error("フォントのURLを取得できませんでした");
  const fontRes = await fetch(fontUrl);
  if (!fontRes.ok) throw new Error("フォントを取得できませんでした");
  return fontRes.arrayBuffer();
}
