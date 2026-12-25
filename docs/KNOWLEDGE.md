# jp-rirekisho 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `jp-rirekisho` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 提供日本求職者與赴日工作者一個「**完全零上傳、免註冊、離線可用、和暦學年自動換算**」的純靜態 JIS A4/B5 履歴書製作與列印 PDF 工具，徹底避開求職網站帳號綁定與個資收割。

### 🏛️ 不可動憲法原則
- **Class (A) 硬地區限定 (`JP`)**：僅提供 `ja`＋`en` 介面，其餘語系回退至 `en`；`tools/directory-names.json` 保留完整 18 語系名稱並註明日本地區。
- **100% 零上傳隱私底線**：履歷表單、學經歷與 30×40mm 證件照一律在瀏覽器端透過 `<canvas>` 裁切與 `localStorage` 儲存，絕不上傳、絕不把履歷資料塞進分享連結或統計參數。
- **法規／規格免責**：依據厚生労働省 2021 年推薦樣式、学校教育法（4月2日〜4月1日）與元号政令試算，必須在結果區與「？」說明頁標示非正式法律意見免責聲明。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-25`：「Offline JIS A4/B5 Japanese resume builder with auto Western-to-Wareki (令和/平成/昭和) education timeline calculator, photo frame, and clean print/PDF export. Zero signup, zero recruiter data harvesting.」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **2026-12-25｜圖片與離線歸檔相容**｜為符合 `history.mjs` 舊版歸檔隔離規範，`app.js` 僅使用 `localStorage.getItem/setItem/removeItem` 且在 `index.html` 中不預留空 `src` 屬性；上傳之證件照於瀏覽器 `<canvas>` 縮放裁切為 `360×480` JPEG Data URL（約 20–35KB），兼顧 `localStorage` 容量上限與單檔離線 `Content-Security-Policy`（`img-src data: blob:`）。
- **2026-12-25｜早生まれ與元号邊界**｜日本学校教育法以 4 月 2 日至翌年 4 月 1 日為同學年（4 月 1 日出生仍屬前一學年早生まれ）；2019 年 4 月為平成 31 年、5 月起為令和元年；1989 年 1 月 7 日前為昭和 64 年、1 月 8 日起為平成元年。表單內部儲存西元年份與月份，讓預覽區可即時切換「和暦／西暦」。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-25`｜R053 分享按鈕位置｜放於「？」說明頁頂端且僅分享乾淨工具 URL（`?lang=...`）｜避免誤觸或誤導使用者把個人履歷送出。
- `2026-12-25`｜JIS 紙張預覽縮放｜採用 CSS `container-type: inline-size` 搭配 `cqi` 與 `@page` 動態切換 A4/B5｜確保桌機與手機皆零水平溢位，列印時輸出原生向量框線。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
