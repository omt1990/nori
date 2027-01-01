// お題。Tokyo On Foot の目的（まだ知らない東京）に沿った一覧（2026-10-23 に 30 件で確定）。
// id は変えない・消さない（30日以内の古い部屋が参照する）。部屋ごとに missionCount 件を引く。
// retired: true は、新しい部屋では引かない（2027-01-01：都心の地下鉄の駅前でほぼできない物・人の時間を使う物）。

export const MISSIONS = [
  { id: 'm01', text: '地元の人が勧める店に入る', retired: true },
  { id: 'm02', text: '地元の人に道を聞く', retired: true },
  { id: 'm03', text: '坂の名前を見つける' },
  { id: 'm04', text: '商店街のアーケードをくぐる', retired: true },
  { id: 'm05', text: '神社か寺で手を合わせる' },
  { id: 'm06', text: '橋の名前の板を撮る' },
  { id: 'm07', text: '手書きの看板を見つける' },
  { id: 'm08', text: '公園のベンチに3分座る' },
  { id: 'm09', text: '銅像か石碑を見つける' },
  { id: 'm10', text: '駅の外のパン屋でパンを買う' },
  { id: 'm11', text: '踏切を渡る', retired: true },
  { id: 'm12', text: '銭湯の煙突を見つける', retired: true },
  { id: 'm13', text: '車が入れない路地を通り抜ける' },
  { id: 'm14', text: '歩道橋の上から写真を撮る' },
  { id: 'm15', text: '猫の絵か置物を撮る' },
  { id: 'm16', text: '古い井戸かポンプを見つける', retired: true },
  { id: 'm17', text: '屋外の階段を20段登る' },
  { id: 'm18', text: '区の境の表示を見つける', retired: true },
  { id: 'm19', text: '街の音を10秒録る' },
  { id: 'm20', text: '丸いポストを見つける', retired: true },
  // 2026-10-23 追加（基準：1駅10分・写真で残る・街を見る目が変わる・説明なしで分かる・街に足さない・都心でも成立）
  { id: 'm21', text: '旧町名の表示を見つける', retired: true },
  { id: 'm22', text: '縦書きの看板を見つける' },
  { id: 'm23', text: '消えかけた文字を見つける' },
  { id: 'm24', text: '「昭和」と書かれた物を見つける' },
  { id: 'm25', text: '創業年のある店を見つける' },
  { id: 'm26', text: 'シャッターの絵を見つける' },
  { id: 'm27', text: 'マンホールの絵柄を撮る' },
  { id: 'm28', text: '公衆電話を見つける' },
  { id: 'm29', text: '一番大きい番号の出口から出る' },
  { id: 'm30', text: '道に出た植木鉢を撮る' },
  // 2027-01-01 追加（基準は同じ。加えて、だれが見ても同じ答えになること）
  { id: 'm31', text: '定礎の石を見つける' },
  { id: 'm32', text: '交差点の名前を撮る' },
  { id: 'm33', text: '町の名前が入った店を見つける' },
  { id: 'm34', text: 'のれんのかかった店を見つける' },
  { id: 'm35', text: '町会の掲示板を見つける' },
  { id: 'm36', text: '祠かお地蔵さんを見つける' },
  { id: 'm37', text: '食品サンプルを撮る' },
  { id: 'm38', text: '木の名札を撮る' },
  { id: 'm39', text: '屋外の時計を撮る' },
];

/** 新しい部屋で引くお題。 */
export const ACTIVE_MISSIONS = MISSIONS.filter((m) => !m.retired);

export function missionText(id) {
  const m = MISSIONS.find((x) => x.id === id);
  return m ? m.text : id;
}
