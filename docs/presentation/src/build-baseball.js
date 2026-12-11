const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("/root/.claude/skills/synced/0b9079fc-a575-434d-b906-a0b143dde210_182063f9-b34f-4348-835a-62d9ee9c42ad/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "deck.pptx";
const HEX = {
  dk1: "1E2A3A", lt1: "FFFFFF", dk2: "0B2E6B", lt2: "F2F6FB",
  accent1: "1050A8", accent2: "F5B800", accent3: "F5B800", accent4: "3A9BDC", accent5: "5C7A99", accent6: "6B7A8F",
  hlink: "1050A8", folHlink: "0B2E6B",
};
// section colors: m = main, t = tint, d = deep (for text)
const SC = {
  "入力": { m: "3A9BDC", t: "E5F3FC", d: "17689F", ic: "FaEye" },
  "処理": { m: "1050A8", t: "E6EEFA", d: "0D3F87", ic: "FaBrain" },
  "出力": { m: "F5B800", t: "FFF6D5", d: "0B2E6B", ic: "FaRunning" },
  "活用": { m: "0B2E6B", t: "E7EBF3", d: "0B2E6B", ic: "FaLightbulb" },
};
const YT = "FFF6D5";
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
const FOOT = "ビジョンラボ（仮）　高校硬式野球部向け ビジョントレーニング資料";
pres.defineSlideMaster({
  title: "TITLE", background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 7.6, h: 1.9, fontSize: 44, bold: true, color: C.text2, valign: "bottom", margin: 0, align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.25, w: 6.8, h: 1.2, fontSize: 20, color: C.text1, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 3.3, w: 7.4, h: 1.1, fontSize: 40, bold: true, color: C.text2, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.5, w: 6.4, h: 1.4, fontSize: 18, color: C.text1, margin: 0, valign: "top" }, text: "" } },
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
  if (bg === "F5B800" && fg === HEX.lt1) fg = "0B2E6B";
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

// ---------- baseball deck body ----------
const AREA = {
  bat: { m: "F5B800", t: "FFF6D5", d: "0B2E6B", ic: "FaBaseballBall" },
  inf: { m: "1050A8", t: "E6EEFA", d: "0D3F87", ic: "FaMitten" },
  outf: { m: "3A9BDC", t: "E5F3FC", d: "17689F", ic: "FaExpandArrowsAlt" },
  bat2: { m: "0B2E6B", t: "E7EBF3", d: "0B2E6B", ic: "FaHandshake" },
  run: { m: "5C7A99", t: "EDF1F6", d: "3E5670", ic: "FaRunning" },
};
const NAVY = "1050A8", RED = "F5B800", INK = "0B2E6B";
async function panel(s, ic, big) {
  s.addShape(pres.shapes.PARALLELOGRAM, { x: 7.4, y: 0, w: 5.93, h: 7.5, fill: { color: NAVY }, line: { color: NAVY }, objectName: "panel" });
  s.addShape(pres.shapes.OVAL, { x: 9.15, y: 1.55, w: 3.2, h: 3.2, fill: { color: RED }, line: { color: RED }, objectName: "panel circle" });
  s.addImage({ data: await icon(ic, INK), x: 9.85, y: 2.25, w: 1.8, h: 1.8, altText: "icon", objectName: "panel icon" });
  if (big) txt(s, big, { x: 7.95, y: 5.3, w: 3.95, h: 1.0, fontSize: 34, bold: true, italic: true, color: RED, align: "right", valign: "middle" });
}
function label(s, t, y) {
  txt(s, t, { x: 0.8, y, w: 6.5, h: 0.4, fontSize: 13, bold: true, color: NAVY, charSpacing: 3 });
}
async function secDeco(s, K, num) {
  label(s, "SECTION " + num, 1.35);
  txt(s, num, { x: 0.8, y: 1.75, w: 4, h: 1.45, fontSize: 80, bold: true, italic: true, color: NAVY, valign: "bottom" });
  await panel(s, K.ic, null);
}
const STAGE = {
  "眼球運動": "入力", "周辺視野": "入力", "動きの感知": "入力", "中心視と周辺視の同時処理": "入力",
  "瞬間視・視覚記憶": "処理", "視覚探索": "処理", "空間認識": "処理", "集中の持続": "処理",
  "反応速度": "出力", "判断と抑制": "出力", "眼と手の協応": "出力",
};
pres.title = "視る力が変わると、プレーが変わる";

