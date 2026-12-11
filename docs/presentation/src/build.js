const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("/root/.claude/skills/synced/0b9079fc-a575-434d-b906-a0b143dde210_182063f9-b34f-4348-835a-62d9ee9c42ad/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "deck.pptx";
const HEX = {
  dk1: "2B3A42", lt1: "FFFFFF", dk2: "1D6380", lt2: "F1F8FB",
  accent1: "18A8B8", accent2: "FFB627", accent3: "FF7A59", accent4: "6C8EF5", accent5: "4CBF83", accent6: "6F7F88",
  hlink: "0E7480", folHlink: "3B5BC4",
};
// section colors: m = main, t = tint, d = deep (for text)
const SC = {
  "入力": { m: "18A8B8", t: "E2F5F7", d: "0E7480", ic: "FaEye" },
  "処理": { m: "6C8EF5", t: "EAEFFE", d: "3B5BC4", ic: "FaBrain" },
  "出力": { m: "FF7A59", t: "FFEDE6", d: "C2492A", ic: "FaRunning" },
  "活用": { m: "4CBF83", t: "E4F6EC", d: "2B8655", ic: "FaLightbulb" },
};
const YT = "FFF4D6";
const THEME = { name: "Vision Lab", headFontFace: "Yu Gothic", bodyFontFace: "Yu Gothic", colors: HEX };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "視る力が変わると、動きが変わる";
pres.author = "ビジョンラボ（仮）";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

async function icon(name, color, size = 256) {
  const Comp = fa[name];
  if (!Comp) throw new Error("no icon " + name);
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ---------- layouts ----------
const FOOT = "ビジョンラボ（仮）　ビジョントレーニング説明資料";
pres.defineSlideMaster({
  title: "TITLE", background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 7.6, h: 1.9, fontSize: 40, bold: true, color: C.text2, valign: "bottom", margin: 0, align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.25, w: 7.6, h: 1.2, fontSize: 20, color: C.text1, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: HEX.lt2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 3.3, w: 7.4, h: 1.1, fontSize: 38, bold: true, color: C.text2, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.5, w: 7.2, h: 1.4, fontSize: 18, color: C.text1, margin: 0, valign: "top" }, text: "" } },
  ],
  slideNumber: { x: 12.1, y: 6.95, w: 0.7, h: 0.35, fontSize: 10, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.8, fontSize: 30, bold: true, color: C.text2, margin: 0, valign: "middle", align: "left" }, text: "" } },
    { placeholder: { options: { name: "lead", type: "body", x: 0.6, y: 1.2, w: 12.1, h: 0.6, fontSize: 17, color: C.text1, margin: 0, valign: "top" }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 6.95, w: 8, h: 0.35, fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.1, y: 6.95, w: 0.6, h: 0.35, fontSize: 10, color: C.accent6, align: "right" },
});

let sec = "";
function slide(master) { return pres.addSlide({ masterName: master, sectionTitle: sec }); }
function section(t) { sec = t; pres.addSection({ title: t }); }
function txt(s, t, o) { s.addText(t, Object.assign({ isTextBox: true, margin: 0, fontSize: 15, color: C.text1, valign: "top" }, o)); }
function card(s, x, y, w, h, fill, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.2, fill: { color: fill }, line: { color: fill }, objectName: name });
}
async function iconCircle(s, x, y, d, ic, bg, fg, name) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg }, objectName: name + " circle" });
  const p = d * 0.26;
  s.addImage({ data: await icon(ic, fg), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: name, objectName: name + " icon" });
}
function dot(s, x, y, d, color, name) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { color }, objectName: name });
}
async function bubbles(s) {
  await iconCircle(s, 9.0, 1.2, 3.2, "FaEye", HEX.accent1, HEX.lt1, "eye bubble");
  await iconCircle(s, 8.35, 4.45, 1.35, "FaBolt", HEX.accent2, HEX.dk1, "bolt bubble");
  await iconCircle(s, 11.65, 4.55, 1.15, "FaRunning", HEX.accent3, HEX.lt1, "run bubble");
  await iconCircle(s, 11.9, 0.55, 0.85, "FaBrain", HEX.accent4, HEX.lt1, "brain bubble");
  dot(s, 10.15, 5.75, 0.45, HEX.accent5, "dot green");
  dot(s, 8.55, 0.8, 0.35, "FFD98A", "dot yellow");
  dot(s, 12.55, 3.3, 0.3, "FFC2B0", "dot coral");
}
async function secDeco(s, K, num) {
  txt(s, num, { x: 0.8, y: 1.9, w: 4, h: 1.3, fontSize: 60, bold: true, color: K.d, valign: "bottom" });
  await iconCircle(s, 9.0, 1.6, 3.3, K.ic, K.m, HEX.lt1, "section bubble");
  dot(s, 8.4, 4.75, 0.8, HEX.accent2, "dot a");
  dot(s, 12.2, 1.2, 0.5, K.t === "E2F5F7" ? "FFC2B0" : "B9EAEF", "dot b");
  dot(s, 11.9, 5.2, 0.35, K.m, "dot c");
}
function bullets(items, o = {}) {
  return items.map((t, i) => ({ text: t, options: Object.assign({ bullet: { indent: 16 }, breakLine: i < items.length - 1, paraSpaceAfter: 6 }, o) }));
}

