# jp-rirekisho 專案規則

此為獨立的 GitHub Pages Web App，與 `webapp-kit` 及 `webApps` 同層。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有規格與豁免

- **產品分類**：**(A) 類硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`JP`（公開清單 `webApps` 投遞資訊標記 `data-region="JP"`）
- **介面語系豁免（依 `../webapp-kit/languages.md`）**：產品內文 UI 僅提供日本母語（`ja`）與英文（`en`）；其餘瀏覽器語系或 `?lang=` 非 `ja`/`en` 者一律安全回退至 `en`，避免生硬機翻日本履歴書制度術語。
- **公開清單名稱**：`tools/directory-names.json` 仍完整提供 18 語系簡短名稱並附日本地區標示，供 `webApps` 公開目錄收錄與搜尋。
- **目前階段**：`v001 · Beta`（頁首顯示低調 `v001 · Beta`＋不可點擊之純文字 `by TaiOne`）。
- **核心標準與免責**：依厚生労働省「新たな履歴書様式例」(2021年4月)、学校教育法（4月2日〜4月1日学年区切り）及元号を改める政令（昭和・平成・令和）建置；於結果區與「？」說明頁標示「僅供本機試算參考，非正式法律／稅務意見」及依據法規。
- **隱私與分享二分（R053）**：本工具處理個人履歷與證件照，為純本機零上傳個人隱私工具；分享按鈕收進「？」說明頁頂端，僅分享乾淨工具網址（`?lang=...`），嚴禁將履歷個資或照片放入網址或統計。

## 開發與發布流程

- 預覽與編版：`node tools/prepare-preview.mjs` → `node --test tools/verify.mjs` → `node tools/preview.mjs`
- 共用庫驗證：`node ../webapp-kit/tools/stability-lint.mjs jp-rirekisho` 與 `node ../webapp-kit/tools/stability-smoke.mjs jp-rirekisho`
- 發布與公開清單佇列：取得使用者／授權後，依 `../webapp-kit/tools/gh-throttle.mjs` 冷卻節流建倉推送，再執行 `node ../webapp-kit/tools/publish-app.mjs jp-rirekisho --publish --queue`。
