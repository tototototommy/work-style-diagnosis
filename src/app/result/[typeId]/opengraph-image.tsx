import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { diagnosisTitle, types } from "@/content/diagnosis";
import { loadJapaneseFont } from "@/lib/og-font";
import { findType } from "@/lib/scoring";

// SNSで推奨される 1200×630
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = diagnosisTitle;

export function generateImageMetadata() {
  return [{ id: "default", size, contentType, alt }];
}

export async function generateStaticParams() {
  return types.map((t) => ({ typeId: t.id }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ typeId: string }>;
}) {
  const type = findType((await params).typeId);
  if (!type) notFound();

  const font = await loadJapaneseFont(
    `${diagnosisTitle}あなたのタイプは${type.name}${type.catchphrase}`,
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #eef2ff 0%, #c7d2fe 100%)",
        fontFamily: "NotoSansJP",
        color: "#0f172a",
      }}
    >
      <div style={{ fontSize: 36, color: "#4f46e5" }}>{diagnosisTitle}</div>
      <div style={{ fontSize: 40, marginTop: 56, color: "#475569" }}>
        あなたのタイプは
      </div>
      <div style={{ fontSize: 96, marginTop: 16, color: "#3730a3" }}>
        {type.name}
      </div>
      <div style={{ fontSize: 48, marginTop: 40 }}>{type.catchphrase}</div>
    </div>,
    {
      ...size,
      fonts: [{ name: "NotoSansJP", data: font, weight: 700, style: "normal" }],
    },
  );
}