(async () => {
  section("はじめに");
  // 1 title
  let s = slide("TITLE");
  s.addText("視る力が変わると、\nプレーが変わる", { placeholder: "title" });
  s.addText("高校硬式野球部のためのビジョントレーニング\n選手のみなさん・監督の皆さまへ", { placeholder: "body" });
  txt(s, "ビジョンラボ（仮）", { x: 0.8, y: 6.3, w: 6, h: 0.5, fontSize: 16, color: C.text2, bold: true });
  label(s, "HIGH SCHOOL BASEBALL × VISION TRAINING", 1.55);
  await panel(s, "FaBaseballBall", "0.47 sec");
  s.addNotes("今日は「視る力が変わると、プレーが変わる」というテーマで、野球のプレーと視る力の関係、そしてチームでのビジョントレーニングの取り入れ方をお話しします。選手のみなさんにも、監督・指導者の方にも使っていただける内容にしています。");

  // 2 purpose
  s = slide("CONTENT");
  s.addText("今日お伝えしたいこと", { placeholder: "title" });
  s.addText("選手と監督、それぞれの立場で役立つポイントをまとめました", { placeholder: "lead" });
  const aud = [
    ["FaUserFriends", "選手のみなさんへ", AREA.inf, ["打撃・守備・走塁で、どんな視る力を使っているかを知る", "自分の見え方の得意・苦手に気づく", "毎日の練習に、短い時間で取り入れる"]],
    ["FaUserTie", "監督・指導者の方へ", AREA.bat2, ["プレーの場面と視る力の関係を整理する", "チーム全体で、無理なく続ける回し方を知る", "数値の使い方と、まだわかっていないことを知る"]],
  ];
  for (let i = 0; i < 2; i++) {
    const x = 0.6 + i * 6.15, K = aud[i][2];
    card(s, x, 2.05, 5.95, 3.75, K.t, "aud " + i);
    await iconCircle(s, x + 0.35, 2.3, 0.85, aud[i][0], K.m, HEX.lt1, aud[i][1]);
    txt(s, aud[i][1], { x: x + 1.4, y: 2.4, w: 4.3, h: 0.65, fontSize: 21, bold: true, color: K.d, valign: "middle" });
    txt(s, bullets(aud[i][3], { paraSpaceAfter: 12 }), { x: x + 0.4, y: 3.35, w: 5.3, h: 2.3, fontSize: 16, lineSpacingMultiple: 1.15 });
  }
  card(s, 0.6, 6.0, 12.15, 0.75, YT, "definition band");
  await iconCircle(s, 0.8, 6.07, 0.6, "FaEye", HEX.accent2, HEX.dk1, "definition");
  txt(s, [{ text: "用語について　", options: { bold: true, color: C.text2 } }, { text: "この資料では、注意を向けてしっかり見る力のことを「視（み）る力」と呼びます。" }],
    { x: 1.6, y: 6.0, w: 11.0, h: 0.75, fontSize: 16, valign: "middle" });
  s.addNotes("選手のみなさんには、自分がプレーの中でどんな視る力を使っているかを知り、毎日の練習に取り入れるヒントを持ち帰ってほしいと思います。監督・指導者の方には、チームでの回し方と、数値の正しい使い方をお伝えします。なお、この資料では、注意を向けてしっかり見る力を「視る力」と呼びます。");

  // 3 pitch time chart
  s = slide("CONTENT");
  s.addText("投球は、一瞬で本塁に届く", { placeholder: "title" });
  s.addText("投手板から本塁までの18.44mを、球速ごとに単純計算した時間です", { placeholder: "lead" });
  const sp = [110, 120, 130, 140, 150];
  const tm = sp.map((v) => Math.round((18.44 / (v / 3.6)) * 100) / 100);
  s.addChart(pres.charts.BAR, [{ name: "到達時間（秒）", labels: sp.map((v) => v + "km/h"), values: tm }], {
    x: 0.6, y: 2.0, w: 7.6, h: 4.7, barDir: "col", chartColors: ["C8D6EA", "A9BEDC", "86A3CE", "F5B800", "C8D6EA"],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00\"秒\"", dataLabelFontSize: 14, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.7, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt", showLegend: false, barGapWidthPct: 60,
    showTitle: false,
  });
  card(s, 8.6, 2.0, 4.15, 4.7, NAVY, "stat card");
  txt(s, "140km/hなら", { x: 8.95, y: 2.3, w: 3.5, h: 0.5, fontSize: 18, bold: true, color: "FFD54F" });
  txt(s, [{ text: "約0.47", options: { fontSize: 60, bold: true, italic: true } }, { text: "秒", options: { fontSize: 24, bold: true } }], { x: 8.95, y: 2.85, w: 3.6, h: 1.2, color: "FFC72C", valign: "middle" });
  txt(s, "この短い時間で、ボールを視て、球種やコースを判断し、スイングするかを決めています。", { x: 8.95, y: 4.2, w: 3.5, h: 1.4, fontSize: 15, lineSpacingMultiple: 1.2, color: C.background1 });
  txt(s, "※空気抵抗やリリース位置を考えない単純計算です", { x: 8.95, y: 5.85, w: 3.6, h: 0.6, fontSize: 11, color: "D6E2F3" });
  s.addNotes("投手板から本塁までは18.44メートルです。これを球速で割ると、140キロのボールはおよそ0.47秒で届く計算になります。実際には、投手はプレートより前でボールを離しますし、ボールは空気抵抗で少しずつ遅くなるので、この数字はあくまで目安です。いずれにしても、打者はとても短い時間で、視ることと判断することを済ませているということを感じてもらえればと思います。");

  // 4 map
  s = slide("CONTENT");
  s.addText("野球の場面ごとに使う視る力", { placeholder: "title" });
  s.addText("5つの場面に分けて、関わりの深い視る力を整理しました", { placeholder: "lead" });
  const mp = [
    ["bat", "打撃", "眼球運動\n判断と抑制\n動きの感知"],
    ["inf", "守備（内野）", "反応速度\n周辺視野\n眼と手の協応"],
    ["outf", "守備（外野）", "空間認識\n眼球運動\n視覚探索"],
    ["bat2", "バッテリー", "周辺視野\n中心視と周辺視の同時処理\n眼と手の協応"],
    ["run", "走塁", "動きの感知\n判断と抑制\n反応速度"],
    [null, "全員に共通", "集中の持続\n試合終盤まで視る力を保つ"],
  ];
  for (let i = 0; i < 6; i++) {
    const x = 0.6 + (i % 3) * 4.1, y = 2.05 + Math.floor(i / 3) * 2.4;
    const K = mp[i][0] ? AREA[mp[i][0]] : { m: "6B7A8F", t: "F2F6FB", d: "3D4A5C", ic: "FaUsers" };
    card(s, x, y, 3.85, 2.2, K.t, "map " + i);
    await iconCircle(s, x + 0.3, y + 0.3, 0.8, K.ic, K.m, HEX.lt1, mp[i][1]);
    txt(s, mp[i][1], { x: x + 1.3, y: y + 0.35, w: 2.4, h: 0.7, fontSize: 20, bold: true, color: K.d, valign: "middle" });
    txt(s, mp[i][2], { x: x + 0.3, y: y + 1.15, w: 3.4, h: 0.95, fontSize: 14, lineSpacingMultiple: 1.0 });
  }
  s.addNotes("野球の場面を、打撃、内野守備、外野守備、バッテリー、走塁の5つに分けました。そして、すべての場面に共通するのが、試合の最後まで視る力を保つ集中の持続です。ここから、それぞれの場面を詳しく見ていきます。");

  // ---------- section 01 ----------
  section("01 プレーの場面で視る");
  s = slide("SECTION");
  await secDeco(s, { ic: "FaBaseballBall" }, "01");
  s.addText("プレーの場面で視る", { placeholder: "title" });
  s.addText("打撃・守備・バッテリー・走塁で、どんな視る力が使われているかを見ていきます", { placeholder: "body" });
  s.addNotes("ここからは、プレーの場面ごとに、使われている視る力と、おすすめのドリルをご紹介します。");

  const AR = [
    { k: "bat", name: "打撃", lead: "投球を最後まで視て、打つか見送るかを素早く決める",
      scenes: ["投手の手元からボールへ、視線を素早く移す", "ストライクかボールかを見極めて、ボール球に手を出さない", "変化の始まりに気づき、スイングを合わせる"],
      funcs: ["眼球運動", "判断と抑制", "動きの感知", "反応速度"], drills: ["眼球運動", "判断タッチ", "瞬間反応"],
      tip: "判断タッチは、速さより「赤に触らない」ことを優先します。見送る力を意識しましょう。",
      note: "打撃では、投手の手元からボールへ視線を移す眼球運動、ボール球を見送る判断と抑制が特に関わります。ただし、ドリルの成績が上がることで打率が上がるかどうかは、確かめられていません。" },
    { k: "inf", name: "守備（内野）", lead: "打球への一歩目と、走者・味方の位置の把握",
      scenes: ["打球に素早く反応して、一歩目を出す", "ボールを捕りながら、走者の動きを視野に入れる", "併殺や送球先を、瞬時に判断する"],
      funcs: ["反応速度", "周辺視野", "判断と抑制", "眼と手の協応"], drills: ["瞬間反応", "周辺視野", "眼と手の協応"],
      tip: "周辺視野は、中央の＋から眼を離さないことが大切です。顔を動かさずに周りを感じます。",
      note: "内野守備では、打球への反応と、ボールを捕りながら走者や味方を視野に入れる周辺視野が関わります。周辺視野のドリルは、中央から眼を離さずに行うことが一番のポイントです。" },
    { k: "outf", name: "守備（外野）", lead: "打球の行方を読み、落下点へ素早く入る",
      scenes: ["打球の角度と速さから、落下点を予測する", "背走しながら、ボールの位置を見失わない", "走者と中継の位置を確認して、返球先を決める"],
      funcs: ["空間認識", "眼球運動", "視覚探索", "判断と抑制"], drills: ["空間認識", "眼球運動", "順番タッチ"],
      tip: "空間認識は、止まった場所を「上から見た図」に置き換える感覚をつかむ練習です。",
      note: "外野守備では、打球の行方から落下点を組み立てる空間認識が関わります。アプリの空間認識ドリルは、斜めから見た景色と上から見た図を対応させる練習です。" },
    { k: "bat2", name: "バッテリー", lead: "投手は走者とサイン、捕手は捕球とグラウンド全体",
      scenes: ["投手：セットポジションで、走者の動きを視野の端でとらえる", "捕手：変化球を最後まで視て、確実に捕球する", "捕手：守備位置や走者を見渡して、指示を出す"],
      funcs: ["周辺視野", "中心視と周辺視の同時処理", "眼と手の協応", "視覚探索"], drills: ["中心部・周辺部の感知力", "周辺部の感知力", "眼と手の協応"],
      tip: "中心部・周辺部の感知力は、中央の目印を視ながら周りに反応します。牽制の場面をイメージしましょう。",
      note: "投手は、捕手を見ながら走者の動きを視野の端でとらえる場面があります。捕手は、捕球とグラウンド全体の把握の両方が求められます。中心と周辺を同時に扱うドリルが合っています。" },
    { k: "run", name: "走塁", lead: "打球と守備の動きを視て、進むか止まるかを決める",
      scenes: ["投手のモーションの始まりに気づき、スタートを切る", "打球と野手の位置から、次の塁を狙うか判断する", "ベースコーチの合図を、走りながら確認する"],
      funcs: ["動きの感知", "判断と抑制", "周辺視野", "反応速度"], drills: ["周辺部の感知力", "判断タッチ", "瞬間反応"],
      tip: "動き出しに反応する「瞬間反応」と、止まる判断の「判断タッチ」を組み合わせます。",
      note: "走塁では、投手の動き出しに気づく動きの感知と、進むか止まるかを決める判断と抑制が関わります。スタートの速さだけでなく、止まる判断も同じくらい大切です。" },
  ];
  for (const a of AR) {
    const K = AREA[a.k];
    s = slide("CONTENT");
    s.addText([{ text: a.name }], { placeholder: "title" });
    s.addText(a.lead, { placeholder: "lead" });
    // scenes
    card(s, 0.6, 2.05, 4.3, 4.6, K.t, "scene card");
    await iconCircle(s, 0.9, 2.3, 0.8, K.ic, K.m, HEX.lt1, a.name);
    txt(s, "こんな場面で", { x: 1.85, y: 2.4, w: 2.9, h: 0.6, fontSize: 19, bold: true, color: K.d, valign: "middle" });
    txt(s, bullets(a.scenes, { paraSpaceAfter: 14 }), { x: 0.95, y: 3.3, w: 3.75, h: 3.2, fontSize: 16, lineSpacingMultiple: 1.15 });
    // funcs
    txt(s, "使う視る力", { x: 5.25, y: 2.1, w: 3.6, h: 0.5, fontSize: 19, bold: true, color: C.text2 });
    for (let j = 0; j < a.funcs.length; j++) {
      const st = SC[STAGE[a.funcs[j]]], y = 2.75 + j * 0.98;
      card(s, 5.25, y, 3.6, 0.8, st.t, "func " + j);
      txt(s, [{ text: STAGE[a.funcs[j]], options: { fontSize: 11, bold: true, color: st.d, breakLine: true } }, { text: a.funcs[j], options: { fontSize: 16, bold: true } }],
        { x: 5.5, y, w: 3.2, h: 0.8, valign: "middle" });
    }
    // drills + tip
    card(s, 9.2, 2.05, 3.55, 4.6, NAVY, "drill card");
    await iconCircle(s, 9.45, 2.3, 0.7, "FaListOl", RED, HEX.lt1, "drills");
    txt(s, "おすすめドリル", { x: 10.3, y: 2.35, w: 2.3, h: 0.6, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    txt(s, a.drills.map((d, j) => ({ text: (j + 1) + "　" + d, options: { breakLine: j < a.drills.length - 1, paraSpaceAfter: 8, bold: true } })),
      { x: 9.5, y: 3.15, w: 3.1, h: 1.45, fontSize: 15, color: C.background1 });
    card(s, 9.45, 4.7, 3.05, 1.75, HEX.lt1, "tip");
    txt(s, [{ text: "意識ポイント", options: { bold: true, color: NAVY, breakLine: true, fontSize: 13 } }, { text: a.tip, options: { fontSize: 14 } }],
      { x: 9.6, y: 4.8, w: 2.8, h: 1.6, lineSpacingMultiple: 1.1 });
    s.addNotes(a.lead + "。" + a.note);
  }

  // ---------- section 02 ----------
  section("02 チームでの取り入れ方");
  s = slide("SECTION");
  await secDeco(s, { ic: "FaUsers" }, "02");
  s.addText("チームでの取り入れ方", { placeholder: "title" });
  s.addText("限られた練習時間の中で、無理なく続けるための回し方をご紹介します", { placeholder: "body" });
  s.addNotes("ここからは、チームでどのように取り入れるかをお話しします。大切なのは、無理なく続けられる形にすることです。");

  // timing
  s = slide("CONTENT");
  s.addText("いつ取り入れるか", { placeholder: "title" });
  s.addText("毎日の練習・月に1回・シーズンの節目で、使い方を分けます（取り入れ方の一例です）", { placeholder: "lead" });
  const tmg = [
    ["FaStopwatch", "毎日の練習", "トレーニングモード", "打撃練習の順番待ちやウォームアップの時間に、1人5分前後。場面に合わせたドリルを2〜3種選びます。", SC["入力"]],
    ["FaCalendarAlt", "月に1回", "測定モード", "同じ機器・同じ距離・同じ時間帯で測ります。前回との変化と、苦手な方向を確認します。", SC["処理"]],
    ["FaFlag", "シーズンの節目", "イベントモード", "ニックネームでランキングに挑戦。チームの雰囲気づくりや、楽しみながら続けるきっかけにします。", SC["出力"]],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 4.15, K = tmg[i][4];
    card(s, x, 2.05, 3.85, 4.6, K.t, "timing " + i);
    await iconCircle(s, x + 0.35, 2.35, 0.9, tmg[i][0], K.m, HEX.lt1, tmg[i][1]);
    txt(s, tmg[i][1], { x: x + 0.35, y: 3.45, w: 3.2, h: 0.55, fontSize: 21, bold: true, color: K.d });
    card(s, x + 0.35, 4.05, 2.6, 0.45, K.d, "mode chip " + i);
    txt(s, tmg[i][2], { x: x + 0.45, y: 4.05, w: 2.4, h: 0.45, fontSize: 14, bold: true, color: C.background1, valign: "middle" });
    txt(s, tmg[i][3], { x: x + 0.35, y: 4.7, w: 3.2, h: 1.85, fontSize: 15, lineSpacingMultiple: 1.2 });
  }
  s.addNotes("取り入れ方の一例です。毎日の練習では、打撃練習の順番待ちなどのすき間時間を使うと、全体練習の時間を削らずに済みます。月に1回は、同じ条件で測定して変化を確かめます。シーズンの節目には、イベントモードのランキングで楽しく盛り上げるのもよいと思います。時間や回数は、チームの状況に合わせて調整してください。最適な頻度については、確かな根拠はまだありません。");

  // team operation
  s = slide("CONTENT");
  s.addText("チーム機能を使った回し方", { placeholder: "title" });
  s.addText("アプリのチーム機能を使うと、部員が多くてもスムーズに交代できます", { placeholder: "lead" });
  const ops = [["FaUsers", "1  チームを作る", "選手を登録し、チーム名でまとめます"], ["FaSyncAlt", "2  順番に交代", "「次の選手」ボタンで、すぐ次の人へ"],
    ["FaChartLine", "3  一覧で確認", "チーム平均と一人ひとりのベストを表で"], ["FaTrophy", "4  ランキング", "イベントモードで、楽しく競い合う"]];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.1, K = Object.values(SC)[i];
    card(s, x, 2.15, 2.75, 2.75, K.t, "op " + i);
    await iconCircle(s, x + 0.95, 2.4, 0.85, ops[i][0], K.m, HEX.lt1, ops[i][1]);
    txt(s, ops[i][1], { x: x + 0.15, y: 3.4, w: 2.45, h: 0.5, fontSize: 18, bold: true, align: "center", color: K.d });
    txt(s, ops[i][2], { x: x + 0.2, y: 3.95, w: 2.35, h: 0.85, fontSize: 15, align: "center" });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.78, y: 3.3, w: 0.29, h: 0.4, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 }, objectName: "op arrow " + i });
  }
  card(s, 0.6, 5.2, 12.1, 1.45, YT, "op note");
  txt(s, "部員が多いときのコツ", { x: 0.9, y: 5.32, w: 5, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
  txt(s, "モニターを2台に分ける、ポジションごとに時間帯を決めるなど、待ち時間が長くならない工夫をすると続けやすくなります。記録はニックネームでも登録できます。",
    { x: 0.9, y: 5.78, w: 11.5, h: 0.8, fontSize: 15, lineSpacingMultiple: 1.15 });
  s.addNotes("アプリにはチーム機能があります。チームを作って選手を登録しておけば、「次の選手」ボタンで順番に交代でき、チーム平均や一人ひとりのベストを一覧で確認できます。イベントモードでは、ニックネームでランキングに参加できます。");

  // measurement
  s = slide("CONTENT");
  s.addText("測定と振り返りの流れ", { placeholder: "title" });
  s.addText("同じ条件で測り、その選手自身の変化を確かめます", { placeholder: "lead" });
  const cyc = [["FaClipboardCheck", "測定", "今の状態を知る"], ["FaSearch", "振り返り", "苦手な方向・左右差を確認"], ["FaDumbbell", "トレーニング", "場面に合わせたドリル"], ["FaRedo", "再測定", "1か月後、同じ条件で"]];
  for (let i = 0; i < 4; i++) {
    const ang = [Math.PI, -Math.PI / 2, 0, Math.PI / 2][i];
    const cx = 3.4 + Math.cos(ang) * 2.0, cy = 4.3 + Math.sin(ang) * 1.55, K = Object.values(SC)[i];
    await iconCircle(s, cx - 0.5, cy - 0.5, 1.0, cyc[i][0], K.m, HEX.lt1, cyc[i][1]);
  }
  txt(s, "測定", { x: 0.6, y: 4.9, w: 1.6, h: 0.4, fontSize: 15, bold: true, align: "center", color: SC["入力"].d });
  txt(s, "振り返り", { x: 4.05, y: 2.55, w: 1.8, h: 0.4, fontSize: 15, bold: true, color: SC["処理"].d });
  txt(s, "トレーニング", { x: 4.3, y: 4.9, w: 2.2, h: 0.4, fontSize: 15, bold: true, align: "center", color: SC["出力"].d });
  txt(s, "再測定", { x: 4.05, y: 5.65, w: 1.8, h: 0.4, fontSize: 15, bold: true, color: SC["活用"].d });
  s.addShape(pres.shapes.OVAL, { x: 1.4, y: 2.75, w: 4.0, h: 3.1, fill: { type: "none" }, line: { color: "CFE3EA", width: 2, dashType: "dash" }, objectName: "cycle ring" });
  card(s, 7.1, 2.05, 5.65, 4.6, "F1F8FB", "measure points");
  txt(s, "測るときの約束", { x: 7.45, y: 2.3, w: 5, h: 0.5, fontSize: 19, bold: true, color: C.text2 });
  txt(s, bullets([
    "機器・画面からの距離・時間帯をそろえる",
    "練習の疲れが少ない時間に測る",
    "比べるのは「ほかの選手」ではなく「前回の自分」",
    "スコアは施設独自の基準で、医学的な検査ではない",
  ], { paraSpaceAfter: 12 }), { x: 7.45, y: 2.95, w: 5.0, h: 3.5, fontSize: 16, lineSpacingMultiple: 1.15 });
  s.addNotes("測定、振り返り、トレーニング、再測定のサイクルで進めます。比べるときは条件をそろえることが大切です。また、比べる相手はほかの選手ではなく、前回の自分です。スコアは当施設独自の基準で、医学的な検査ではありません。");

  // ---------- section 03 ----------
  section("03 監督・選手のみなさんへ");
  s = slide("SECTION");
  await secDeco(s, { ic: "FaUserTie" }, "03");
  s.addText("監督・選手のみなさんへ", { placeholder: "title" });
  s.addText("数値の使い方、取り組み方、そして正しい期待のしかたをお伝えします", { placeholder: "body" });
  s.addNotes("最後に、監督・指導者の方と選手のみなさんに、それぞれお願いしたいことをお伝えします。");

  // coach
  s = slide("CONTENT");
  s.addText("監督・指導者の方へ", { placeholder: "title" });
  s.addText("数値は、選手を比べるためではなく、選手の変化に気づくために使います", { placeholder: "lead" });
  const co = [
    ["FaChartLine", "変化を見る", "その選手の前回と今回を比べます。選手どうしの序列づけには使いません。"],
    ["FaBan", "起用の材料にしない", "試合成績との結びつきは確かめられていないため、レギュラー選考の判断には使わないでください。"],
    ["FaSearch", "苦手方向を話題に", "苦手な方向が見つかったら、守備位置での見え方を選手と話し合うきっかけにします。"],
    ["FaCommentDots", "声かけの工夫", "「速くなったね」に加えて「何を意識した？」と聞くと、選手自身の気づきが深まります。"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 6.15, y = 2.05 + Math.floor(i / 2) * 2.35, K = i === 1 ? SC["出力"] : SC["処理"];
    card(s, x, y, 5.95, 2.15, K.t, "coach " + i);
    await iconCircle(s, x + 0.3, y + 0.3, 0.9, co[i][0], K.m, HEX.lt1, co[i][1]);
    txt(s, co[i][1], { x: x + 1.45, y: y + 0.3, w: 4.25, h: 0.5, fontSize: 19, bold: true, color: K.d });
    txt(s, co[i][2], { x: x + 1.45, y: y + 0.85, w: 4.25, h: 1.2, fontSize: 15, lineSpacingMultiple: 1.15 });
  }
  s.addNotes("監督・指導者の方へのお願いです。数値は、選手どうしを比べて序列をつけるためではなく、一人ひとりの変化に気づくために使ってください。特に、ドリルの成績と試合の成績の結びつきは確かめられていないため、起用やレギュラー選考の材料にはしないことをおすすめします。");

  // player
  s = slide("CONTENT");
  s.addText("選手のみなさんへ", { placeholder: "title" });
  s.addText("ちょっとした意識で、トレーニングの中身が変わります", { placeholder: "lead" });
  const pl = [
    ["FaRulerHorizontal", "毎回同じ条件で", "画面からの距離や立つ位置をそろえると、自分の変化が正しくわかります。"],
    ["FaLightbulb", "結果より気づき", "点数だけでなく「どこが見えにくかったか」を覚えておきましょう。"],
    ["FaBaseballBall", "試合の場面をイメージ", "牽制、打球判断、ボール球の見送りなど、自分のプレーと結びつけて取り組みます。"],
    ["FaBed", "疲れたら休む", "眼が疲れた、頭が痛いと感じたら、無理をせずに休みます。"],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 2.0 + i * 1.18, K = Object.values(SC)[i];
    card(s, 0.6, y, 12.15, 1.0, i % 2 ? "F1F8FB" : K.t, "player " + i);
    await iconCircle(s, 0.8, y + 0.12, 0.76, pl[i][0], K.m, HEX.lt1, pl[i][1]);
    txt(s, pl[i][1], { x: 1.8, y, w: 3.4, h: 1.0, fontSize: 18, bold: true, color: K.d, valign: "middle" });
    txt(s, pl[i][2], { x: 5.2, y, w: 7.3, h: 1.0, fontSize: 15, valign: "middle" });
  }
  s.addNotes("選手のみなさんへ。毎回同じ条件で取り組むこと、点数だけでなく自分の見え方に気づくこと、試合の場面をイメージすること、そして疲れたら休むこと。この4つを意識してみてください。");

  // expectation
  s = slide("CONTENT");
  s.addText("期待できること・まだわからないこと", { placeholder: "title" });
  s.addText("正しく期待することが、長く続けるためのいちばんの近道です", { placeholder: "lead" });
  const ev = [["FaCheckCircle", "期待できること", SC["入力"], [
    "練習したドリルの成績は、慣れや見方の工夫も含めて伸びやすい",
    "自分の見え方の特徴（左右差・苦手方向）を数字で知ることができる",
    "「視ること」を意識するきっかけになる",
    "順番待ちなどのすき間時間を活用できる"]],
    ["FaQuestionCircle", "まだわからないこと", SC["出力"], [
    "ドリルの成績が、打率や守備などの試合成績にどこまで結びつくか（研究でも結果が分かれています）",
    "効果がどのくらい続くか",
    "最適な頻度や期間"]]];
  for (let i = 0; i < 2; i++) {
    const x = 0.6 + i * 6.15, K = ev[i][2];
    card(s, x, 2.05, 5.95, 3.95, K.t, ev[i][1]);
    await iconCircle(s, x + 0.3, 2.3, 0.8, ev[i][0], K.m, HEX.lt1, ev[i][1]);
    txt(s, ev[i][1], { x: x + 1.3, y: 2.4, w: 4.4, h: 0.6, fontSize: 20, bold: true, color: K.d, valign: "middle" });
    txt(s, bullets(ev[i][3], { paraSpaceAfter: 10 }), { x: x + 0.3, y: 3.3, w: 5.4, h: 2.6, fontSize: 15, lineSpacingMultiple: 1.1 });
  }
  txt(s, "このトレーニングは、視力（近視・乱視など）の矯正や、眼の病気の治療を目的とするものではありません。",
    { x: 0.6, y: 6.2, w: 12.1, h: 0.5, fontSize: 15, bold: true, color: SC["出力"].d });
  s.addNotes("ドリルの成績が伸びることは期待できますが、それが打率や守備などの試合成績にどこまで結びつくかは、研究でも結果が分かれており、確かなことはわかっていません。効果の持続や最適な頻度もわかっていません。また、視力の矯正や病気の治療を目的としたものではありません。");

  // safety
  s = slide("CONTENT");
  s.addText("安全に行うための約束", { placeholder: "title" });
  s.addText("野球部の練習の中で行うときに、特に気をつけたいことです", { placeholder: "lead" });
  const sf = [["FaRegClock", "眼の疲れ", "1回の時間を短くし、合間に遠くを見て休みます。"],
    ["FaSun", "光の点滅", "光や点滅で気分が悪くなった経験のある人は、事前に申し出て、無理に行いません。"],
    ["FaUserMd", "見え方の異常", "見えにくい、物が二重に見える、頭痛が続くときは、眼科の受診を優先します。"],
    ["FaBaseballBall", "道具を持たない", "バットやボールを持ったまま行わず、モニターの周りに人や物を置かないようにします。"],
    ["FaTint", "体調を優先", "暑い日の練習後など、体調がすぐれないときは休みます。水分補給も忘れずに。"]];
  for (let i = 0; i < 5; i++) {
    const y = 2.0 + i * 0.95;
    await iconCircle(s, 0.6, y, 0.72, sf[i][0], i === 2 ? HEX.accent3 : HEX.accent1, HEX.lt1, sf[i][1]);
    txt(s, sf[i][1], { x: 1.55, y, w: 2.6, h: 0.72, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
    txt(s, sf[i][2], { x: 4.2, y, w: 8.5, h: 0.72, fontSize: 15, valign: "middle" });
  }
  s.addNotes("安全面の約束です。特に野球部では、バットやボールを持ったまま行わないこと、モニターの周りを片づけておくことをお願いします。見え方に異常がある場合は、トレーニングより眼科の受診を優先してください。");

  // summary
  section("まとめ");
  s = slide("TITLE");
  s.addText("まとめ", { placeholder: "title" });
  label(s, "SUMMARY", 1.55);
  s.addShape(pres.shapes.PARALLELOGRAM, { x: 8.6, y: 0, w: 4.73, h: 4.1, fill: { color: NAVY }, line: { color: NAVY }, objectName: "sum panel" });
  s.addImage({ data: await icon("FaBaseballBall", "FFC72C"), x: 10.3, y: 1.15, w: 1.8, h: 1.8, altText: "ball", objectName: "sum icon" });
  const sum = [["FaEye", "野球は、一瞬で視て決めるスポーツ"], ["FaUsers", "すき間時間とチーム機能で、無理なく続ける"], ["FaBalanceScale", "数値は前回の自分と比べ、正しく期待する"]];
  for (let i = 0; i < 3; i++) {
    const x = 0.8 + i * 4.0, K = Object.values(SC)[i];
    card(s, x, 4.45, 3.75, 1.45, K.t, "sum card " + i);
    await iconCircle(s, x + 0.25, 4.75, 0.85, sum[i][0], K.m, HEX.lt1, "sum " + i);
    txt(s, sum[i][1], { x: x + 1.25, y: 4.55, w: 2.35, h: 1.25, fontSize: 16, color: K.d, bold: true, valign: "middle" });
  }
  txt(s, "ご質問・ご相談は ビジョンラボ（仮） までお気軽にどうぞ", { x: 0.8, y: 6.3, w: 11, h: 0.5, fontSize: 15, color: C.accent6 });
  s.addNotes("まとめです。野球は、一瞬で視て、判断して、動くスポーツです。すき間時間とチーム機能を使って無理なく続け、数値は前回の自分と比べながら、正しく期待して取り組んでいきましょう。ご清聴ありがとうございました。");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
