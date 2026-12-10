# CityPass 14.1｜私人真實 AI 試跑

保留 Creative Agency 14.0 的店家入口、色彩、作品展示及三步驟流程。GitHub Pages 只提供靜態介面；真實生成只在下列私人 Node.js 服務執行。這不是多店家的正式雲端服務，也不修改正式 CityPass 網站。

## 最簡單的私人設定

先啟動 `node citypass/merchant/ai-server.mjs`，再開啟 **http://127.0.0.1:8787/private/setup**。此設定頁只由 loopback 私人 Node 服務提供，不存在於公開 GitHub Pages。使用者自行在隱藏欄位輸入專用 API Key，確認後只傳到同源私人服務，立即清空欄位。後端將金鑰放入 `process.env.OPENAI_API_KEY`，不返回前端、不寫入檔案／瀏覽器儲存／日誌。停止服務即清除；已有金鑰時拒絕覆寫。仍須同源會話、CSRF、Host／Origin 檢查。設定連線不生成付費圖文。

## 終端啟動（Node.js 22+）

從專案根目錄執行 `zsh citypass/merchant/start-private.command`，依終端提示**隱藏輸入 CityPass 專用 OpenAI API Key**。金鑰只進入伺服器程序環境，不寫入程式、前端、Git、URL 或聊天。若已有 `OPENAI_API_KEY` 環境變數則直接沿用。啟動程式會優先找已安裝的 Node，Mac 上可退回使用 ChatGPT 桌面版隨附的 Node。

也可自行在專案外建立權限 600 的私人環境檔，使用 `node --env-file=/absolute/private/path/openai.env citypass/merchant/ai-server.mjs`。不要使用其他專案的憑證，不要把私人環境檔放在 outputs 或 Git 中。

開啟 **http://127.0.0.1:8787/citypass/merchant/**。使用同一台電腦；不要對外轉發、綁定 0.0.0.0 或開啟公開隧道。手機只能在公開靜態介面操作與測試版面；手機的 127.0.0.1 不是電腦服務。

## 第一次驗證

1. 填寫店名、產業、品牌調性、目標、主打商品及已確認資訊；價格可留空。
2. 上傳原照，選擇三個不同方向之一，進入結果頁。此時看到的是**原圖排版／規則文字**，不是 AI 生成。
3. 「檢查連線」實際呼叫 OpenAI `GET /v1/models/{id}` 驗證目前專案模型權限；這一步不生成內容。
4. 分別按「AI 生圖」與「AI 重新寫文案」，確認本次資料傳送與 API 費用。每次點擊只有一個 provider POST，不自動重試，不自動切換模型。
5. 用「預覽與原圖比對」檢查商品、份量、容器、標記、中文字；不保真就不通過。沒有照片時須額外同意，畫面與 PNG 標示「AI 概念圖｜非實拍」。AI 改製也有標示，不能當成實拍。
6. 標題、店名與已確認價格使用 canvas 獨立排版，可直接編輯，不需重新付費生圖。支援 1080×1350、1080×1080、1080×1920 PNG。完整容納照片，不為強制比例裁切商品；因此可能保留空間。
7. 文案可直接修改、複製、儲存。重新生成、AI 縮短、AI 語氣修改均消耗文案額度；可免費復原上次 AI 文案。恢復原圖排版不呼叫 API。原圖保留於目前編輯器，不覆寫上傳檔案。
8. 草案文字存於 origin 專屬 localStorage，圖片存 IndexedDB，重新整理／重新開啟同一瀏覽器可恢復。會移轉既有 v3 分頁草案。更換店名需確認清除舊資料，避免混用；本機儲存不是正式租戶授權。請另外下載備份，清除瀏覽器資料會移除草案。
9. 正式發文前須店家核對。沒有社群 OAuth、排程或發文服務，分享不代表已發布。

## 模型與 API 格式（官方文件核對：2026-12-10）

