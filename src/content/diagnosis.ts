/**
 * 診断の中身（タイプ定義・質問・選択肢・点数）をすべてこのファイルに集約する。
 * ここを書き換えるだけで、質問数やタイプ数を変更できる。
 * 画面側・判定ロジック側には質問数やタイプ数を書かないこと。
 */

export type DiagnosisType = {
  /** タイプID。URL（/result/[typeId]）やDBにも使うので、公開後は変更しない */
  id: string;
  name: string;
  catchphrase: string;
  strength: string;
  caution: string;
  role: string;
};

export type Option = {
  /** 質問内で一意なID。DBにはこのIDで保存する */
  id: string;
  label: string;
  /** タイプIDごとの加点。例: { leader: 2 } */
  scores: Record<string, number>;
};

export type Question = {
  id: string;
  text: string;
  options: Option[];
};

export const diagnosisTitle = "仕事の進め方タイプ診断";
export const diagnosisDescription =
  "7つの質問に答えるだけで、あなたの仕事の進め方のタイプがわかります。";

/** タイプ一覧。並び順が同点時の優先順になる */
export const types: DiagnosisType[] = [
  {
    id: "leader",
    name: "推進リーダー型",
    catchphrase: "まず動いて、道をつくる人",
    strength: "決断が早く、チームを前に進める",
    caution: "周りが追いつく前に走りがち",
    role: "プロジェクトの立ち上げ、責任者",
  },
  {
    id: "planner",
    name: "戦略プランナー型",
    catchphrase: "先を読み、段取りで勝つ人",
    strength: "計画性と全体を見渡す力",
    caution: "想定外の変化にストレスを感じやすい",
    role: "計画づくり、進行管理",
  },
  {
    id: "specialist",
    name: "職人スペシャリスト型",
    catchphrase: "深く掘って、質で応える人",
    strength: "専門性と仕事の正確さ",
    caution: "一人で抱え込みやすい",
    role: "専門領域の担当、品質の要",
  },
  {
    id: "facilitator",
    name: "調整ファシリテーター型",
    catchphrase: "人と人をつなぎ、まとめる人",
    strength: "意見を引き出し、合意をつくる",
    caution: "自分の意見を後回しにしがち",
    role: "会議の進行、部署間の調整",
  },
  {
    id: "supporter",
    name: "支援サポーター型",
    catchphrase: "周りを支えて、チームを強くする人",
    strength: "気配りと、地道に支える力",
    caution: "頼まれると断れない",
    role: "チームの支援、育成、窓口",
  },
  {
    id: "creator",
    name: "アイデアクリエイター型",
    catchphrase: "新しいやり方を生み出す人",
    strength: "発想力と変化を楽しむ力",
    caution: "決まった手順の繰り返しが苦手",
    role: "企画、改善提案、新規事業",
  },
];

/** 質問一覧。表示順どおりに並べる */
export const questions: Question[] = [
  {
    id: "q1",
    text: "新しい仕事を任されたとき、まず何をする？",
    options: [
      {
        id: "a",
        label: "とりあえず手を動かして進めてみる",
        scores: { leader: 2 },
      },
      {
        id: "b",
        label: "全体の段取りとゴールを整理する",
        scores: { planner: 2 },
      },
      {
        id: "c",
        label: "必要な知識や技術をじっくり調べる",
        scores: { specialist: 2 },
      },
      { id: "d", label: "関係者に話を聞いて回る", scores: { facilitator: 2 } },
    ],
  },
  {
    id: "q2",
    text: "チームで一番うれしい瞬間は？",
    options: [
      { id: "a", label: "目標を達成したとき", scores: { leader: 2 } },
      { id: "b", label: "誰かの役に立てたとき", scores: { supporter: 2 } },
      { id: "c", label: "新しいやり方が生まれたとき", scores: { creator: 2 } },
      {
        id: "d",
        label: "みんなの意見がひとつにまとまったとき",
        scores: { facilitator: 2 },
      },
    ],
  },
  {
    id: "q3",
    text: "締め切り前のあなたは？",
    options: [
      {
        id: "a",
        label: "計画どおりで、少し余裕がある",
        scores: { planner: 2 },
      },
      { id: "b", label: "最後まで品質を磨き続ける", scores: { specialist: 2 } },
      {
        id: "c",
        label: "遅れている人を手伝っている",
        scores: { supporter: 2 },
      },
      {
        id: "d",
        label: "一気に追い込んで仕上げる",
        scores: { leader: 1, creator: 1 },
      },
    ],
  },
  {
    id: "q4",
    text: "会議でのあなたの役割は？",
    options: [
      { id: "a", label: "結論を出して決める", scores: { leader: 2 } },
      {
        id: "b",
        label: "進行役として意見を引き出す",
        scores: { facilitator: 2 },
      },
      { id: "c", label: "新しい案を出す", scores: { creator: 2 } },
      {
        id: "d",
        label: "資料の準備や記録を引き受ける",
        scores: { supporter: 2 },
      },
    ],
  },
  {
    id: "q5",
    text: "いちばん力を発揮できる働き方は？",
    options: [
      { id: "a", label: "一人で深く集中する", scores: { specialist: 2 } },
      { id: "b", label: "計画を立てて着実に進める", scores: { planner: 2 } },
      {
        id: "c",
        label: "人と協力しながら進める",
        scores: { facilitator: 1, supporter: 1 },
      },
      {
        id: "d",
        label: "試しながらどんどん変えていく",
        scores: { creator: 2 },
      },
    ],
  },
  {
    id: "q6",
    text: "難しい問題が起きたら？",
    options: [
      {
        id: "a",
        label: "データや事実から原因を分析する",
        scores: { planner: 1, specialist: 1 },
      },
      {
        id: "b",
        label: "すぐに関係者を集めて話し合う",
        scores: { facilitator: 2 },
      },
      { id: "c", label: "前例のない解決策を考える", scores: { creator: 2 } },
      { id: "d", label: "自分が先頭に立って動く", scores: { leader: 2 } },
    ],
  },
  {
    id: "q7",
    text: "仕事で一番評価されたいポイントは？",
    options: [
      { id: "a", label: "成果や結果", scores: { leader: 2 } },
      { id: "b", label: "正確さや専門性", scores: { specialist: 2 } },
      { id: "c", label: "周りへの貢献", scores: { supporter: 2 } },
      { id: "d", label: "計画や仕組みづくりのうまさ", scores: { planner: 2 } },
    ],
  },
];
