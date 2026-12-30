# jp-rirekisho 接手紀錄

## 施工前查核與適用條件

- **產品分類**：**(A) 類硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`JP`（公開清單 `webApps` 投遞標記 `data-region="JP"`）
- **語系政策（依 `webapp-kit/languages.md` 豁免條款）**：產品內文 UI 僅實作 `ja`（日本語）＋ `en`（English）；其餘語言或無效 `?lang=` 一律安全回退至 `en`。`tools/directory-names.json` 仍完整填入 18 語系簡短名稱並標示日本地區。
- **版本狀態**：`v001 · Beta`（頁首顯示 `v001 · Beta` ＋不可點擊純文字 `by TaiOne`）。
- **裝置與操作定位**：桌機與手機兼顧（桌機左右雙欄即時對照、手機單手分頁切換「入力・和暦計算」／「プレビュー」）；所有輸入欄與按鈕 ≥ 44px 觸控高度；核心操作不開「？」即可完成。
- **分享歸類（R053）**：純個人零上傳履歷工具，分享按鈕置於「？」說明頁頂端，僅分享乾淨工具連結（`?lang=...`），不含任何履歷個資。
- **捷徑／Siri／多份安裝評估**：不適用 Siri 捷徑；履歷內容依賴本機較大表單與照片 Data URL，一般從瀏覽器或單一主畫面圖示使用即可，無多份計數需求。

## 預覽編號

- 2026-12-25：初次建置 `v001 · Beta`，已以 `node tools/prepare-preview.mjs` 準備 `v001` 與 `offline.html`。

## 歷史版本

- 「？」→「歷史版本」按需讀取 `history/index.json`。首發 `v001` 索引為空陣列 `[]`。

## 正式站瀏覽統計

- 使用 `taione` 的 GoatCounter，限定正式站 `https://peterkuo.github.io/jp-rirekisho/` 及其 `index.html`。不傳送任何網址參數或履歷輸入內容。

## 共用測試清單

- 依 `webapp-kit/publishing.md` 登記本機測試清單（`catalog.mjs --add jp-rirekisho` 與 `--refresh`）。

## GitHub 公開目錄與頂端驗收

- `tools/directory-names.json` 已填妥 18 語系名稱（附日本地區標示）。
- 透過 `node ../webapp-kit/tools/publish-app.mjs jp-rirekisho --publish --queue` 投遞 `webApps` 佇列（註記為 `(A)` 類 `data-region="JP"`、`Beta`）。
- 頂部安全留白沿用 `--top-gap: clamp(40px, 5svh, 64px)` 與 `env(safe-area-inset-top)`。

## 本機預覽、測試、建置及發布指令

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs jp-rirekisho
node ../webapp-kit/tools/stability-smoke.mjs jp-rirekisho
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- **儲存庫**：`peterkuo/jp-rirekisho`（Public）
- **分支 / Pages 來源**：`main` / root (`/`)
- **正式網址**：<https://peterkuo.github.io/jp-rirekisho/>

## 已測項目與結果、實機待測項目

- `node tools/prepare-preview.mjs`：已建立 `v001` 與 `offline.html`。
- `node --test tools/verify.mjs`：19/19 PASS（含 (A) 類語系回退、和暦/早生まれ學年計算、單檔離線安全、SW 快取隔離、GoatCounter 隱私隔離、無孤兒控件）。
- `node ../webapp-kit/tools/stability-lint.mjs jp-rirekisho --strict`：0 error(s), 0 warn(s) PASS。
- `node ../webapp-kit/tools/stability-smoke.mjs jp-rirekisho`：5/5 gates PASS（clean-load, corrupt-storage, 3 viewports overflow, offline-mode, rapid-clicks）。
- 無頭瀏覽器 E2E + `file://` 離線實測：驗證 `?lang=ja`、`?lang=zh-TW` 安全回退 `en`、範例載入、和暦⇄西暦切換、A4⇄B5 切換、4/1 早生まれ判定、清除與 Undo 復原、問號說明開關、`file://` 手機 `390×844` 預覽零水平溢位、0 `console.error`/`pageerror`。
- **實機待測項目**：iPhone/iPad Safari 與 Android Chrome 實機列印 PDF（Save as PDF / AirPrint）與「加入主畫面」圖示啟動。

## 已知限制與下一步

- **建倉節流冷卻中（2026-12-25T13:44Z）**：共用庫 `gh-throttle.mjs` 記錄到 `secondary rate limit on iching-coins`，全域建倉冷卻至 `2026-12-25T14:09:07.732Z`（台灣時間約 22:09）。依規則保留乾淨本機 `main` 提交，不無限重試。
- **冷卻結束後一鍵補推與投遞 `webApps` 佇列指令**：
  ```powershell
  Set-Location C:\projects\webApp\jp-rirekisho
  node ..\webapp-kit\tools\gh-throttle.mjs acquire --wait 90 --owner jp-rirekisho-pub
  gh repo create peterkuo/jp-rirekisho --public --source . --remote origin --description "Offline zero-upload Japanese JIS A4/B5 resume builder with auto Wareki education timeline calculator and clean PDF print." --homepage "https://peterkuo.github.io/jp-rirekisho/"
  git push -u origin main
  gh api -X POST repos/peterkuo/jp-rirekisho/pages -f "source[branch]=main" -f "source[path]=/"
  Set-Location C:\projects\webApp\webapp-kit
  node tools/publish-app.mjs jp-rirekisho --publish --queue
  ```
