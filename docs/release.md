# ストア公開・リリース手順

## 0.5.0公開の記録

2026-12-25、利用者よりChrome Web Store・Microsoft Edge Add-onsへの提出と公開完了の報告を受領。日付は報告受領日。ストア掲載版の独立確認、ストア版の起動・更新配信の追加確認は未記録。公開作業は[Issue #129](https://github.com/takus69/pokesleep-tool-extension/issues/129)で追跡。

- リリースPR: [#131](https://github.com/takus69/pokesleep-tool-extension/pull/131)
- 注釈付きタグ: v0.5.0、main commit: 517a2a5b9fc28db65e1c9c19e346d37b1425f70e
- 両ストア共通ZIP: pokesleep-tool-extension-v0.5.0.zip（554198 bytes）
- ZIP SHA-256: eb4cb23221406dc270b9b0a7897a67a23105d8228e1a38484fd343bf7dce255c
- 固定上流: b5ef00fdb1a04dfc30dc9a810b9673d915e0008b
- タグからのクリーンビルド、ZIP全10ファイル・ライセンス照合済み。GitHub Releaseへの添付は未実施。

## 0.5.0公開準備

2026-12-25、利用者よりChrome／Edge両方の確認OKとPR #128のマージ、0.5.0リリース準備の指示を受領。受入対象は8888c5480954ac3ceedda06758c777de693f9176、develop反映はf2fe068675ed1bcc0c07bf2e0a2170704f229e85。二重タブは開発版2件の同時有効化によるもので、片方を無効にして解消し、コード修正は追加していない。

全7目的に総合SP、関連する目的にきのみSP・食材SP・スキルSPを追加する。固定上流はb5ef00fdb1a04dfc30dc9a810b9673d915e0008b。権限・依存パッケージの変更なし。公式PokemonRpの4値をそのまま使用し、フィールドやイベント等のエナジー補正は加えない。

受入版はnpm run verify（41ファイル・349テスト）とGitHub Verify #110成功。受入content.js SHA-256はcda09c3af6db2cdcb112cc4e78bcfb4c74efd1d0ff12daaab0c638e729238ffc。準備ブランチでrelease:prepare成功（349テスト）、固定上流JSONの同期による内容差分なし、再ビルドのcontent.jsも受入ハッシュと一致した。配布依存のnpm audit --omit=devは指摘0件。以降の受入記録・提出文案の変更は文書のみ。

提出説明はdocs/store-listing.mdの0.5.0欄。タグ・両ストア共通ZIP・提出・公開確認は[Issue #129](https://github.com/takus69/pokesleep-tool-extension/issues/129)で追跡する。develop→mainのリリースPRにはCloses #127、Refs #129を記載する。正式な注釈付きv0.5.0タグとZIPは、レビュー済みリリースPRがmainへマージされた後、その正確なcommitから作成する。ストア公開確認まではREADMEの公開中版を変更しない。

## 0.4.0公開準備

2026-12-23、利用者より申請まで進めたいとの指示を受領。全ポケモン比較 #121 と新ポケモン・ホリデー対応 #123 をPR #124に統合。候補f7f0aaf、固定上流b5ef00fdb1a04dfc30dc9a810b9673d915e0008b。個別版c84ca8c・b342d9bの利用者受入は記録済み。2026-12-23、利用者から統合版のChrome／Edge受入完了とリリース準備の指示を受領。受入対象は統合コードf7f0aaf、文書を含む先端fc79754。

統合版のnpm run verify成功（38ファイル・334テスト、型検査、lint、ライセンス、ストア素材、本番ビルド）。content.js SHA-256はa83d9a5242eed4b3c8a05bbce0cd1e7b40bb271c37cb999fe68aa37ddc18804c。以降の文書更新は配布コードへ影響しない。

提出説明はdocs/store-listing.mdの0.4.0欄、タグ・共通ZIP・申請・公開確認は[Issue #125](https://github.com/takus69/pokesleep-tool-extension/issues/125)で追跡。リリースPRはCloses #121、Closes #123、Refs #125を記載する。正式ZIPは受入済みmain commitから作成する。

## 0.3.5公開準備

2026-12-09、利用者から手動確認・PRレビュー完了の回答とPR #117のマージ、公開準備の指示を受領。受入対象c353e5d、develop ca52247。i18next 26.3.4、Vitest 4.1.12、Vite 6.4.6と間接依存の監査修正。固定上流は072c27baae610db4abda773a28ed12f144efdf47、追加権限なし。

npm run verify成功（317テスト）、全依存audit 0件、クリーンnpm ci/build成功、Verify #98成功。受入content.js SHA-256: 58466e8d5fa5fb273000e9e905174065a6f083817fb1bb9a78d766b07307ff73。コード修正は#94、タグ・両ストア共通ZIP・公開作業は[Issue #118](https://github.com/takus69/pokesleep-tool-extension/issues/118)で追跡。正式ZIPはリリースPRのaccepted main commitから作成する。既存0.3.4タグ・ZIPは維持する。

提出説明はdocs/store-listing.mdの0.3.5欄。Web上の提出・公開確認は利用者が担当する。0.3.4のEdge Add-ons掲載版は2026-12-09確認で0.3.3のため、0.3.5の両ストア公開版を個別に確認する。READMEの公開版更新は実際の公開確認後に行う。

## 0.3.4公開の記録

2026-12-07、利用者よりChrome/Edge両方のunpacked受入完了と公開手続き開始の指示を受領。受入対象はdecd865（0.3.4）。固定上流072c27baae610db4abda773a28ed12f144efdf47。追加権限なし。ヒスイガーディ・ウインディ、おてつだいカバーS、スキルウィーク第4弾、料理使用率・きのみゾーン計算の互換性更新。

実装・受入は[Issue #110](https://github.com/takus69/pokesleep-tool-extension/issues/110)。npm run verify成功（316テスト）。公開タグとZIPはレビュー済みmain commitから確定した。2026-12-08、利用者よりストア公開済みの報告を受領。日付は報告受領日。ストア管理画面・掲載版の独立確認、ストア版の起動・更新配信の追加確認は未記録。

- リリースPR: [#113](https://github.com/takus69/pokesleep-tool-extension/pull/113)
- 注釈付きタグ: v0.3.4、main commit: 9cc302f75ae37cd50e9f7d53b149c928c8372f38
- 両ストア共通ZIP: pokesleep-tool-extension-v0.3.4.zip（552609 bytes）
- ZIP SHA-256: 713dee486497c4ddeee71239b8c59c76e2fc6f6eced39daf9bb9fff3c3cde2d4
- タグからnpm ci/build成功、受入content.js一致、全10ファイル・ライセンス照合、GitHub添付後のダウンロード一致。
- GitHub Release: [v0.3.4](https://github.com/takus69/pokesleep-tool-extension/releases/tag/v0.3.4)
- 公開結果: [Issue #111](https://github.com/takus69/pokesleep-tool-extension/issues/111)。依存監査は#94、自動同期は#95で継続。

同日、リモートdevelopが7e22cc3へ復元済みで、mainとファイル内容が一致しmainの祖先であることを確認。既存タグ・配布ZIPは維持する。

## 0.3.3公開の記録

固定上流は `810edfaaa2fa4ddb8b3a80f2a0d12b1b065d1975`。モンメン・エルフーン、ナッツと新イベントの互換性修正。追加権限なし。提出用更新説明は `docs/store-listing.md`。

2026-11-16、利用者よりChrome/Edge両方のunpacked受入とPR #104レビューの確認完了を受領。受入対象は `76f7cdf605df0dd7bdf03864c19e3ecef435ad71`、develop反映は `48f7a7e`。`release:prepare`・308テスト・GitHub CI成功。以降の受入記録は文書のみで、配布コードは同じ。

2026-11-16、利用者より両ストアへの審査提出報告を受領。2026-11-17、Chrome Web Store・Microsoft Edge Add-onsで0.3.3が公開されたとの報告を受領しました。日付は報告受領日です。ストア管理画面・掲載版の独立確認、ストア版の起動・更新配信の追加確認は未記録です。公開結果は [Issue #105](https://github.com/takus69/pokesleep-tool-extension/issues/105) に記録します。

- リリースPR: [#107](https://github.com/takus69/pokesleep-tool-extension/pull/107)
- 注釈付きタグ: `v0.3.3`、リリースcommit: `f4bc6b02eea9016e19d3a3bcba08e2fcbf68b658`
- 両ストア共通ZIP: `pokesleep-tool-extension-v0.3.3.zip`（551256 bytes）
- ZIP SHA-256: `dfa946c6caafb4cebd5a5f87502a01dc637cb2a67d08b197380874d6dd68a410`
- GitHub Release: [v0.3.3](https://github.com/takus69/pokesleep-tool-extension/releases/tag/v0.3.3)
- タグcommitからnpm ci/build成功、受入content.jsとのハッシュ一致、ZIP全10ファイル照合、添付後ダウンロードのハッシュ照合済み。

## 0.3.2公開の記録

2026-10-30、利用者からChrome Web Store・Microsoft Edge Add-onsで0.3.2が公開済みとの報告を受領し、[Issue #99](https://github.com/takus69/pokesleep-tool-extension/issues/99)を完了としてクローズしました。日付は報告受領日です。ストア版の起動・更新配信の追加確認は未記録です。GitHub Releaseは[v0.3.2](https://github.com/takus69/pokesleep-tool-extension/releases/tag/v0.3.2)です。

2026-10-27、利用者より警告修正後のChrome・Edge両方の動作確認済みと配布版作成の指示を受領しました。受入対象はPR #98の `0f74f72`。以降の変更は受入記録とリリース文書のみで、配布コードは同じです。

- 収録: ムウマ・ムウマージとマジカルフレイムLv.7、上流互換性追従、ナイトキャップ内部データの不要な警告修正（#95、PR #98）
- 固定上流: `9d4518000258a9353f5e1cb63ee17288f1ad0411`
- 両ストア共通ZIPの版: `0.3.2`
- 提出用更新説明: `docs/store-listing.md` の0.3.2更新説明
- タグcommit・成果物SHA-256・提出・公開の確定記録は[Issue #99](https://github.com/takus69/pokesleep-tool-extension/issues/99)で追跡。ストア公開前にREADMEの公開中版を変更しない。

## 0.3.1公開の記録

2026-10-23、利用者からChrome Web Store・Microsoft Edge Add-onsの両方で0.3.1の提出・公開確認済みとの報告を受領し、[Issue #91](https://github.com/takus69/pokesleep-tool-extension/issues/91)を完了としてクローズしました。この日付は報告受領日であり、実際の公開日は未記録です。個別の起動・更新配信の確認結果も未記録です。

- 収録: 日本語名・初期言語修正 #87、公式上流更新・アイコン自動反映 #89
- 修正PR: #88 / #90、提出準備PR: #92、リリースPR: [#93](https://github.com/takus69/pokesleep-tool-extension/pull/93)（mainマージ済み）
- 固定上流commit: `06569f6aeb1d3b9207208b45b27616e5a1f66d95`
- 注釈付きタグ: `v0.3.1`、リリースcommit: `78e79151c270f40cfc4b21de39c4ceabb0a99919`
- 共通申請ZIP: `pokesleep-tool-extension-v0.3.1.zip`（543526 bytes）
- ZIP SHA-256: `7a5645f5a4fc253981cca46ee292a469e6baedc94c3918c28143955813442133`
- GitHub Release: [v0.3.1](https://github.com/takus69/pokesleep-tool-extension/releases/tag/v0.3.1)
- release:prepare成功（260テスト）、CI成功、タグcommitからnpm ci/build成功。ZIP全10ファイルとアップロード後のハッシュを照合済み。
- 追加権限なし。計算・翻訳JSONと公式アイコンの図形・配色を取得し、取得ファイルを実行しない。
- 自動テストで同梱/ネットワーク/キャッシュ、通常色・色違い、取得後の再描画を確認。利用者による画面確認だけでは評価時の取得元を特定できない点は説明済み。
## 0.3.0公開の記録

2026-10-03、利用者からChrome Web StoreとMicrosoft Edge Add-onsの両方で`0.3.0`が公開されたとの報告を受けました。ストア公開日・版の記録はこの報告に基づきます。ストア版での起動と既存インストールへの自動更新の実機確認は未記録です。

- リリースPR: [#60](https://github.com/takus69/pokesleep-tool-extension/pull/60)、対応Issue: [#54](https://github.com/takus69/pokesleep-tool-extension/issues/54)
- 注釈付きタグ: `v0.3.0`、リリースcommit: `3e4d545765d8b6e69bec2528ee538c256bfe2194`
- 固定上流commit: `0dc4525b09a979582e9c1c5a3e10d4d65d0ad9d4`
- 共通申請ZIP: `pokesleep-tool-extension-v0.3.0.zip`（542137 bytes）
- ZIP SHA-256: `423b77a98859fe1b24fd3843b75b90f0d311c5328ea7cd14146d1a45e7900cf1`
- 受入候補の`release:prepare`成功（213テスト）。タグcommitから`npm ci`・`npm run build`成功。ZIP全10ファイルとアップロード後のハッシュを照合済み。

## 初回β公開の記録

初回β版`0.2.0`は[Chrome Web Store](https://chromewebstore.google.com/detail/mpipkmcenpcfekbpjlhepmflnbjhgpfh)と[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/fajkddnhbedmajmmnljclpjnfjopanhl)で公開済みです。Gitタグは`v0.2.0`です。`v0.1.0`は開発ベースラインのタグであり、再利用しません。β版の運用と`1.0.0`への移行基準は[開発ルール](development.md#バージョン)に従います。

WindowsのChrome・Edgeは利用者による受入確認済みです。macOSは未検証として掲載しています。次回以降は、以下の手順で新しい候補を検証して公開します。

## リリース候補を作る

1. `develop`が最新で、未完了の変更がないことを確認する。
2. リリースする版をSemantic Versioningで決める。
3. 作業ブランチで `package.json`、`public/manifest.json`、CHANGELOGの版と内容を一致させる。
4. 対応する公式元ツールcommit、権限、第三者通知、[ライセンス監査](license-audit.md)の未解決事項、プライバシー方針を確認する。未解決の権利事項があればストア提出を進めない。
5. `npm run release:prepare` を実行する。
6. 生成したunpacked `dist` をChromeとEdgeの最新安定版で受入確認する。
7. `npm run test:store-assets`で画像寸法とmanifestの参照を確認し、`docs/store-listing.md`の実画面スクリーンショット、掲載文、権限説明を受入版と照合する。
8. `develop`へのPRをレビュー・マージする。

## mainへ昇格する

1. 受入済みの `develop` から `main` へのリリースPRを作成する。
2. PR本文に、その版への収録と同時に完了するIssueを`Closes #<番号>`で1行ずつ列挙する。
3. ストア公開などマージ後にも作業が残るIssueは`Refs #<番号>`として分ける。
4. 差分が今回のリリース対象だけであること、列挙したIssueの受入記録、必須CI成功を確認する。
5. PRをマージし、自動クローズ対象のIssueとマージされた `main` のcommitを確認する。ProjectのStatusを`mainマージ済み`にする。
6. 同commitへ注釈付きタグ `vX.Y.Z` を作成する。
7. タグのcommitから依存関係をクリーンインストールし、`npm run build` を実行する。
8. `dist` 内の `LICENSE` と `THIRD_PARTY_NOTICES.md` がルートの原本と一致し、`THIRD_PARTY_PACKAGE_LICENSES.md` に実際のbundle内の依存が列挙されていることを確認してからZIP化し、ハッシュを記録してGitHub Releaseへ添付する。

同じタグcommitから作成した同一成果物をChrome Web StoreとMicrosoft Edge Add-onsへ提出します。

## ストア提出物

- 拡張ZIP
- 名称、短い説明、詳細説明
- アイコン、スクリーンショット、必要に応じた紹介画像
- プライバシー方針の公開URL
- 権限ごとの利用目的
- サポートURL、問題報告先
- 対応ブラウザと既知の制限

掲載文案と素材の対応は [ストア掲載情報](store-listing.md) を使用し、実際の版と画面に合わせて更新します。ストア画面の最新要件と、プライバシー方針・サポートURLを匿名ブラウザから開けることも提出直前に確認します。

## 提出後

1. 両ストアの審査状態と提出した版を記録する。
2. 差し戻し理由がある場合は `fix/` ブランチで修正し、同じ検証・PR手順を繰り返す。
3. 公開後、ストア上の版、対象ページでの起動、更新配信を確認する。
4. リリースノートへ対応上流commit、既知問題、成果物ハッシュを記録する。

## 上流データ同期

`Sync upstream data` workflowは公式元ツールをcheckoutし、非実行JSONの同期、型検査、lint、テスト、ビルドを通過した変更だけを `develop` 向けPRにします。PRではデータmanifestのcommit、除外された未知仕様、ランキング回帰結果を確認します。計算コードの更新とストア公開は自動化せず、通常のレビューと受入確認を行います。

署名鍵、ストア資格情報、公開操作は管理者が扱い、リポジトリへ保存しません。

## 緊急修正

公開版の緊急修正は `main` から `hotfix/` ブランチを作り、`main`向けPRに`Closes #<番号>`を記載して反映します。PATCH版として検証・タグ・提出した後、修正を `develop` へ戻します。

0.3.4のタグ・ZIP・提出・公開結果は [Issue #111](https://github.com/takus69/pokesleep-tool-extension/issues/111) で追跡する。