- 圖片：預設 `gpt-image-2.6-flare`，medium quality、`n=1`、PNG。官方模型目錄與 Image Edit API 列有此模型。帳戶存取仍須實際驗證。
- 有原圖：`POST /v1/images/edits`，使用 Node 內建 FormData，`image[]` 放 JPEG Blob，**不手動設定 Content-Type boundary**。原照在前端縮小至最長邊 1536，保留完整畫面後轉 JPEG。官方也支援 JSON `images:[{image_url: dataURL}]`；不將兩種格式混用。
- 無原圖：`POST /v1/images/generations`，JSON 概念生圖，須明確同意。
- 文案及計畫：`POST /v1/responses`，`store:false`、嚴格 JSON Schema、預設 `gpt-5-mini`。官方文件已標示 GPT-5 mini deprecated；依使用者優先指定保留，若實際專案拒絕則停下回報。透過伺服器環境變數 `CITYPASS_TEXT_MODEL`／`CITYPASS_IMAGE_MODEL` 明確調整，不自行試用另一個付費模型。
- IG、Threads、FB 各自不同；Threads 上限 500 字，其餘上限 2200 字。價格／折扣有額外字串檢查；不代表所有商品宣稱已自動查證，仍須店家審核。
- AI Business Think Tank 4.0 使用**單一模型的多職能提示與規則品質檢查**，沒有宣稱獨立 Agent 或獨立審查員已執行。

官方來源：[圖片編輯 API](https://developers.openai.com/api/reference/resources/images/methods/edit)、[圖片生成指南](https://developers.openai.com/api/docs/guides/image-generation)、[Flare 模型](https://developers.openai.com/api/docs/models/gpt-image-2.6-flare)、[GPT-5 mini](https://developers.openai.com/api/docs/models/gpt-5-mini)。

## 用量與費用防護

預設 lifetime 試跑上限：**圖片 1 次、三平台文案 1 次、AI 計畫 0 次**。`.citypass-private/usage.json` 在送往 OpenAI **之前**保留請求，失敗／逾時也計次；重啟不會歸零。用量檔損壞會拒絕啟動，不靜默重置。獨占鎖防止多程序共用額度，請先停止舊服務；若異常斷電留下 `server.lock`，先確認舊程序不存在再由操作人員移除鎖檔。不要刪除 usage.json 來繞過額度。

每次記錄類型、模型、端點、OpenAI request ID／response ID、HTTP 狀態、API 回傳 usage、完成或失敗狀態；**不記錄照片、文案、商家資料或金鑰**。`/api/health` 僅供已開啟同源頁面的私人會話讀取。實際價格以專案帳務為準；回傳 token 數不等於帳單，未回傳費用時不宣稱精確金額。

首次圖文品質與費用由操作人員確認後，才可明確設定 `CITYPASS_COPY_CAP`、`CITYPASS_IMAGE_CAP`、`CITYPASS_PLAN_CAP`（0–20）提高**累積**上限。不是自動免費重試或金額硬上限。

7／14 天 AI 計畫程式包含每日主題、平台、廣告方向、三平台文字、短影音腳本、拍攝清單、目的與 CTA，先預覽再儲存至原有週曆。預設停用額度，第一次圖文未通過前不增加付費呼叫。LINE 保留為三平台驗收後的擴充項，尚未實作。

## 已執行驗證與尚待驗收

執行 `node --test citypass/merchant/tests/ai-server.test.mjs`：驗證實際本機 HTTP 拒絕未授權／跨來源／缺少 CSRF、缺金鑰、輸入上限、額度持久化、重複請求、鎖檔、格式與未確認優惠檢查。這些是安全／契約測試，**不能取代付費真實生成測試**。不會以模擬 API 圖片或模板通過真實生圖驗收。

本次瀏覽器測試已用使用者實際提供的原照驗證設定、上傳、方向選擇、PNG、編輯複製、草案重載、1440px 桌面、375px 手機及橫向版面。2026-12-10 已使用專用帳戶驗證兩個指定模型 GET /models 均 HTTP 200，並實際執行一次 gpt-5-mini Responses 文案與一次 gpt-image-2.6-flare multipart 圖片編輯，均 HTTP 200。實際 API 及 PNG 已顯示、下載、儲存並重載；免費恢復原照也已操作。沒有追加第二次生成。

本輪文案混入內部配色與審核說明，商用文案品質未通過；已保存原始輸出，另以人工編修移除內部資訊。程式已將藝術方向從文案輸入拆出、明確要求消費者貼文，並加入內部說明攔截。修正有回歸測試，但未以第二次付費生成宣稱驗證。圖像主商品目視大致一致，背景新增道具；容器花紋／既有標記的精確保真仍需店家確認，未宣稱全面商用驗收通過。以本次交付驗收報告的細項結果為準。手機為瀏覽器裝置模擬，沒有宣稱實機 Safari 驗收。

正式雲端後端須待私人圖文生成與商用品質驗收成功後才進入規劃。正式部署仍須登入授權、店家隔離、伺服器用量限制、秘密管理、持久草案與發布核准；本服務沒有開放公開 AI API。