- **公開清單投遞備註**：請 `webApps` 公關窗口將本筆收錄標記為 `(A)` 類硬地區限定 `data-region="JP"` 與 `data-beta`。
- **實機待測**：iOS Safari / Android Chrome 實機列印 PDF（AirPrint / Save as PDF）與「加入主畫面」圖示名稱待實機確認；通過 5 角色黑盒假人驗貨（Persona QA）並經使用者拍板後再移除 `Beta` 標記。

## 補推與公開上架紀錄（2026-12-26）
- **GitHub 儲存庫**：[peterkuo/jp-rirekisho](https://github.com/peterkuo/jp-rirekisho)（public，`main`）
- **正式網址 / Pages**：[https://peterkuo.github.io/jp-rirekisho/](https://peterkuo.github.io/jp-rirekisho/)（`main` / `/` 已啟用）
- **交付版本**：`v001`（程式提交 `6583ec143634b99132c21c26e663dc8d75892bd0`，純交接紀錄不升版）
- **公開目錄佇列**：已投遞進 `webapp-kit` `directory-queue`，待全批補推完成後合批同步至 `webApps`。

## v002 修繕紀錄（2026-12-26 · 依 `docs/REVIEW.md`）
- **新版號**：`v002`（已以 `node tools/prepare-preview.mjs` 升版並重建單檔 `offline.html`）。
- **核心修繕項目**：
  1. **證件照重裁修復**：於記憶體暫存上傳原圖 `rawPhotoImage`（不寫入 `localStorage`），切換 `#photoCrop`（`center` / `top`）時即時透過 `<canvas>` 重裁 `state.photoData` 並更新預覽；若重載頁面後無記憶體原圖則提供重選提示。
  2. **列印裁切修復與溢位警示**：`@media print` 明確解除 `.jis-sheet`（含 B5）的 `aspect-ratio: auto !important` 與 `overflow: visible !important` 避免長內容靜默截斷；於預覽區上方新增 `#overflowAlert`，偵測到 Sheet 1/2 超出單頁框時主動提示。
  3. **JIS 紙面鎖定純正日文輸出**：無論 UI 選擇 `en` 或 `ja`，右／預覽欄與列印紙面一律輸出純正日文 JIS 格式（日期、生年月日、表頭與標籤皆採日文標準），避免日英混血履歷；同步清除 `wareki.js` 未使用的 `textEn` 死碼。
  4. **防誤觸與手機操作減負**：移除冗餘 `.region-pill`；將 `#loadSample` 與 `#clearAll` 移出頂部工具列至編輯器底部「資料管理」區，遠離 `#printResume`，並為 `#clearAll` 加上兩段式確認＋Undo（R099）；`#toast` 改為 `popover="manual"` Top Layer（R098）；於 `<960px` 新增固定底部拇指列（編輯⇄預覽＋列印／存 PDF，R100）。
  5. **表單貼心細節**：對含 `〇〇` 佔位符的學經歷／資格列加上醒目邊框與替換提示；`#eduLevel === 'highschool'` 時自動停用 `#roninYears`；`#btnCalcEdu` 覆蓋既有學歷時保留 Undo；郵遞區號輸入 7 碼失焦自動補 `-`。
- **測試驗證**：
  - `node --test tools/verify.mjs`：20/20 PASS
  - `node ../webapp-kit/tools/stability-lint.mjs jp-rirekisho`：0 error(s), 0 warn(s) PASS
  - `node ../webapp-kit/tools/stability-smoke.mjs jp-rirekisho`：5/5 gates PASS

- 2026-12-27 (v003): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v004 · 日英搜尋入口

英文首頁與日文 ja.html 共用編輯器。維護時執行 node tools/japanese.mjs、node tools/offline.mjs 和 node --test tools/verify.mjs。切換語言保留輸入，分享只帶乾淨語言入口。A4、B5 由瀏覽器列印或另存 PDF，提交時優先依雇主指定格式。
參考厚生勞動省履歷表範例 https://jsite.mhlw.go.jp/tottori-hellowork/content/contents/002345509.pdf 。此為獨立版面，無官方認證宣稱。
本機 Chrome 模擬手機及桌機，未驗實機或實體列印。三個 about 連結分屬產品介紹，首頁另有唯一 moreApps。既有版面、剪貼簿、法規中繼資訊警告留待另案。
