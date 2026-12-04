# AI個人財務規劃助理

AI個人財務規劃助理前端原型，使用原生 HTML、CSS、JavaScript ES Modules。資料與分類／分析服務皆為本機模擬；目前不會連接 Firebase、Google Authentication 或外部 AI API。

## 啟動

以支援 ES Modules 的本機靜態伺服器提供專案根目錄，例如：

```powershell
py -m http.server 8000
```

接著開啟 `http://localhost:8000`。若直接用 `file://` 開啟，部分瀏覽器會封鎖 JavaScript Modules。

## 專案結構

- `index.html`：應用程式入口
- `src/app.js`：導覽、頁面、表單和互動流程
- `src/services/financeService.js`：本機模擬資料存取服務
- `src/data/demoData.js`：初始展示資料
- `src/styles.css`：響應式版面與元件樣式
- `docs/最終系統規格書.md`：本前端原型的最終系統規格

## 部署到 GitHub Pages

將本資料夾推送到 GitHub 儲存庫，於 Repository Settings → Pages 選擇部署分支與根目錄。HTML、CSS、JS 均使用相對路徑，支援專案型 Pages 網址。正式串接前須另行設定 Firebase Google 登入、Firestore 安全規則，以及受保護的 AI 服務端點。
