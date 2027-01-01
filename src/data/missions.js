// お題。新しい部屋で引くのは、東京メトロランのお題（t で始まる id。番号は元の m01〜m24 と同じ）。
// m で始まる物は、前の一覧。古い部屋のために残し、新しい部屋では引かない（2027-01-01）。
// お題は持ち主が決める。AI が足さない・書き直さない（2027-01-01 持ち主の指摘）。
// id は変えない・消さない（30日以内の古い部屋が参照する）。部屋ごとに missionCount 件を引く。
// retired: true は、新しい部屋では引かない（2027-01-01：都心の地下鉄の駅前でほぼできない物・人の時間を使う物）。

export const MISSIONS = [
  { id: 'm01', text: '地元の人が勧める店に入る', retired: true },
  { id: 'm02', text: '地元の人に道を聞く', retired: true },
  { id: 'm03', text: '坂の名前を見つける', retired: true },
  { id: 'm04', text: '商店街のアーケードをくぐる', retired: true },
  { id: 'm05', text: '神社か寺で手を合わせる', retired: true },
  { id: 'm06', text: '川か橋の名前を読む', retired: true },
  { id: 'm07', text: '手書きの看板を見つける', retired: true },
  { id: 'm08', text: '公園のベンチに3分座る', retired: true },
  { id: 'm09', text: '駅前の銅像か碑を見つける', retired: true },
  { id: 'm10', text: '個人のパン屋でパンを買う', retired: true },
  { id: 'm11', text: '踏切を渡る', retired: true },
  { id: 'm12', text: '銭湯の煙突を見つける', retired: true },
  { id: 'm13', text: '車が通れない道を100m歩く', retired: true },
  { id: 'm14', text: '歩道橋の上から写真を撮る', retired: true },
  { id: 'm15', text: '猫を見つける', retired: true },
  { id: 'm16', text: '古い井戸かポンプを見つける', retired: true },
  { id: 'm17', text: '石段を登る', retired: true },
  { id: 'm18', text: '区の境の表示を見つける', retired: true },
  { id: 'm19', text: '街の音を10秒録る', retired: true },
  { id: 'm20', text: '丸いポストを見つける', retired: true },
  // 2026-10-23 追加（基準：1駅10分・写真で残る・街を見る目が変わる・説明なしで分かる・街に足さない・都心でも成立）
  { id: 'm21', text: '旧町名の表示を見つける', retired: true },
  { id: 'm22', text: '縦書きの看板を見つける', retired: true },
  { id: 'm23', text: '消えかけた文字を見つける', retired: true },
  { id: 'm24', text: '昭和の文字を見つける', retired: true },
  { id: 'm25', text: '創業年のある店を見つける', retired: true },
  { id: 'm26', text: 'シャッターの絵を見つける', retired: true },
  { id: 'm27', text: 'マンホールの絵柄を撮る', retired: true },
  { id: 'm28', text: '公衆電話を見つける', retired: true },
  { id: 'm29', text: '一番大きい番号の出口から出る', retired: true },
  { id: 'm30', text: '道に出た植木鉢を撮る', retired: true },
  // 2027-01-01 追加（基準は同じ。加えて、だれが見ても同じ答えになること）
  { id: 'm31', text: '定礎の石を見つける', retired: true },
  { id: 'm32', text: '交差点の名前を撮る', retired: true },
  { id: 'm33', text: '町の名前が入った店を見つける', retired: true },
  { id: 'm34', text: 'のれんのかかった店を見つける', retired: true },
  { id: 'm35', text: '町会の掲示板を見つける', retired: true },
  { id: 'm36', text: '祠かお地蔵さんを見つける', retired: true },
  { id: 'm37', text: '食品サンプルを撮る', retired: true },
  { id: 'm38', text: '木の名札を撮る', retired: true },
  { id: 'm39', text: '屋外の時計を撮る', retired: true },
  // 東京メトロランのお題（2027-01-01）。だれが見ても同じ答えになるように、持ち主の了承を得て言葉を足した。
  // 入れていない番号（08・09・10・13・16・20・22）は、持ち主が考え直している
  { id: 't01', text: 'ウィキペディアに記事がない公園の看板を撮る' },
  { id: 't02', text: '商店街のアーチを撮る' },
  { id: 't03', text: '駅の番号が01〜05の駅で降りる' },
  { id: 't04', text: '駅の番号が最後から5つの駅で降りる' },
  { id: 't05', text: '橋の名前の看板を撮る' },
  { id: 't06', text: '8番出口を撮る' },
  { id: 't07', text: '坂の案内板を撮る' },
  { id: 't11', text: '東西南北が入った駅で降りる' },
  { id: 't12', text: '漢数字が入った駅で降りる（百・千・万も）' },
  { id: 't14', text: '寺の名前がわかる写真を撮る' },
  { id: 't15', text: '神社の名前がわかる写真を撮る' },
  { id: 't17', text: 'ほかの駅にない、駅名が入った飲食店を撮る' },
  { id: 't18', text: '駅名が商品名に入った飲食物を買う' },
  { id: 't19', text: '東証プライム上場の本社を撮る' },
  { id: 't21', text: '国の重要文化財を撮る' },
  { id: 't23', text: '駅名の由来を書いた説明板を撮る' },
  { id: 't24', text: 'ホームから空が見える駅で降りる' },
];

/** 新しい部屋で引くお題。 */
export const ACTIVE_MISSIONS = MISSIONS.filter((m) => !m.retired);

export function missionText(id) {
  const m = MISSIONS.find((x) => x.id === id);
  return m ? m.text : id;
}
