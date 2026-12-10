# CityPass 14.1 AI 私人試跑

GitHub Pages 為靜態前台，只展示操作介面與原圖排版。真實生圖、文案必須由伺服器安全呼叫 API。本機 Node.js 測試服務僅綁定 127.0.0.1:8787、不提供跨域存取，不適用正式公開部署。不要將服務對外開放或將 API Key 放進 HTML、GitHub、截圖、聊天訊息或 URL。沒有金鑰時仍可使用原本試用流程。

## 啟動（Mac／Windows，Node.js 22+）

1. 下載本資料夾的 index.html 和 ai-server.mjs，放在同一資料夾；也可從 GitHub clone 專案後進入 citypass/merchant。
2. 到 https://platform.openai.com/api-keys 建立一把專供測試的 API 金鑰。另確認 API 帳戶已設定付款與專案用量預算，ChatGPT 訂閱與 API 分開計費。
3. 在電腦使用純文字編輯器，在**專案外**建立自己的私人環境檔案，例如 Mac 的 ~/.citypass-ai.env（權限 chmod 600）。檔案僅寫入 OPENAI_API_KEY=你的金鑰，可另外設定 CITYPASS_TEXT_MODEL 與 CITYPASS_IMAGE_MODEL。不要上傳該檔。
4. 在終端切到 merchant 資料夾，執行：node --env-file="$HOME/.citypass-ai.env" ai-server.mjs
5. 開啟 http://127.0.0.1:8787/citypass/merchant/ 。看到「本機 AI 已設定」才可按 AI 生成。
6. 先做貼文、填商品名、選風格、確認，進入結果頁分別按「AI 重新寫文案」或「AI 生圖」。每次需確認費用，參考圖將縮小轉 JPEG 後傳給 API；無圖時必須明確同意概念圖。預設一張中品質圖片；不自動重試。每次啟動最多 12 次文案、4 次圖片嘗試，非金額硬上限。完成後按 Ctrl+C 停止。
7. 生成影像必須比對原始商品，並由店家確認品牌資訊、價格、優惠、素材權利。此服務不發布社群。

預設文案 gpt-5-mini、圖片 gpt-image-2.6-flare，依帳戶的模型存取權限可調整。模型產出的影像可能不保真；不要直接當成實拍。實際 API 付費呼叫尚未驗證（缺少金鑰）。正式多店家部署須另有專屬後端、登入授權、租戶隔離、伺服器限額、秘密管理、審計及發文核准機制。不可把本機服務當成公開 SaaS 後端。
