# CityPass 店家優先產品規範 — Merchant First 1.0

## 產品依據與目標
依 2027 Next AI service – CityPass 原始企劃及本次店家需求：一人多數位員工、Apple 式簡易引導、店家調性與工作流程 Skills、LINE Human in the Loop、Postiz 多平台發布與分析，後續 POS、商圈服務。正式國華友愛前台屬原有產品，不以 GitHub 展示原型取代。以下為擴充產品設計及驗收目標，不宣稱原企劃已實作。

**你專心開店，行銷我們來。會拍照，就會做行銷。** 不是賣 AI 模型或提示詞，而是交付店家可使用的行銷成果，減少時間、技能與操作門檻。避免對店家使用貶低稱呼；內部的「白癡都會用」轉為無需教學、無需 Prompt 的可測量體驗。

## 先理解店家，再設計功能
每次產品規劃、UI、行銷或技術提案，營運長先回答：
1. 哪類店家、在什麼情境、目前怎麼做？有哪些時間、預算、技能與素材限制？
2. 店家想得到什麼實際結果？為何願意使用與再次使用？
3. 能否只提供一張照片或一句話，少於三個主要操作完成日常貼文草案？
4. 我們是否比他原本的流程省時？成本、生成等待、發布成功率、品質、付費價值如何驗證？
5. 哪些是已訪談證據、已確認事實、推論或待驗證假設？不得虛構使用者訪談或轉換率。

## 店家前台：三個解方
- 幫我做一篇貼文：上傳原始照片 → 依品牌資料準備兩至三種真正有差異的視覺與文案方向（有明確偏好則優先採用）→ 預覽／確認。提供 IG、Threads、FB 差異化內容，平台規格由系統處理。商品、價格、優惠及營業資訊不捏造。沒有社群授權時提供下載與複製；核准草案不等於發布。
- 幫我安排這週行銷：以品牌、經確認的商品、節慶、店家目標與可用素材提出每週計畫，老闆可以調整、確認，再由已授權發布服務排程。沒有排程服務就明示「計畫草案」，不可聲稱已排程。
- 看看我的社群經營得怎麼樣：以已連結平台及實際資料提供白話摘要、最有效內容、下一個行動。無資料直接說未連結，不產生虛假數據、排名或營收歸因。

## 操作設計
首次設定逐步引導，一次一個問題；店名／產業、品牌調性、素材、營運目標、社群連結（可跳過），不要求懂設計或 AI。確認後記住品牌 DNA，只在相同店家授權範圍內沿用。預設一個主要按鈕，次要選項藏於進階；上傳有清楚回饋，提供復原／重試。前台用「做貼文、我的素材、行銷日曆、店家設定」等白話，不以 Agent、Skill、模型、Token、派工為主導；技術工作台仍可保留給管理者。手機優先、鍵盤可操作、點擊範圍至少 44px。店家選定風格後不要求重填資料。

## Agent 責任
AI 營運長理解素材與營運目的，整合結果而非只派工；行銷總監提供目標與活動建議；文案依 IG 視覺導向、Threads 對話導向、FB 店家／在地資訊導向製作不同草案，避免刻板地認定每個帳號受眾一樣；設計總監遵守 Project Visual Studio 原圖保真與品質門檻；影音企劃視需求加入；社群營運管理已授權排程及成效；品質稽核獨立檢查內容、商品、品牌、平台、權限。不要讓老闆自行選擇 Agent 或 Skill。

## 工程分期
P0：品牌設定、簡易照片入口、真實圖文製作、三平台適配、預覽修改、下載／複製、已授權發布與回報。P1：每週行銷日曆、LINE 審核通知、社群成效與下一步；P2：評論與競品、POS、商圈聯合行銷。Postiz 是候選發布服務，確認實際支援、授權、API 審核及費用後串接。LINE 發送及排程要有服務端，不得將憑證放在靜態頁面。租戶隔離、草案版本、同意、可取消排程、重試冪等與錯誤狀態必須設計。重大支出或正式發布需要授權。

## 驗收（目標，不是實測）
訪談至少十位不熟悉 AI 的店家，觀察真實操作：至少八位不用人工教學完成第一篇草案；初次設定五分鐘內（未授權帳號連結可稍後完成）；日常三個主要步驟，無 Prompt、無平台尺寸知識；素材保真、內容事實正確、可修改及下載；發布未授權或失敗有明確狀態；每週活躍、重複使用、完成時間、付費意願用實測驗證。禁止以未執行的 hook、模型、模擬輸出或數據證明驗收通過。

## 展示原型的界線
merchant/index.html 是店家體驗入口。本機以模板產生文案、原圖排版及每週草案，非即時 AI 生圖、真實排程或社群分析。它不修改正式網站或上傳素材；正式服務仍需有授權的 AI 與社群後端。進階 business/ 保留原派工及 Creative Studio。

## Merchant Marketing Workspace 2.0

The merchant demo now links dated weekly topics to the photo-to-post flow, uses the existing Creative Studio direction selection, composes editable title and store name onto source photographs in 1080×1350 or 1080×1080 drafts, prepares separate platform template captions, and provides local draft storage, manual publication tracking, download, clipboard and device sharing where supported. It uses local deterministic functions, not AI inference or live social APIs. Draft metadata and captions remain session-local; exported images are transient until downloaded. Switching store name clears old store materials after confirmation. Weekly planning is a draft, not a scheduled post. The report is local work progress, not social reach or sales. Production requires authenticated store isolation, verified image and text models, social account OAuth, server-side publishing, durable storage and human approval. Test with actual novice merchants before claiming commercial usability. 
