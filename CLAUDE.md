# 駅ビンゴバトル（旧名 NORI）— セッションの入口

Tokyo On Foot の遊びのひとつ（サイトの「遊ぶ」の行き先）。リポジトリ名と URL は NORI のまま。チームで電車に乗り、トランプの数だけ移動して駅ビンゴを埋める遊び。
**東京メトロラン（`projects/tokyo-metro-run`）とは別のアプリ。**既存のコードは流用しない。

## 最初に読む

| ファイル | 中身 |
|---|---|
| `docs/design-v1.md` | 設計の正本（決定事項・記録の持ち方・画面・時間別の設定・ルール） |
| `docs/screens-v2.md` | 画面仕様（2027-01-01 の作り直し。v1 は前の見た目の記録） |
| `docs/design-brief.md` | 作り直しの設計（戦略・要件・構造・骨格・表層） |
| `docs/setup-owner.md` | Firebase 作成・Vercel 接続の手順（2026-10-19 実施済み。作り直すときの記録） |
| `~/ai-projects/audits/2026-10-13-tokyo-metro-run/AUDIT.md` | 旧アプリの検収。同じ失敗をしないための参照 |

## 原則の文書（作業の前に読む）

- 誰の何のための物か・やらないこと: @docs/PRODUCT.md
- 見た目と言葉の原則: @docs/DESIGN.md
- 守るもの: @docs/SECURITY.md
- 変更を確かめるとき: `.claude/skills/verify/SKILL.md`

## PR を出す前に

1. 確かめる：`.claude/skills/verify/SKILL.md` を通す。通らない段は直す。確かめられない段は、理由を PR の本文に書く。
2. 自分の差分を読み直す：この変更が足した不具合は直す。前からあった不具合は直さず、PR の本文の「別に見つかったこと」に書く。直しは2回まで。
3. PR の本文は5つの欄で書く：結論（マージしたか・しなかった理由）／何を変えたか／どこに影響するか／確かめた結果／確かめていないこと。マージは、確かめが通り、ぶつかりが無ければ、PR を出したセッションがしてよい（2027-01-02 に変更）。データベースの変更・課金・外への送信を含む PR はマージせず、持ち主に確かめる。

## 現在地（2027-01-01）

- **2027-01-01 色を変えた**：Tokyo On Foot とそろえるのをやめ、東京メトロの路線の色と駅の番号、にぎやかな色にした（持ち主の判断。`docs/DESIGN.md`）。路線の色・記号・駅の番号は `src/data/metro.js`。駅の番号は東京メトロ公式サイトの駅一覧で137駅ぶんを確かめた（テストは25件）。形と書体は前のまま。遊びの決まりとデータの形は変えていない
- **2027-01-01 押しまちがいの守りを足した**（`src/ui/`）：開始と取消はシートで確かめる／札は続けて押しても1枚（1.5秒）／札を引いたあと、駅の盤に「盤にないので札を引く」／お題なしの部屋の点は駅だけ／同じ点は同じ順位（`src/state.js` の placeOf）／JOKER は「今の路線の好きな駅へ」。遊びの決まりとデータの形は変えていない。テストは24件。決まっていないこと：最初の駅をどこにするか
- **2027-01-01 お題を東京メトロランの物に置き換えた**：新しい部屋で引くのは、東京メトロランの24件のうち17件（`src/data/missions.js` の t で始まる id。9件は、だれが見ても同じ答えになるように言葉を足した）。答えが割れる5件と会社名の2件（08・09・10・13・16・20・22）は、持ち主が考え直していて、入れていない。m01〜m39 は古い部屋のために残し、新しい部屋では引かない。同じ日に AI が足した9件・書き直した7件は取りやめ、7件の文言は前に戻した
- **2027-01-01 お題の盤と中身**：4時間のお題の盤 3×3 は、真ん中を ★ にしてお題を8件にした（`src/board.js` の missionCount・`src/state.js` の missionGrid。お題が9件の古い部屋は前の数え方のまま）。お題は9件を引かない印（`retired`）にし、7件の文言を直し、m31〜m39 を足した（`src/data/missions.js`。引くのは30件）。`database.rules.json` は変えていない。テストは23件
- **2027-01-01 画面を作り直した**：名前を「駅ビンゴバトル」に、見た目を Tokyo On Foot（太い線・点の地・水色 #BFE4FF・M PLUS Rounded 1c／Zen Maru Gothic）にそろえた。変えたのは `index.html`・`src/styles.css`・`src/main.js`・`src/ui/`・`public/og.jpg`・`public/favicon.svg`。この時点では、遊びの決まり・お題・データの形・`database.rules.json` は変えていない（お題は上の行で変えた）。実機2台テストは未実施のまま

- 2027-01-01 「PR を出す前に」の3行を足した（文書だけ。動きは変わらない）
- 2026-12-28 原則の文書（`docs/PRODUCT.md`・`docs/DESIGN.md`・`docs/SECURITY.md`）と、確かめ方のスキルを足した。コードは変えていない
- **2026-12-31 ルールに `walks` を足した**：山手線一周（tokyo-on-foot リポジトリの `yamanote.html`）のライブ共有が、このプロジェクトのデータベースを使う。`walks/ID` に { o:書いた人, p:記録の短い文字, u:時刻 }。読むのは ID を知っている人（一覧は読めない・30日で読めなくなる）、書くのは作った本人だけ。`rooms` のルールは変えていない。ルールのテストは16件（`npm run test:rules`）。本番への反映は `firebase deploy --only database`（オーナーの確認のあと）