(async () => {
  // 1 Title
  section("はじめに");
  let s = slide("TITLE");
  s.addText("視る力が変わると、\n動きが変わる", { placeholder: "title" });
  s.addText("学校とスポーツの現場で活かすビジョントレーニング\n学校関係者・スポーツ指導者の皆さまへ", { placeholder: "body" });
  txt(s, "ビジョンラボ（仮）", { x: 0.8, y: 6.3, w: 6, h: 0.5, fontSize: 16, color: C.accent1, bold: true });
  await bubbles(s);
  s.addNotes("本日のテーマは「視る力が変わると、動きが変わる」です。ビジョントレーニングによって高まる可能性がある身体機能について、学校の先生方やスポーツの指導者の方に向けてご説明します。専門的な内容も含みますが、できるだけ現場の場面に置き換えてお話しします。");

  // 2 Purpose
  s = slide("CONTENT");
  s.addText("この資料の目的と読み方", { placeholder: "title" });
  s.addText("「視る力」がどのように身体の動きにつながるのかを、整理してお伝えします", { placeholder: "lead" });
  const p2 = [
    ["FaBullseye", "目的", "ビジョントレーニングで扱う12の機能を、仕組み・スポーツの場面・学校生活の場面に分けて説明します。"],
    ["FaUsers", "対象", "体育・部活動の指導者、養護教諭、学校管理職、地域スポーツのコーチの方を想定しています。"],
    ["FaBalanceScale", "表現のお約束", "効果は個人差が大きく、研究でも結果が分かれる部分があります。そのため「向上する可能性がある」と表現し、断定はしません。"],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.15;
    card(s, x, 2.05, 3.85, 3.75, HEX.lt2, "purpose card " + i);
    await iconCircle(s, x + 0.35, 2.3, 0.8, p2[i][0], HEX.accent1, HEX.lt1, "purpose " + i);
    txt(s, p2[i][1], { x: x + 1.3, y: 2.4, w: 2.3, h: 0.6, fontSize: 20, bold: true, color: C.text2, valign: "middle" });
    txt(s, p2[i][2], { x: x + 0.35, y: 3.35, w: 3.2, h: 2.3, fontSize: 16, lineSpacingMultiple: 1.25 });
  }
  card(s, 0.6, 6.0, 12.15, 0.75, YT, "definition band");
  await iconCircle(s, 0.8, 6.07, 0.6, "FaEye", HEX.accent2, HEX.dk1, "definition");
  txt(s, [{ text: "用語について　", options: { bold: true, color: C.text2 } }, { text: "この資料では、注意を向けてしっかり見る力のことを「視（み）る力」と呼びます。" }],
    { x: 1.6, y: 6.0, w: 11.0, h: 0.75, fontSize: 16, valign: "middle" });
  s.addNotes("最初に、この資料の立ち位置をお伝えします。ビジョントレーニングは魅力的な取り組みですが、効果の大きさには個人差があり、研究によって結果が分かれている部分もあります。ですので、この資料では一貫して「向上する可能性がある」という言い方をしています。過度な期待を持たせず、正しく活用していただくためです。また、この資料では、ただ目に入るのではなく、注意を向けてしっかり見る力のことを「視る力」と呼びます。「視」は視覚・視野・視線の「視」です。");

  // 3 Input-process-output
  s = slide("CONTENT");
  s.addText("「視る」は眼だけの仕事ではありません", { placeholder: "title" });
  s.addText("眼でとらえ、脳で理解し、身体で応える。この3段階のどこかが遅れると、動きも遅れます", { placeholder: "lead" });
  const ipo = [
    ["FaEye", "入力", "眼でとらえる", "視線を動かす、周りを見る、動きに気づく", HEX.accent1],
    ["FaBrain", "処理", "脳で理解する", "覚える、探す、位置関係をつかむ、注意を保つ", HEX.accent4],
    ["FaRunning", "出力", "身体で応える", "反応する、判断して止める、手を正確に運ぶ", HEX.accent3],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.9 + i * 4.2;
    await iconCircle(s, x + 0.85, 2.2, 1.7, ipo[i][0], ipo[i][4], HEX.lt1, "ipo " + i);
    txt(s, ipo[i][1], { x, y: 4.1, w: 3.4, h: 0.55, fontSize: 24, bold: true, align: "center", color: C.text2 });
    txt(s, ipo[i][2], { x, y: 4.65, w: 3.4, h: 0.45, fontSize: 17, align: "center", color: C.accent1, bold: true });
    txt(s, ipo[i][3], { x: x + 0.2, y: 5.2, w: 3.0, h: 1.0, fontSize: 15, align: "center" });
    if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.4, y: 2.85, w: 0.7, h: 0.45, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 }, objectName: "arrow " + i });
  }
  s.addNotes("「視る力」というと視力を思い浮かべがちですが、実際の運動では、眼で情報をとらえ、脳で意味を理解し、身体で動くという流れがひとつながりになっています。視力が良くても、情報の処理や身体への伝達に時間がかかれば、動き出しは遅れます。ビジョントレーニングは、この流れ全体に働きかけることをねらっています。");

  // 4 Map
  s = slide("CONTENT");
  s.addText("この資料で扱う12の機能", { placeholder: "title" });
  s.addText("3つの段階に分けて、それぞれ4つずつの機能を順にご紹介します", { placeholder: "lead" });
  const map = [
    ["入力　眼でとらえる", HEX.accent1, ["① 眼球運動（視線の移動）", "② 周辺視野", "③ 動きの感知", "④ 中心視と周辺視の同時処理"]],
    ["処理　脳で理解する", HEX.accent4, ["⑤ 瞬間視・視覚記憶", "⑥ 視覚探索", "⑦ 空間認識", "⑧ 集中の持続"]],
    ["出力　身体で応える", HEX.accent3, ["⑨ 反応速度", "⑩ 判断と抑制", "⑪ 眼と手の協応", "⑫ 姿勢・バランスと動き出し"]],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.15;
    const sc4 = Object.values(SC)[i]; card(s, x, 2.1, 3.85, 0.75, sc4.d, "map head " + i);
    txt(s, map[i][0], { x: x + 0.3, y: 2.1, w: 3.3, h: 0.75, fontSize: 19, bold: true, color: C.background1, valign: "middle" });
    card(s, x, 2.95, 3.85, 3.6, sc4.t, "map body " + i);
    txt(s, map[i][2].map((t, j) => ({ text: t, options: { breakLine: j < 3, paraSpaceAfter: 24 } })), { x: x + 0.3, y: 3.3, w: 3.4, h: 3.1, fontSize: 17, color: C.text2 });
  }
  s.addNotes("全体像です。入力・処理・出力の3段階に、それぞれ4つの機能を配置しました。実際には、これらは単独で働くのではなく、同時に連携しています。説明の都合上分けていますが、ひとつのドリルが複数の機能を同時に使っていることも多いと考えてください。");

  // ---------- function slides ----------
  const F = [
    { sec: "入力", n: "①", name: "眼球運動（視線の移動）", ic: "FaExchangeAlt",
      lead: "見たい場所へ、視線を素早く正確に移す力です",
      what: "視線をパッと次の目標へ飛ばす動き（サッカード）と、動く物を目で追い続ける動きがあります。視線の移動が速く正確なほど、次の情報を早く手に入れられます。",
      sport: ["投手の手元からボールへ視線を移す", "パスを出す前に味方の位置を素早く確認する", "ラリー中に相手とボールを交互に見る"],
      school: ["黒板とノートの間を行き来する書き写し", "教科書の行を順に追って読む", "球技の授業でボールと人を見比べる"],
      drill: "眼球運動", note: "サッカードとは、視線を一気に別の場所へ移す眼の動きのことです。アプリでは、画面の左右に交互に出る的を眼で追ってタッチします。読みの場面にも眼球運動は使われますが、トレーニングが学習成績を高めるかどうかは、現時点ではわかっていません。" },
    { sec: "入力", n: "②", name: "周辺視野", ic: "FaExpandArrowsAlt",
      lead: "正面を見たまま、周りの状況をとらえる力です",
      what: "視線の中心から外れた場所の情報を、どれだけ広く・正確に拾えるかを示します。一度に注意を向けられる範囲は「有効視野」と呼ばれ、緊張や疲れで狭くなることがあります。",
      sport: ["ドリブル中に、顔を上げずに相手の寄せに気づく", "守備で、ボールとマークする相手を同時に見る", "セッターがブロッカーの位置を感じ取る"],
      school: ["廊下や運動場での人との衝突を避ける", "集団での運動で周りとの距離を保つ", "登下校で横から来る自転車に気づく"],
      drill: "周辺視野／視野マップ測定", note: "周辺視野は、正面を見たまま周りに出る光をタッチするドリルで練習します。視野マップ測定では8方向×3段階の距離に光を出し、どの方向が見えにくいかを点数で確認できます。" },
    { sec: "入力", n: "③", name: "動きの感知", ic: "FaSyncAlt",
      lead: "視野の端で起きた小さな動きや、速さの違いに気づく力です",
      what: "人の眼は、視野の周辺部では細かな形よりも「動き」に気づきやすい性質があります。この感度を生かし、どこで何が速く動いたかを素早く察知することをねらいます。",
      sport: ["死角から走り込んでくる相手に気づく", "相手の小さなフェイントの動き出しを察知する", "複数の動きの中から、速い動きを見分ける"],
      school: ["近づいてくる車や自転車の動きに早く気づく", "ボール遊びで横から来るボールに反応する"],
      drill: "周辺部の感知力", note: "アプリでは、中央を見たまま左右に広がる6つの星を見て、途中で速く回り出した星を答えます。動きの違いを周辺でとらえる練習です。" },
    { sec: "入力", n: "④", name: "中心視と周辺視の同時処理", ic: "FaCrosshairs",
      lead: "中心の情報を保ったまま、周りの変化にも対応する力です",
      what: "中心で見ている情報（色や形）を覚えておきながら、周辺から来る対象を見分けて反応します。注意を一点に偏らせず、配分する力が求められます。",
      sport: ["ボール保持者を見ながら、走り込む選手に対応する", "打者が投手を見つつ、走者の動きを感じ取る", "審判が主審の位置からプレー全体を見渡す"],
      school: ["先生の示す手本を見ながら、周りの友だちと動きを合わせる", "体育の集団演技で隊形を保つ"],
      drill: "中心部・周辺部の感知力", note: "中央の目印と同じ柄の的だけを、左右から近づいてくるうちにタッチし、違う柄には触れません。中央の目印は途中で変わるため、中心を見続けることが必要です。" },
    { sec: "処理", n: "⑤", name: "瞬間視・視覚記憶", ic: "FaCamera",
      lead: "一瞬見た情報を正確にとらえ、覚えておく力です",
      what: "短い時間で見た数字や配置を、まとまりとして記憶します。見た情報を頭の中に保っておく働きは、次の判断や動きの準備につながります。",
      sport: ["一瞬見えた相手守備の隊形を覚える", "ベンチからのサインを素早く読み取る", "コート全体の配置を一目でつかむ"],
      school: ["板書をまとまりで覚えて書き写す", "一度見た手順や図を思い出して作業する"],
      drill: "瞬間視", note: "一瞬だけ映る数字を覚えて入力し、正解すると桁が増えていきます。書き写しへの効果については、それを確かめた根拠を私たちは持っていないため、あくまで使われる場面の例としてお伝えします。" },
    { sec: "処理", n: "⑥", name: "視覚探索", ic: "FaSearch",
      lead: "たくさんの情報の中から、目的のものを素早く見つける力です",
      what: "眼の動かし方の順序や、注意の向け方を工夫することで、探す時間を短くできます。見る範囲を整理して探す「見方の作戦」を身につけることにもつながります。",
      sport: ["空いているスペースやフリーの味方を探す", "混戦の中でボールの位置を見つける", "相手の配置から攻める方向を決める"],
      school: ["教科書や資料から必要な箇所を探す", "掲示物や時間割から情報を見つける"],
      drill: "順番タッチ", note: "バラバラに並んだ1から25までの数字を順にタッチします。上達すると、次の数字を探しながら手を動かすなど、見方そのものが変わっていくことがあります。" },
    { sec: "処理", n: "⑦", name: "空間認識", ic: "FaCube",
      lead: "物の位置・距離・位置関係を、頭の中で正しく組み立てる力です",
      what: "動いている対象がどこで止まったかを把握し、見る角度が変わっても位置関係を対応づけます。奥行きのある場面を、上から見た図に置き換える力も含みます。",
      sport: ["フライの落下点を予測して入る", "コート上の味方・相手の位置関係を把握する", "自分とゴールやネットとの距離をつかむ"],
      school: ["図形や地図の読み取り", "器械運動やダンスで自分の位置を把握する"],
      drill: "空間認識", note: "コート上を動き回る逆さの円錐が一瞬止まって消え、オレンジの3つが止まった場所を、上から見た図でタッチします。斜めから見た景色と真上からの図を対応させる練習です。" },
    { sec: "処理", n: "⑧", name: "集中の持続", ic: "FaHourglassHalf",
      lead: "決められた時間のあいだ、注意を切らさずに保つ力です",
      what: "どのドリルにも制限時間や回数があり、その間ずっと注意を保つことが求められます。後半に成績が落ちる傾向を記録から確認でき、集中の保ち方を振り返る材料になります。",
      sport: ["試合終盤での見落としや判断ミスを減らす", "長いラリーや守備の時間に集中を切らさない"],
      school: ["授業中、一定時間課題に取り組む", "テストで最後の問題まで注意を保つ"],
      drill: "すべてのドリル／苦手克服", note: "集中力そのものを直接測る検査ではありませんが、回ごとの記録を比べることで、前半と後半の差を見ることができます。苦手克服モードは、測定記録から苦手な場所を割り出し、そこに多く光を出します。" },
    { sec: "出力", n: "⑨", name: "反応速度", ic: "FaBolt",
      lead: "見てから動き出すまでの時間を短くする力です",
      what: "決まった合図に反応する「単純反応」と、いくつかの選択肢から選んで反応する「選択反応」があります。競技では、選択反応の場面がほとんどです。",
      sport: ["ゴールキーパーがシュートに反応する", "リターンで相手の打球に反応する", "攻守の切り替えで一歩目を速くする"],
      school: ["体育で合図に合わせて動き出す", "とっさに危険を避ける"],
      drill: "瞬間反応", note: "どこかに光る的を、出た瞬間にタッチし、15回の平均反応時間を測ります。どこに出るかわからないため、場所を見つけてから反応する要素も含まれます。" },
    { sec: "出力", n: "⑩", name: "判断と抑制", ic: "FaHandPaper",
      lead: "動くべきか、止まるべきかを素早く見分けて実行する力です",
      what: "反応すべき対象には素早く動き、反応してはいけない対象では動きを止めます。「止める力（抑制）」は、速さと同じくらい大切な要素です。",
      sport: ["ボール球を見送り、ストライクを打つ", "フェイントにかからずに守る", "オフサイドを判断して飛び出しを止める"],
      school: ["信号や合図に従って動く・止まる", "ルールのある遊びで、指示を聞き分けて動く"],
      drill: "判断タッチ", note: "緑の的だけをタッチし、赤い×は触らずに見送ります。正答率で評価するので、速さだけでなく、誤って触らないことも同じように大切になります。" },
    { sec: "出力", n: "⑪", name: "眼と手の協応", ic: "FaHandPointer",
      lead: "見た場所へ、手を速く正確に運ぶ力です",
      what: "眼から入った位置の情報をもとに、手の動きの方向や距離を調整します。画面の4つのエリアごとに速さを比べると、得意・不得意な場所が見えてきます。",
      sport: ["捕球やキャッチングでグラブを合わせる", "バットやラケットをボールに当てる", "ボールハンドリングやパスの受け取り"],
      school: ["文字を書く、線を引く、図を描く", "はさみや道具を使う作業"],
      drill: "眼と手の協応", note: "次々に出る的をできるだけ速くタッチし、10個×3回の合計タイムと、画面の4エリアごとの速さを測ります。" },
  ];

  const secInfo = {
    "入力": ["01", "入力　眼でとらえる", "視線の動き、周りの見え方、動きへの気づきなど、情報を取り入れる段階の機能です"],
    "処理": ["02", "処理　脳で理解する", "見た情報を覚え、探し、位置関係を組み立て、注意を保つ段階の機能です"],
    "出力": ["03", "出力　身体で応える", "理解した情報をもとに、反応し、判断し、手足を動かす段階の機能です"],
  };
  let cur = "";
  for (const f of F) {
    if (f.sec !== cur) {
      cur = f.sec;
      section(secInfo[cur][1]);
      const d = slide("SECTION");
      await secDeco(d, SC[cur], secInfo[cur][0]);
      d.addText(secInfo[cur][1], { placeholder: "title" });
      d.addText(secInfo[cur][2], { placeholder: "body" });
      d.addNotes("ここからは「" + secInfo[cur][1] + "」の段階です。" + secInfo[cur][2] + "。");
    }
    s = slide("CONTENT");
    s.addText(f.n + " " + f.name, { placeholder: "title" });
    s.addText(f.lead, { placeholder: "lead" });
    // left dark card
    const K = SC[f.sec];
    card(s, 0.6, 2.05, 4.2, 4.6, K.t, "what card");
    await iconCircle(s, 0.95, 2.35, 0.85, f.ic, K.m, HEX.lt1, f.name);
    txt(s, "どんな力？", { x: 1.95, y: 2.5, w: 2.6, h: 0.55, fontSize: 20, bold: true, color: K.d, valign: "middle" });
    txt(s, f.what, { x: 0.95, y: 3.4, w: 3.55, h: 2.1, fontSize: 16, lineSpacingMultiple: 1.2 });
    card(s, 0.95, 5.6, 3.55, 0.82, K.d, "drill chip");
    txt(s, [{ text: "対応ドリル", options: { fontSize: 11, breakLine: true } }, { text: f.drill, options: { fontSize: 15, bold: true } }], { x: 1.15, y: 5.6, w: 3.2, h: 0.82, color: C.background1, valign: "middle" });
    // sport & school
    const cols = [["FaFutbol", "スポーツの場面", f.sport, HEX.accent2, HEX.dk1, YT], ["FaSchool", "学校生活の場面", f.school, HEX.accent5, HEX.lt1, "E4F6EC"]];
    for (let i = 0; i < 2; i++) {
      const x = 5.1 + i * 3.85;
      card(s, x, 2.05, 3.6, 4.6, cols[i][5], cols[i][1] + " card");
      await iconCircle(s, x + 0.3, 2.35, 0.7, cols[i][0], cols[i][3], cols[i][4], cols[i][1]);
      txt(s, cols[i][1], { x: x + 1.15, y: 2.4, w: 2.3, h: 0.6, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
      txt(s, bullets(cols[i][2], { paraSpaceAfter: 14 }), { x: x + 0.3, y: 3.3, w: 3.05, h: 3.2, fontSize: 16, lineSpacingMultiple: 1.15 });
    }
    s.addNotes(f.lead + "。" + f.note);
  }

  // 12 posture & balance (special)
  s = slide("CONTENT");
  s.addText("⑫ 姿勢・バランスと動き出し", { placeholder: "title" });
  s.addText("視覚は、姿勢を保つために使われる大切な感覚のひとつです", { placeholder: "lead" });
  const senses = [["FaEye", "視覚", "周りの景色や床との位置関係から、自分の傾きを知る", HEX.accent1],
    ["FaCompass", "前庭感覚（内耳）", "頭の傾きや回転、加速を感じ取る", HEX.accent4],
    ["FaShoePrints", "体性感覚", "足裏や筋肉・関節から、体重のかかり方を感じ取る", HEX.accent5]];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    card(s, 0.6, y, 6.4, 1.35, HEX.lt2, "sense " + i);
    await iconCircle(s, 0.85, y + 0.22, 0.9, senses[i][0], senses[i][3], HEX.lt1, senses[i][1]);
    txt(s, senses[i][1], { x: 2.0, y: y + 0.18, w: 4.8, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
    txt(s, senses[i][2], { x: 2.0, y: y + 0.65, w: 4.8, h: 0.6, fontSize: 15 });
  }
  card(s, 7.4, 2.05, 5.3, 4.45, YT, "balance note");
  txt(s, "指導の現場で考えたいこと", { x: 7.75, y: 2.3, w: 4.7, h: 0.5, fontSize: 19, bold: true, color: SC["出力"].d });
  txt(s, bullets([
    "周りを早く正確に見られると、次の動きの準備を早めに始められる可能性があります",
    "片足立ちなど、眼を使ったバランス練習と組み合わせる工夫が考えられます",
    "ただし、画面上のトレーニングがバランス能力を直接高めるかどうかは、現時点ではわかっていません",
  ], { paraSpaceAfter: 12 }), { x: 7.75, y: 2.95, w: 4.7, h: 3.4, fontSize: 15, lineSpacingMultiple: 1.15 });
  s.addNotes("姿勢を保つときには、視覚、内耳にある前庭感覚、足裏や筋肉からの体性感覚の3つの情報が使われています。眼を閉じると片足立ちが難しくなるのは、視覚の役割が大きいためです。一方で、ビジョントレーニングがバランス能力そのものを高めるかは、確かな根拠を私たちは持っていません。可能性のひとつとして、他の運動と組み合わせて活用することをおすすめします。");

  // ---------- section 4 ----------
  section("現場での活かし方");
  s = slide("SECTION");
  await secDeco(s, SC["活用"], "04");
  s.addText("現場での活かし方", { placeholder: "title" });
  s.addText("競技・学校・測定・安全の4つの視点から、取り入れ方をご紹介します", { placeholder: "body" });
  s.addNotes("ここからは、実際に学校や部活動、スポーツの現場でどう活用するかをお話しします。");

  // sport table
  s = slide("CONTENT");
  s.addText("競技別に見た活用の例", { placeholder: "title" });
  s.addText("競技によって、特に使われる視る力の組み合わせが異なります", { placeholder: "lead" });
  const H = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: SC["活用"].d }, fontSize: 15 } });
  const rows = [
    [H("競技"), H("特に関わる機能"), H("場面の例")],
    ["野球・ソフトボール", "眼球運動、判断と抑制、空間認識", "球種の見極め、打つか見送るか、打球の落下点予測"],
    ["サッカー・バスケットボール・ハンドボール", "周辺視野、視覚探索、中心視と周辺視の同時処理", "ボールを持ちながら味方とスペースを探す"],
    ["バレーボール", "空間認識、反応速度、周辺視野", "トスの位置予測、ブロッカーの位置の把握"],
    ["テニス・卓球・バドミントン", "眼球運動、反応速度、眼と手の協応", "速い打球への反応、ラケット面の合わせ"],
    ["武道・格闘技", "動きの感知、判断と抑制、反応速度", "相手の動き出しの察知、フェイントへの対応"],
  ];
  s.addTable(rows.map((r, i) => i === 0 ? r : r.map((c, j) => ({ text: c, options: { fontSize: 14, bold: j === 0, color: j === 0 ? C.text2 : C.text1, fill: { color: i % 2 ? SC["活用"].t : HEX.lt1 } } }))),
    { x: 0.6, y: 2.05, w: 12.1, colW: [3.3, 4.0, 4.8], rowH: 0.72, border: { type: "solid", pt: 0.75, color: "CFE6D9" }, valign: "middle", margin: [0.06, 0.12, 0.06, 0.12] });
  s.addNotes("競技ごとの例です。ここに挙げた組み合わせは、各競技の場面から考えた目安であり、研究で順位づけされたものではありません。選手の課題や指導者の観察に合わせて、重点を置くドリルを選んでください。");

  // school
  s = slide("CONTENT");
  s.addText("学校での活用場面", { placeholder: "title" });
  s.addText("短時間・省スペースで取り組めるため、さまざまな場面に組み込めます", { placeholder: "lead" });
  const sc = [
    ["FaRunning", "体育の授業", "準備運動の一部として数分取り入れ、「視ること」を意識させるきっかけにします。"],
    ["FaTrophy", "部活動", "測定記録を残し、選手ごとの得意・苦手を把握します。チーム単位での記録の比較も可能です。"],
    ["FaShieldAlt", "安全教育", "周りを見る大切さを、体験を通して伝えます。周辺視野の体験は、気づきを促す教材になります。"],
    ["FaBookOpen", "学習場面との関わり", "読む・書き写す場面にも眼の動きは使われます。ただし学習面への効果は、現時点ではわかっていません。"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 6.15, y = 2.05 + Math.floor(i / 2) * 2.35;
    card(s, x, y, 5.95, 2.15, HEX.lt2, "school " + i);
    await iconCircle(s, x + 0.3, y + 0.3, 0.9, sc[i][0], i === 3 ? HEX.accent6 : HEX.accent1, HEX.lt1, sc[i][1]);
    txt(s, sc[i][1], { x: x + 1.45, y: y + 0.3, w: 4.25, h: 0.5, fontSize: 19, bold: true, color: C.text2 });
    txt(s, sc[i][2], { x: x + 1.45, y: y + 0.85, w: 4.25, h: 1.2, fontSize: 15, lineSpacingMultiple: 1.15 });
  }
  s.addNotes("学校での活用例です。特に強調したいのは、学習面との関わりについてです。読み書きにも眼球運動は使われていますが、ビジョントレーニングが学力を高めるという確かな根拠は、私たちは把握していません。保護者の方へ説明される際も、この点は誤解のないようにお伝えください。");

  // measurement cycle
  s = slide("CONTENT");
  s.addText("測定と評価の流れ", { placeholder: "title" });
  s.addText("同じ条件で測り、変化を比べることで、取り組みの成果を確かめます", { placeholder: "lead" });
  const cyc = [["FaClipboardCheck", "1  測定", "今の状態を知る"], ["FaChartLine", "2  振り返り", "スコア・コメント・左右差を確認"],
    ["FaDumbbell", "3  トレーニング", "レベル設定・苦手克服"], ["FaRedo", "4  再測定", "同じ条件で比べる"]];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.1;
    const K = Object.values(SC)[i];
    card(s, x, 2.15, 2.75, 2.6, K.t, "step " + i);
    await iconCircle(s, x + 0.95, 2.35, 0.85, cyc[i][0], K.m, HEX.lt1, cyc[i][1]);
    txt(s, cyc[i][1], { x: x + 0.15, y: 3.35, w: 2.45, h: 0.5, fontSize: 19, bold: true, align: "center", color: K.d });
    txt(s, cyc[i][2], { x: x + 0.15, y: 3.9, w: 2.45, h: 0.75, fontSize: 15, align: "center" });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.78, y: 3.25, w: 0.29, h: 0.4, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 }, objectName: "cyc arrow " + i });
  }
  card(s, 0.6, 5.05, 12.1, 1.55, YT, "compare note");
  txt(s, "比べるときのポイント", { x: 0.9, y: 5.2, w: 4, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
  txt(s, "機器・画面からの距離・時間帯をそろえて測ります。左右や方向ごとの差も記録されるため、苦手な方向を知り、トレーニングの重点を決める材料になります。スコアは施設独自の基準で、医学的な検査ではありません。",
    { x: 0.9, y: 5.65, w: 11.5, h: 0.9, fontSize: 15, lineSpacingMultiple: 1.15 });
  s.addNotes("測定と評価は、測定、振り返り、トレーニング、再測定のサイクルで進めます。比べるときは条件をそろえることが大切です。また、表示されるスコアは当施設独自の基準によるもので、医学的な診断や検査の代わりにはなりません。");

  // expectation vs unknown
  s = slide("CONTENT");
  s.addText("期待できること・まだわからないこと", { placeholder: "title" });
  s.addText("正しく期待することが、長く続けるためのいちばんの近道です", { placeholder: "lead" });
  const ev = [["FaCheckCircle", "期待できること", HEX.accent1, [
    "練習したドリルの成績は、慣れや見方の工夫も含めて伸びやすい",
    "自分の見え方の特徴（左右差・苦手方向）を数字で知ることができる",
    "「視ること」を意識するきっかけになり、練習の振り返りがしやすくなる",
    "短い時間・少ないスペースで、楽しく取り組める"]],
    ["FaQuestionCircle", "まだわからないこと", HEX.accent3, [
    "画面上で伸びた力が、試合の成績にどこまで結びつくか（研究でも結果が分かれています）",
    "学力や読み書きへの効果",
    "効果がどのくらい続くか、最適な頻度や期間"]]];
  for (let i = 0; i < 2; i++) {
    const x = 0.6 + i * 6.15;
    card(s, x, 2.05, 5.95, 3.95, HEX.lt2, ev[i][1]);
    await iconCircle(s, x + 0.3, 2.3, 0.8, ev[i][0], ev[i][2], HEX.lt1, ev[i][1]);
    txt(s, ev[i][1], { x: x + 1.3, y: 2.4, w: 4.4, h: 0.6, fontSize: 20, bold: true, color: C.text2, valign: "middle" });
    txt(s, bullets(ev[i][3], { paraSpaceAfter: 10 }), { x: x + 0.3, y: 3.3, w: 5.4, h: 2.6, fontSize: 15, lineSpacingMultiple: 1.1 });
  }
  txt(s, "このトレーニングは、視力（近視・乱視など）の矯正や、眼の病気の治療を目的とするものではありません。",
    { x: 0.6, y: 6.2, w: 12.1, h: 0.5, fontSize: 15, bold: true, color: C.accent3 });
  s.addNotes("ここは特に大切なスライドです。練習したドリルの成績が伸びることは期待できますが、それが試合の成績にどこまで結びつくかは、研究によって結果が分かれています。学習面への効果や、効果の持続期間、最適な頻度についても、確かなことはわかっていません。また、視力の矯正や病気の治療を目的としたものではない点も、必ずお伝えください。");

  // safety
  s = slide("CONTENT");
  s.addText("安全に行うための配慮", { placeholder: "title" });
  s.addText("特に子どもが取り組む場合は、次の点に気を配ってください", { placeholder: "lead" });
  const sf = [["FaRegClock", "眼の疲れ", "1回の時間を短くし、合間に遠くを見て休みます。"],
    ["FaSun", "光の点滅", "光や点滅で気分が悪くなった経験のある人は、事前に申し出てもらい、無理に行いません。"],
    ["FaUserMd", "見え方の異常", "見えにくい、物が二重に見える、頭痛が続くといった場合は、トレーニングより眼科の受診を優先します。"],
    ["FaDesktop", "環境と周囲の安全", "画面の明るさや距離を整え、大型モニターでは周りの人や物との衝突・転倒に注意します。"],
    ["FaChild", "子どもへの関わり方", "他人との比較より本人の変化をほめます。記録はニックネームを使うなど、個人情報に配慮します。"]];
  for (let i = 0; i < 5; i++) {
    const y = 2.0 + i * 0.95;
    await iconCircle(s, 0.6, y, 0.72, sf[i][0], i === 2 ? HEX.accent3 : HEX.accent1, HEX.lt1, sf[i][1]);
    txt(s, sf[i][1], { x: 1.55, y, w: 2.6, h: 0.72, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
    txt(s, sf[i][2], { x: 4.2, y, w: 8.5, h: 0.72, fontSize: 15, valign: "middle" });
  }
  s.addNotes("安全面での配慮です。光の点滅で体調を崩す方もいるため、事前の確認をお願いします。また、見え方に異常がある場合は、トレーニングではなく眼科の受診を優先してください。子どもの記録を扱う際は、ニックネームを使うなど、個人情報への配慮もお願いします。");

  // summary
  section("まとめ");
  s = slide("TITLE");
  s.addText("まとめ", { placeholder: "title" });
  await iconCircle(s, 9.7, 0.9, 2.4, "FaEye", HEX.accent1, HEX.lt1, "sum bubble");
  dot(s, 9.1, 3.0, 0.7, HEX.accent2, "sum dot a");
  dot(s, 12.3, 0.7, 0.45, HEX.accent3, "sum dot b");
  dot(s, 12.1, 3.2, 0.35, HEX.accent4, "sum dot c");
  const sum = [["FaEye", "視る力は、入力・処理・出力のひとつながり"], ["FaBalanceScale", "効果は「可能性」として、正しく期待する"], ["FaRedo", "同じ条件で測り、本人と変化を確かめる"]];
  for (let i = 0; i < 3; i++) {
    const x = 0.8 + i * 4.0, K = Object.values(SC)[i];
    card(s, x, 4.45, 3.75, 1.45, K.t, "sum card " + i);
    await iconCircle(s, x + 0.25, 4.75, 0.85, sum[i][0], K.m, HEX.lt1, "sum " + i);
    txt(s, sum[i][1], { x: x + 1.25, y: 4.55, w: 2.35, h: 1.25, fontSize: 16, color: K.d, bold: true, valign: "middle" });
  }
  txt(s, "ご質問・ご相談は ビジョンラボ（仮） までお気軽にどうぞ", { x: 0.8, y: 6.3, w: 11, h: 0.5, fontSize: 15, color: C.accent6 });
  s.addNotes("まとめです。視る力が変わると、動きが変わる。視る力は眼だけでなく、脳と身体のつながりで成り立っています。効果は可能性として正しく期待し、同じ条件で測りながら、本人と一緒に変化を確かめていくことが大切です。ご清聴ありがとうございました。");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
