# 仕事の進め方タイプ診断

7つの質問に答えると、6タイプのうちどれかに判定される診断Webアプリです。
簡易ツールで作っていた診断を、自社ドメインの正式なWebアプリに作り直す案件を想定した **ポートフォリオ用デモ** です。

- 本番URL：https://work-style-diagnosis-one.vercel.app
- 管理画面：`/admin`（Basic認証。デモ用の認証情報は別途お伝えします）

## 機能一覧

| 機能 | 内容 |
|---|---|
| 診断フロー | トップ → 1問ずつ回答 → 結果。進捗バー・戻る操作あり。スマホ表示を基本に設計 |
| 判定ロジック | 選択肢ごとのタイプ別得点を合計し、最大のタイプを結果にする。同点はタイプ定義の並び順で先を優先 |
| 結果画面 | タイプ名・キャッチコピー・強み・注意点・向いている役割 |
| 結果画像の自動生成 | `/result/[typeId]` ごとに 1200×630 のOG画像を自動生成（SNSシェア時に表示） |
| SNSシェア | X / LINE / Facebook / リンクをコピー |
| 公式LINE導線 | 結果画面のボタン。`NEXT_PUBLIC_LINE_URL` 未設定なら非表示 |
| 回答データの保存 | 回答・判定タイプ・点数・日時をDBに保存。**個人情報は一切取得しません** |
| 管理画面 | 回答一覧（新しい順・ページ送り）、タイプ別の人数と割合、CSVダウンロード |
| 管理画面の保護 | Basic認証（`ADMIN_USER` / `ADMIN_PASSWORD`）。未設定のときはアクセスを拒否 |

## 技術構成

| 項目 | 採用 |
|---|---|
| フレームワーク | Next.js（App Router）+ TypeScript |
| スタイル | Tailwind CSS |
| DB / ORM | Neon（PostgreSQL）+ Drizzle ORM |
| OG画像 | `next/og`（ImageResponse） |
| テスト | Vitest |
| ホスティング | Vercel |

## 構成図

```
ブラウザ
  │
  ├─ /                      トップ
  ├─ /quiz                  診断（クライアントで1問ずつ回答）
  │     └─ POST /api/responses ──► 回答を検証・サーバーで再判定 ──► Neon (responses)
  ├─ /result/[typeId]       結果（静的生成）＋ OG画像（opengraph-image）
  └─ /admin, /admin/export  管理画面・CSV（src/proxy.ts で Basic 認証）
```

```
src/
├─ content/diagnosis.ts     質問・選択肢・点数・タイプ定義（変更はここだけ）
├─ lib/scoring.ts           判定ロジック（純粋関数）とテスト
├─ lib/csv.ts               CSV生成
├─ lib/admin-queries.ts     管理画面用のDB検索
├─ db/                      Drizzle のスキーマと接続
├─ proxy.ts                 /admin の Basic 認証
├─ components/              Quiz / ShareButtons
└─ app/                     各ページ・API・OG画像
drizzle/                    マイグレーションSQL
```

## ローカルで動かす

必要なもの：Node.js（LTS）、npm、Neon の無料アカウント（回答保存・管理画面を試す場合）

```bash
npm install
cp .env.example .env.local   # 値を入力する
npm run db:migrate           # テーブルを作成（DATABASE_URL が必要）
npm run dev                  # http://localhost:3000
```

### 環境変数

| 名前 | 内容 |
|---|---|
| `DATABASE_URL` | Neon の接続文字列 |
| `ADMIN_USER` / `ADMIN_PASSWORD` | 管理画面のBasic認証 |
| `NEXT_PUBLIC_SITE_URL` | 公開URL（OG画像・シェアURLに使用） |
| `NEXT_PUBLIC_LINE_URL` | 公式LINEのURL（任意。未設定ならボタン非表示） |

`.env.local` は Git に含まれません。

### コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm test` | 判定ロジック・CSVのテスト |
| `npm run lint` / `npm run typecheck` | 静的チェック |
| `npm run db:generate` | スキーマ変更からマイグレーションを生成 |
| `npm run db:migrate` | マイグレーションをDBに適用 |

## 質問やタイプの変え方

**[`src/content/diagnosis.ts`](src/content/diagnosis.ts) を書き換えるだけ** です。

- 質問を増やす・減らす：`questions` の配列に要素を追加・削除
- タイプを増やす・減らす：`types` の配列を編集。選択肢の `scores` で加点するタイプIDを指定
- 同点時の優先順：`types` の並び順

進捗バー・結果画面・シェアページ・OG画像・管理画面・CSVの列は、すべてこのファイルから自動で作られます。
過去の回答は質問・選択肢・タイプを **ID** で保存しているので、内容を変えても過去データは読めます（既存のIDは変えないでください）。

## 設計上のポイント

- **判定はサーバーでも再計算**：保存時にクライアントの判定結果を信用せず、回答IDから再計算して保存します。
- **管理画面は閉じた状態が既定**：認証用の環境変数が未設定なら、誰も入れません。
- **個人情報を持たない**：保存するのは回答ID・判定・点数・日時のみです。