- **2026-10-23 お題の入口と中身**：お題の文字を押す→どの到着に付けるかを選ぶ（`src/ui/play.js` pickArrival・`src/state.js` openArrivals）。到着直後の一覧と金ボタンは廃止。お題は 30 件で確定（`src/data/missions.js`・初期20件はそのまま＋m21〜m30）。基準は設計 §5。ルール（database.rules.json）は変更なし。実機2台テストは未実施のまま

- **2026-10-20 SEO/Search Console**：`index.html` に canonical・og:url・og:image（`public/og.jpg`）・Twitter カード、`public/robots.txt`・`public/sitemap.xml` を追加（`6f21ff2`・本番反映済み）。Search Console（omata.yusuke1990）に `https://nori-olive-eta.vercel.app/` を登録・所有権確認済み・sitemap 送信済み。検証メタは index.html にあり、削除すると所有権が失効する

- **本番稼働中：https://nori-olive-eta.vercel.app**（2026-10-19 接続。本番で部屋作成・参加まで確認済み）
- 設計 §7 の 1〜5 を実施：
  1. 駅データ：N02-24 → 都内 647 駅・73 路線（`src/data/stations.json`、`scripts/extract-stations.py`）
  2. 状態計算：`src/state.js`（純関数）＋ `test/` 19 件（`npm test`）
  3. ルール：`database.rules.json` ＋ エミュレータでのルールテスト 11 件（`npm run test:rules`・Java 必要）
  4. 画面4つ：`src/ui/`（見た目は 2027-01-01 に作り直した）
  5. 同時操作・圏外復帰：エミュレータで確認（同時到着6件・goOffline→到着→goOnline で記録が残る）。**実機2台は未実施**
- 残り：実機2台での同時操作テスト（設計 §7-5 の最後）
- お題の id は変えない・消さない（30日以内の古い部屋が参照する）
- お題は持ち主が決める。AI が足さない・書き直さない。直すときは、案を見せて答えをもらってから（2027-01-01 持ち主の指摘）
- JR は N02 の正式名でなく運転系統名で選べるようにした（山手線 30 駅・京浜東北線・埼京線を合成、東北線・東海道線・赤羽線は隠す）。
  合成の駅名リストは `scripts/extract-stations.py` の `JR_SERVICE_LINES`

## 開発

```
npm install
npm test                       # 純関数の単体テスト
npm run test:rules             # RTDB ルール（firebase emulators:exec・Java が要る：export PATH="/opt/homebrew/opt/openjdk/bin:$PATH"）
npm run emulators              # database + auth エミュレータ
npm run dev:emu                # エミュレータに繋いだ開発サーバー（VITE_EMULATOR=1）
```

- 駅データを作り直す：N02-24 と N03（東京都）の GeoJSON を国土数値情報から取り、`python3 -I scripts/extract-stations.py <N02 Station.geojson> <N03 13.geojson> src/data/stations.json`
- 開発中はブラウザの `window.__nori.goOffline()` / `goOnline()` で圏外と復帰を再現できる（本番ビルドには入らない）

## インフラ情報

- Vercelアカウント: omata.yusuke1990@gmail.com / team slug `omt1990`（push で自動デプロイ。CLI 直デプロイ禁止）
- Firebase: プロジェクト `nori`（ID `nori-6252e`・omata.yusuke1990@gmail.com）。Realtime Database は asia-southeast1、匿名認証は30日で自動削除。ルールは `database.rules.json` をコンソールに貼って公開（2026-10-19）。tokyo-metro-run は使わない
- Supabase: 不要
- GitHubリポジトリ: omt1990/nori（PUBLIC。`src/firebase.config.js` の値は公開してよいもの。守りは `database.rules.json`）
- 本番URL: https://nori-olive-eta.vercel.app（Vercel プロジェクト `nori`・omt1990s-projects・Hobby）
- ステータス: LIVE
- 区分: 個人

## 実装するときの約束

- 状態は**出来事の追記**だけで持つ（`docs/design-v1.md` §2）。全体を上書きする `set` を書かない（書くのは `push` と、存在しなければ通る `set`、多経路 `update` だけ）
- 運営という役割を作らない。承認・割り当て・手動終了の画面を作らない
- 写真を保存しない。名前以外の個人情報を持たない
- 外部ライブラリは版を固定する（`package.json` は exact 指定）
- 画面上の文字は 数値・ラベル・操作 の3種だけ（design スキル 第3章 大原則2）
- `src/firebase.config.js` の apiKey は秘密検知（Google APIキー）に引っかかるが、Firebase ウェブ用の公開識別子なので誤検知。この行を変えるコミットは `--no-verify`
- 新しい知見は `~/ai-projects/roles/_lessons.md` へ
