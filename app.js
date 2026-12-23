/* ==========================================================================
   app.js — 重慶國中「閱報新視界 × 讀報觀點大不同」
   結構說明：
     第一部分：COURSE_DATA（所有教學資料、小抄、範本、題庫集中在此，方便直接編輯）
     第二部分：URL 模式分流（簡報主模式 / ?mode=detective / ?mode=clinic）
     第三部分：教室大屏簡報互動邏輯
     第四部分：學生端《版面偵探》6 關闖關
     第五部分：學生端《摘要與觀點急診室》6 關闖關
   ========================================================================== */

const COURSE_DATA = {
  // ---------- 每頁老師小抄（索引 0 = Slide 01）----------
  teacherNotes: [
    '【封面｜2 分鐘】歡迎進入三節課讀報課程。可直接點擊下方三張節次卡片跳轉到第 1、2、3 節。建議按下 F 鍵切換全螢幕投影。',
    '【學習地圖｜1 分鐘】說明三節課脈絡：節 1 看懂報紙與版面 → 節 2 學會摘要與四層觀點 → 節 3 實體報紙動筆寫作與發表。',
    '【節 1 · 暖身｜4 分鐘】先讓學生口頭回答「讀報的好處」，老師可直接在上方輸入框把學生金句貼上便利貼牆，開啟討論氣氛。',
    '【節 1 · 十大好處｜3 分鐘】先請同學猜猜教授列了哪些好處，再逐張點擊翻開（或按「全部翻開」）。對應學習單最上方「用一句話說明讀報的好處」。',
    '【節 1 · 報紙小常識｜3 分鐘】本頁已精簡源流與流程。重點強調「報社編輯」決定新聞位置與頭條，為稍後「頭條大搜查」鋪梗。',
    '【節 1 · 三報比一比｜3 分鐘】點擊任一報紙可放大。引導學生發現：不同報紙的報頭、報眉位置不同，但功能完全一樣。',
    '【節 1 · 國語日報拆解｜7 分鐘】逐一點選要素並帶入原簡報五大比喻：報頭＝臉、報眉＝手錶與門牌、頭條＝當天最重要、圖說＝閱讀的陷阱、欄＝不迷路的直線。',
    '【節 1 · 舉一反三｜4 分鐘】切換《中學生報》與《好讀》，先讓學生舉手指出報眉與圖說，再按對應按鈕核對。',
    '【節 1 · 版面對對碰＋QR 闖關｜11 分鐘】前 3 分鐘用大屏做配對暖身，接著切換「學生掃 QR」分頁讓學生平板挑戰《版面偵探》（約 8 分鐘，留意「導言」伏筆）。',
    '【節 1 · 實體報紙任務｜10 分鐘】發下實體報紙與學習單，開啟 10 分鐘倒數。提醒任務一要看「報眉」找日期、版次與版名。',
    '【節 2 · 扉頁｜2 分鐘】串接節 1《版面偵探》學過的「導言（倒金字塔）」，帶出今日核心公式：新聞摘要＋觀點看法。',
    '【節 2 · 挑文訣竅｜4 分鐘】三篇都是原簡報經典新聞。引導學生分辨：爭議議題最適合寫觀點，科技發明適合寫預測推論，長篇專題可抓小標切入。',
    '【節 2 · 摘要三大心法｜6 分鐘】依序按下「亮出 5W1H」和「亮出頭尾重點」。強調摘要不是照抄整段，第一點寫 5W1H、最後一點寫影響結果。',
    '【節 2 · 摘要必有主詞｜5 分鐘】這是學生最常扣分的地方！按「亮出主詞」讓大家一眼看出每句開頭都有主詞，再用下方 NG/OK 卡片對照。',
    '【節 2 · 觀點四層鷹架｜6 分鐘】右上可切換「60 字 / 80 字」門檻（原簡報寫 60 字、實驗班記錄單寫 80 字，老師可視班級程度決定）。強調灰底「因為／所以」必填。',
    '【節 2 · 範本賞析｜8 分鐘】切換三篇去識別化範本，先開「立場開頭詞」、再開「因為／所以」。特別提醒：批判思考不是罵人，而是提出疑問或替代方法。',
    '【節 2 · QR 急診室｜10 分鐘】學生掃碼挑戰 6 道診斷題（抓主詞、判 5W1H、頭尾段、補邏輯、辨批判、分層次），排雷完再進第 3 節動筆最順！',
    '【節 3 · 寫作工坊看板｜25 分鐘】本頁專供動筆期間常駐投影，按下「寫作 20 分鐘」計時。左下開老師小抄可邊巡堂邊提醒個別學生補主詞與因果詞。',
    '【節 3 · 總編自檢清單｜5 分鐘】收卷前帶全班逐條檢查並打勾。第 3 條（主詞）和第 4 條（因為／所以）是評分關鍵！',
    '【節 3 · 發表擂台｜15 分鐘】設定班級座號上限後抽籤，邀請 3～5 位同學用右側 30 秒鷹架口頭分享，讓大家看見同一則新聞可以有多種觀點！'
  ],

  // ---------- 實拍報紙互動框座標 (%) ----------
  mdnElements: [
    { id: 'masthead', label: '報頭', color: '#15803d', top: 0.4, left: 0.4, width: 45.8, height: 11.2, desc: '報紙的<strong>「臉」</strong>，通常有固定的標準字與顏色（如國語日報的紅色），代表媒體品牌與公信力。' },
    { id: 'folio', label: '報眉', color: '#1d4ed8', top: 0.4, left: 46.4, width: 24.0, height: 3.8, tagPos: 'right', desc: '報紙的<strong>「手錶與門牌」</strong>。告訴你出版日期、版次（第幾版）和版名（如：生活版、國際版）。' },
    { id: 'picks', label: '每日精選', color: '#c2410c', top: 4.3, left: 46.4, width: 24.0, height: 10.9, desc: '就像報紙的<strong>節目預告／導覽</strong>，幫你快速看到今天其他版面有哪些精彩內容值得翻閱。' },
    { id: 'headline', label: '新聞標題', color: '#db2777', top: 15.6, left: 0.8, width: 98.4, height: 8.8, desc: '一則新聞的<strong>門面與重點濃縮</strong>。字體越大通常代表這則新聞越重要。' },
    { id: 'lead', label: '頭條新聞', color: '#7e22ce', top: 24.8, left: 45.8, width: 53.6, height: 49.0, desc: '版面上<strong>「字體最大、位置最顯眼」</strong>的新聞，代表當天編輯認為對大眾最重要的事！' },
    { id: 'column', label: '欄', color: '#374151', top: 40.0, left: 46.2, width: 53.0, height: 16.2, tagPos: 'right', desc: '<strong>區隔文章的欄位線條</strong>（上、中、下分欄），讓直排閱讀分層清楚不會迷路！' },
    { id: 'caption', label: '圖說', color: '#2563eb', top: 50.5, left: 0.8, width: 43.8, height: 22.8, desc: '<strong>這是閱讀的陷阱！</strong>很多學生只看圖不看字，要強調圖說才能解釋照片背後的故事與脈絡。' },
    { id: 'ad', label: '廣告', color: '#0284c7', top: 74.8, left: 0.6, width: 98.8, height: 22.5, desc: '<strong>付費刊登的商業或活動宣傳</strong>。閱讀時記得區分「新聞資訊」和「廣告內容」。' }
  ],

  otherPapers: {
    youth: {
      img: 'assets/youth-full.jpg',
      alt: '中學生報頭版',
      ratio: 0.80057,
      items: [
        { id: 'folio', label: '報眉', color: '#78350f', top: 1.8, left: 0.6, width: 9.8, height: 7.4, desc: '《中學生報》的報眉在<strong>最左上角</strong>，寫著日期「108 年 10 月 31 日」與期數「No.360」。' },
        { id: 'masthead', label: '報頭', color: '#15803d', top: 1.8, left: 10.8, width: 74.0, height: 7.4, desc: '紅色大字「中學生報」與刊頭資訊就是這份報紙的報頭！' },
        { id: 'headline', label: '新聞標題', color: '#db2777', top: 42.8, left: 9.0, width: 81.2, height: 6.0, desc: '這期的最大標題：「日皇德仁即位 恩赦 55 萬人」。' },
        { id: 'lead', label: '頭條新聞', color: '#7e22ce', top: 51.4, left: 25.6, width: 73.4, height: 28.2, desc: '結合英文與中文的雙語報導，方便中學生同時閱讀。' },
        { id: 'caption', label: '圖說', color: '#2563eb', top: 74.6, left: 0.6, width: 24.0, height: 5.2, tagPos: 'above', desc: '照片下方的小字說明皇后雅子的傳統服飾「十二單」，少了圖說就不知道細節！' }
      ]
    },
    haodu: {
      img: 'assets/haodu-full.jpg',
      alt: '好讀週報頭版',
      ratio: 1.190713,
      items: [
        { id: 'masthead', label: '報頭', color: '#b42318', top: 1.5, left: 1.4, width: 25.0, height: 17.5, desc: '《好讀》的報頭很有設計感，字體與顏色一眼就能認出。' },
        { id: 'folio', label: '報眉', color: '#4d7c0f', top: 2.0, left: 26.8, width: 13.4, height: 15.5, desc: '標示出刊日、期數 No.542、每週一出刊與定價資訊。' },
        { id: 'picks', label: '每周精選', color: '#b45309', top: 1.8, left: 41.2, width: 56.8, height: 15.8, desc: '預告本週其他頁碼的精彩專題（P03、P07、P08、P09），方便快速翻找。' },
        { id: 'caption', label: '圖說', color: '#db2777', top: 96.0, left: 20.5, width: 77.5, height: 3.6, tagPos: 'above', desc: '別只看威尼斯大教堂的壯觀淹水照！最底下那行圖說告訴你：積水高達 187 公分、詳見 P10。' }
      ]
    }
  },

  // Slide 9 大屏版面對對碰（7 個配對區，不含「欄」以免過細重疊）
  quizTargets: ['masthead', 'folio', 'picks', 'headline', 'lead', 'caption', 'ad'],

  // ---------- 學長姐去識別化數位範本（Slide 16）----------
  samples: {
    tobacco: {
      title: '《好讀》週報〈打造零菸世代〉（整理自原簡報 P9 匿名範本）',
      rows: [
        { stage: '內容理解', cls: 's1', html: '<span class="text-mark mk-stance">我相信</span>抽菸真的會對人類的器官造成危害，<span class="text-mark mk-logic">因為</span>菸中含有尼古丁、焦油等致癌物，菸在燃燒的時候也會產生 7000 多種化合物，真的會對人體有不可逆的傷害。' },
        { stage: '批判思考', cls: 's2', html: '<span class="text-mark mk-stance">我不同意</span>紐西蘭政府提出這項法案，打造無菸世代不是強迫國民不能買菸品，<span class="text-mark mk-logic">應該</span>是要實施政策來讓國民不抽菸，像是教育宣導、提高可買菸品的年齡、製作廣告等。' },
        { stage: '預測推論', cls: 's3', html: '<span class="text-mark mk-stance">我預測</span>紐西蘭的人民遲早會反抗，<span class="text-mark mk-logic">因為</span>他們的父母應該也很多都在抽菸，突然跟他們說小孩不能抽菸，大家多少都會不開心，而且小孩看到父母抽菸，自己一定也會想抽。' },
        { stage: '結論', cls: 's4', html: '<span class="text-mark mk-stance">我的結論是</span>紐西蘭政府不應該把這件事管得那麼緊，<span class="text-mark mk-logic">因為</span>抽菸是可以控制自己的，<span class="text-mark mk-logic">所以</span>應加強教育而不是一直制定法律來約束人民，依我的立場我不會同意。' }
      ]
    },
    euthanasia: {
      title: '《中學生報》〈動物安樂死是否為必要之惡？〉（整理自原簡報 P11 匿名範本）',
      rows: [
        { stage: '內容理解', cls: 's1', html: '<span class="text-mark mk-stance">我相信</span>各國政府銷毀走私動物，只是<span class="text-mark mk-logic">因為</span>要保護人類的安全，並且合法地進行處分，不要讓傳染疾病流傳到自己的國家；就算動物是否真有造成傷害，還是得謹慎處理風險。' },
        { stage: '批判思考', cls: 's2', html: '<span class="text-mark mk-stance">我不同意</span>政府只想到人類的利益，而直接把動物的利益完全不理。只<span class="text-mark mk-logic">因為</span>動物身上可能有傳染病，或出現在不該出現的地方，就為了人類利益犧牲另一條生命，<span class="text-mark mk-stance">我反對</span>這種做法。' },
        { stage: '預測推論', cls: 's3', html: '<span class="text-mark mk-stance">我覺得</span>政府再不改變政策，還是照樣大規模銷毀走私動物，社會民眾會引起更大的爭議，<span class="text-mark mk-logic">因為</span>他們認為動物不該這樣被對待，<span class="text-mark mk-logic">所以</span>想推動政府為動物有所保障、設立走私動物的權利，而不只是安樂死。' },
        { stage: '結論', cls: 's4', html: '<span class="text-mark mk-stance">我的結論是</span>，政府應該制定動物權利相關法條，或許不再只是安樂死，而是調查病源、給予治療與隔離，<span class="text-mark mk-logic">因為</span>只想到人類容易引起反彈，<span class="text-mark mk-logic">所以</span>如果能提出兼顧雙方利益的方法，就能更妥善解決問題。' }
      ]
    },
    iran: {
      title: '《好讀》週報〈頭巾事件引怒火〉（整理自原簡報 P12 匿名範本）',
      rows: [
        { stage: '內容理解', cls: 's1', html: '<span class="text-mark mk-stance">我同意</span>美國制裁伊朗的暴力作法，<span class="text-mark mk-logic">因為</span>伊朗政府對艾米尼事件說了不實理由，並封鎖消息管道，試圖掩蓋整起事件，還鎮壓手無寸鐵的民眾。' },
        { stage: '批判思考', cls: 's2', html: '<span class="text-mark mk-stance">我不同意</span>伊朗暴力政權的作法，<span class="text-mark mk-logic">因為</span>伊朗政府試圖掩蓋整起事件、鎮壓民眾，甚至以暴力侵害伊朗女性與抗議人士的人權。' },
        { stage: '預測推論', cls: 's3', html: '<span class="text-mark mk-stance">我覺得</span>美國的制裁行為非常合理，<span class="text-mark mk-logic">因為</span>在權力頂端的部分高層可能只在意自己的利益，而沒有顧及人民的生命安全，<span class="text-mark mk-logic">所以</span>凍結資產能對他們產生壓力。' },
        { stage: '結論', cls: 's4', html: '<span class="text-mark mk-stance">我的結論是</span>，伊朗頭巾事件<span class="text-mark mk-logic">因為</span>處理不當，<span class="text-mark mk-logic">所以</span>引起國際憤怒，也讓大家重視女性人權議題，提醒國際社會要更積極預防類似事件再度發生。' }
      ]
    }
  },

  // ---------- 學生模式一：《版面偵探》6 關題庫（正答／誘答／錯答，字數均衡） ----------
  detectiveLevels: [
    {
      title: '第 1 關｜報頭 (Masthead)',
      instruction: '請點擊模擬報紙上代表媒體品牌的「身分證」（報頭）！',
      targetId: 'zone-masthead',
      desc: '報頭是報紙的「臉」，維持固定設計是為了建立公信力與品牌信賴感，讓人一眼確認是哪家媒體在負責。',
      quiz: {
        q: '為什麼報社通常數十年都不輕易更換「報頭」的字體與顏色？',
        options: [
          { text: '為了避免重新申請報社商標與印刷版權，減少繁瑣手續', ok: false },
          { text: '為了建立穩定的品牌公信力，讓讀者一眼辨識新聞來源', ok: true },
          { text: '因為受到傳統印刷機器限制，更換顏色會導致字跡模糊', ok: false }
        ]
      }
    },
    {
      title: '第 2 關｜報眉 (Folio)',
      instruction: '找出像「手錶與門牌」一樣，告訴你日期與版名的區域！',
      targetId: 'zone-folio',
      desc: '報眉提供檢索與導航功能，幫讀者在厚厚一疊報紙中快速鎖定今天日期與感興趣的版面（如要聞、國際、體育）。',
      quiz: {
        q: '報眉上標示「日期、第幾版與版名」最主要的功能是什麼？',
        options: [
          { text: '為了讓報社人員方便計算記者稿費，與讀者閱讀較無關', ok: false },
          { text: '為了固定版面最上方的標題留白，讓整張報紙更加美觀', ok: false },
          { text: '為了發揮導航與檢索功能，讓讀者快速鎖定需要的資訊', ok: true }
        ]
      }
    },
    {
      title: '第 3 關｜頭條標題 (Headline)',
      instruction: '找出今天「字體最大、最顯眼」的頭條新聞標題！',
      targetId: 'zone-headline',
      desc: '頭條的選擇反映了編輯的價值判斷：對大眾影響最大、最具意義的事件，才會獲得最大版面。',
      quiz: {
        q: '編輯通常依據什麼核心標準，決定哪則新聞放上當日「頭條」？',
        options: [
          { text: '依據新聞影響力與重要性，挑選最關乎公眾權益的事件', ok: true },
          { text: '依據照片精彩度與話題性，優先挑選最吸睛的熱門消息', ok: false },
          { text: '依據記者交稿的先後順序，最早完成採訪的就排上頭條', ok: false }
        ]
      }
    },
    {
      title: '第 4 關｜導言 (Lead)',
      instruction: '請點擊頭條新聞的「第一段」（精華導言區）！',
      targetId: 'zone-lead',
      desc: '新聞常採用「倒金字塔結構」，把最重要結論與 5W1H 寫在第一段。這也是第 2 節寫新聞摘要的祕密武器！',
      quiz: {
        q: '新聞寫作採用「倒金字塔結構」（結論放第一段），主要考量是什麼？',
        options: [
          { text: '為了配合印刷機的排版順序，必須先印出最重要的段落', ok: false },
          { text: '為了在開頭製造懸疑氣氛，吸引讀者一口氣把全文看完', ok: false },
          { text: '為了降低讀者的閱讀門檻，只看第一段也能掌握核心事實', ok: true }
        ]
      }
    },
    {
      title: '第 5 關｜圖說 (Caption)',
      instruction: '照片不看文字容易看錯故事！請找出「圖說」！',
      targetId: 'zone-caption',
      desc: '圖說是「閱讀的陷阱」，也是影像的「定錨」：告訴你這張照片拍的是誰、在哪裡、做什麼，避免斷章取義。',
      quiz: {
        q: '為什麼一張已經很清楚的新聞照片，仍然必須搭配「圖說」？',
        options: [
          { text: '為了標註攝影記者與拍攝地點，讓讀者認識拍照的作者', ok: false },
          { text: '為了定錨照片的事實脈絡，避免讀者看圖說故事而誤解', ok: true },
          { text: '為了填滿照片下方的空白版面，讓整頁文字量顯得充實', ok: false }
        ]
      }
    },
    {
      title: '第 6 關｜廣告辨識 (Ad)',
      instruction: '找出這個版面上「不是新聞、有人付費刊登」的區域！',
      targetId: 'zone-ad',
      desc: '媒體素養的關鍵之一，就是能區分「公共新聞資訊」與「付費商業宣傳（含廣編特輯）」。',
      quiz: {
        q: '看到報紙上版面很像新聞、實際卻是廠商付費推廣的文章，該怎麼看？',
        options: [
          { text: '知道這是商業宣傳內容，立場可能偏重優點需謹慎查證', ok: true },
          { text: '既然能刊登在正式報紙上，代表內容已通過媒體客觀認證', ok: false },
          { text: '只要是廠商付費刊登的內容，就全都是不實詐騙資訊', ok: false }
        ]
      }
    }
  ],

  // ---------- 學生模式二：《摘要與觀點急診室》6 關題庫 ----------
  clinicLevels: [
    {
      tag: '急診 ① 主詞抓漏',
      q: '下面 3 句關於〈頭巾事件〉的新聞摘要，哪一句「缺少主詞」需要掛急診？',
      snippet: null,
      options: [
        { text: '伊朗庫德族少女瑪莎艾米尼與家人出遊期間遭到警察羈押而死亡。', ok: false },
        { text: '以實彈鎮壓示威民眾，連續 10 天的示威活動造成至少 76 人死亡。', ok: true },
        { text: '美國政府譴責伊朗政府的作法並凍結伊朗 7 名高層資產。', ok: false }
      ],
      explain: 'B 句沒有寫出「是誰」以實彈鎮壓！補上主詞「伊朗政府」後，句子才會完整清楚。'
    },
    {
      tag: '急診 ② 5W1H 檢驗',
      q: '讀完〈打造零菸世代〉導言後，哪一句最符合「5W1H 完整度最高」的第 1 點摘要？',
      snippet: '原文導言：紐西蘭衛生部副部長維羅爾 9 日宣布《2025 年零菸行動計畫》，最快明年底立法通過，2009 年以後出生的所有國民「終生不准購買菸草商品」。',
      options: [
        { text: '這是一個很勇敢也很酷的禁菸規定，大家都嚇了一跳。', ok: false },
        { text: '紐西蘭規定以後不能買菸。', ok: false },
        { text: '紐西蘭衛生部副部長維羅爾 9 日宣布，2009 年後出生的國民終生禁買菸草產品。', ok: true }
      ],
      explain: '第 1 點摘要要盡量包含人（維羅爾）、時（9 日）、地（紐西蘭）、事（2009 年後出生者終生禁買菸），且不可加入個人情緒評論。'
    },
    {
      tag: '急診 ③ 頭尾段尋寶',
      q: '寫新聞摘要時，下面這句話通常最可能來自新聞的哪一段？',
      snippet: '「若達成降低吸菸率的目標，可望替國家節省紐西蘭幣 55 億元的醫療開支；但違法賣菸給青少年的黑市規模仍待明年調查。」',
      options: [
        { text: '放在第 1 點，取代整則新聞的主要事件（主旨）。', ok: false },
        { text: '這是「影響與結果／後續」，適合放在摘要的最後一點。', ok: true },
        { text: '這是觀點，只能放進「批判思考」不能寫在摘要。', ok: false }
      ],
      explain: '牢記口訣：新聞主旨多在第一段，影響、結果與後續多在最後一段！'
    },
    {
      tag: '急診 ④ 內容理解補邏輯',
      q: '有位同學在「內容理解」格只寫了：「我喜歡這篇新聞，很有趣。」哪個處方最能讓它升級成及格觀點？',
      snippet: null,
      options: [
        { text: '我同意紐西蘭推動零菸政策，因為菸草含尼古丁與多種致癌物，能減少對青少年器官的傷害。', ok: true },
        { text: '我真的超級喜歡超級同意，希望世界上的報紙都像這樣超有趣！', ok: false },
        { text: '這篇新聞總共有 6 段，字數剛剛好，排得也很整齊。', ok: false }
      ],
      explain: '每一格的灰底關鍵字「因為……」都一定要回答，並寫出具體理由或新聞證據，而不是只拉長感嘆詞！'
    },
    {
      tag: '急診 ⑤ 批判不瞎罵',
      q: '針對〈動物安樂死是否為必要之惡？〉，哪一句才是有理有據的「批判思考」？',
      snippet: null,
      options: [
        { text: '政府真是一群壞人，我討厭他們，全部都很差勁！', ok: false },
        { text: '我質疑政府只因疑慮就全面撲殺的作法，因為這未先區分個體是否染病，缺乏更人道的隔離檢疫配套。', ok: true },
        { text: '這則新聞有點可怕，我看完覺得心情不太好。', ok: false }
      ],
      explain: '「批判思考」不是情緒謾罵或抒發心情，而是點出作法上的疑問、盲點或提出替代方案，並加上「因為……」。'
    },
    {
      tag: '急診 ⑥ 四層觀點分類',
      q: '請讀這段話，它最適合填進觀點學習單的哪一格？',
      snippet: '「我預測紐西蘭部分民眾未來可能會反抗，因為如果父母本來就在抽菸，小孩看到大人抽菸也會好奇想試，所以單靠禁買令恐怕難以立刻根絕。」',
      options: [
        { text: '內容理解', ok: false },
        { text: '預測推論', ok: true },
        { text: '新聞摘要', ok: false }
      ],
      explain: '句中出現「我預測……」，並用「因為……所以……」推論未來可能發生的變化與結果，屬於標準的「預測推論」！'
    }
  ]
};

/* ==========================================================================
   工具函式
   ========================================================================== */
function $(sel, root = document) { return root.querySelector(sel); }
function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function showToast(msg, type = '') {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 2400);
}

function getStudentUrl(mode) {
  const url = new URL(window.location.href);
  url.search = `?mode=${mode}`;
  url.hash = '';
  return url.toString();
}

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ==========================================================================
   模式分流入口
   ========================================================================== */
const params = new URLSearchParams(window.location.search);
const activeMode = params.get('mode');

if (activeMode === 'detective') {
  $('#deckApp').classList.add('hidden');
  $('#studentApp').classList.remove('hidden');
  initDetectiveMode();
} else if (activeMode === 'clinic') {
  $('#deckApp').classList.add('hidden');
  $('#studentApp').classList.remove('hidden');
  initClinicMode();
} else {
  initDeckMode();
}

/* ==========================================================================
   第三部分：教室大屏互動簡報模式
   ========================================================================== */
function initDeckMode() {
  const slides = $$('.slide');
  const totalSlides = slides.length;
  let currentIdx = 0;
  const visited = new Set([0]);
  let editMode = false;
  let wordGoal = 60;

  const EDIT_STORAGE_KEY = 'cchs_newspaper_edits_v1';
  const STICKY_STORAGE_KEY = 'cchs_newspaper_stickies_v1';

  // --- 恢復本機暫存的編輯文字與樣式（相容舊版字串與新版 { html, style }）---
  function loadEdits() {
    try {
      const saved = JSON.parse(localStorage.getItem(EDIT_STORAGE_KEY) || '{}');
      Object.entries(saved).forEach(([id, val]) => {
        const el = document.querySelector(`[data-edit-id="${id}"]`);
        if (!el) return;
        if (typeof val === 'string') {
          el.innerHTML = val;
        } else if (val && typeof val === 'object') {
          if (typeof val.html === 'string') el.innerHTML = val.html;
          if (typeof val.style === 'string') el.setAttribute('style', val.style);
        }
      });
    } catch (_) {}
  }
  loadEdits();

  // --- 分段可點擊進度條 & 目錄 ---
  const segWrap = $('#progressSegments');
  const mapList = $('#mapList');
  const lessonNames = { '0': '總覽', '1': '節1', '2': '節2', '3': '節3' };
  const lessonGroupTitles = {
    '0': '課程總覽',
    '1': '第 1 節｜閱報新視界：認識報紙版面',
    '2': '第 2 節｜讀報觀點大不同：摘要 × 觀點',
    '3': '第 3 節｜小試身手：寫作工坊與發表'
  };

  let lastLesson = null;
  slides.forEach((s, i) => {
    const lesson = s.dataset.lesson;
    const seg = document.createElement('button');
    seg.type = 'button';
    seg.className = 'prog-seg';
    seg.title = `${i + 1}. ${s.dataset.title}`;
    const nextLesson = slides[i + 1]?.dataset.lesson;
    if (nextLesson && nextLesson !== lesson) seg.classList.add('gap-after');
    seg.addEventListener('click', () => goTo(i));
    segWrap.appendChild(seg);

    if (lesson !== lastLesson) {
      const lbl = document.createElement('div');
      lbl.className = 'map-group-label';
      lbl.textContent = lessonGroupTitles[lesson] || '';
      mapList.appendChild(lbl);
      lastLesson = lesson;
    }
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'map-item';
    item.dataset.idx = i;
    item.innerHTML = `<span style="font-weight:900;color:var(--ink-soft);width:26px;">${String(i + 1).padStart(2, '0')}</span><span>${escHtml(s.dataset.title)}</span>`;
    item.addEventListener('click', () => {
      goTo(i);
      $('#drawerMap').classList.add('hidden');
      $('#btnMap').classList.remove('active');
    });
    mapList.appendChild(item);
  });

  function updateHud() {
    slides.forEach((s, i) => s.classList.toggle('active', i === currentIdx));
    const segs = $$('.prog-seg', segWrap);
    segs.forEach((seg, i) => {
      seg.classList.toggle('visited', visited.has(i) && i !== currentIdx);
      seg.classList.toggle('current', i === currentIdx);
    });
    $$('.map-item', mapList).forEach((it, i) => it.classList.toggle('current', i === currentIdx));

    const lesson = slides[currentIdx].dataset.lesson;
    const numStr = `${String(currentIdx + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
    $('#pageIndicator').textContent = `${lessonNames[lesson] || ''} · ${numStr}`;
    $('#btnPrev').disabled = currentIdx === 0;
    $('#btnNext').disabled = currentIdx === totalSlides - 1;

    const note = COURSE_DATA.teacherNotes[currentIdx] || '本頁尚無備忘。';
    $('#notesBody').innerHTML = `<div style="font-weight:800;color:var(--red);margin-bottom:6px;">Slide ${String(currentIdx + 1).padStart(2, '0')}｜${escHtml(slides[currentIdx].dataset.title)}</div><div>${escHtml(note)}</div>`;
  }

  function goTo(idx) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
    currentIdx = clamped;
    visited.add(clamped);
    updateHud();
  }

  // 跳頁按鈕（封面卡片、學習地圖按鈕）
  $$('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => goTo(Number(btn.dataset.jump)));
  });

  $('#btnPrev').addEventListener('click', () => goTo(currentIdx - 1));
  $('#btnNext').addEventListener('click', () => goTo(currentIdx + 1));

  // --- 左側抽屜互斥（目錄 / 老師小抄），右側計時器獨立可並存 ---
  function toggleMap() {
    const d = $('#drawerMap');
    const willOpen = d.classList.contains('hidden');
    $('#drawerNotes').classList.add('hidden');
    $('#btnNotes').classList.remove('active');
    d.classList.toggle('hidden', !willOpen);
    $('#btnMap').classList.toggle('active', willOpen);
  }
  function toggleNotes() {
    const d = $('#drawerNotes');
    const willOpen = d.classList.contains('hidden');
    $('#drawerMap').classList.add('hidden');
    $('#btnMap').classList.remove('active');
    d.classList.toggle('hidden', !willOpen);
    $('#btnNotes').classList.toggle('active', willOpen);
  }
  function toggleTimerPanel() {
    const p = $('#panelTimer');
    const willOpen = p.classList.contains('hidden');
    p.classList.toggle('hidden', !willOpen);
    $('#btnTimer').classList.toggle('active', willOpen);
  }
  $('#btnMap').addEventListener('click', toggleMap);
  $('#btnNotes').addEventListener('click', toggleNotes);
  $('#btnTimer').addEventListener('click', toggleTimerPanel);

  $$('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.close;
      $('#' + id)?.classList.add('hidden');
      if (id === 'drawerMap') $('#btnMap').classList.remove('active');
      if (id === 'drawerNotes') $('#btnNotes').classList.remove('active');
      if (id === 'panelTimer') $('#btnTimer').classList.remove('active');
    });
  });

  // --- 全螢幕 ---
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  $('#btnFullscreen').addEventListener('click', toggleFullscreen);

  // --- 課堂倒數計時器 ---
  let timerSec = 300;
  let timerDefault = 300;
  let timerHandle = null;

  function renderTimer() {
    const m = Math.floor(timerSec / 60);
    const s = timerSec % 60;
    const digits = $('#timerDigits');
    digits.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    digits.classList.toggle('danger', timerSec <= 10 && timerSec > 0 || timerSec === 0);
    $('#timerStartPause').textContent = timerHandle ? '⏸ 暫停' : '▶ 開始';
  }
  function stopTimer() {
    clearInterval(timerHandle);
    timerHandle = null;
    renderTimer();
  }
  function startTimer() {
    if (timerHandle) return;
    if (timerSec <= 0) timerSec = timerDefault;
    timerHandle = setInterval(() => {
      timerSec--;
      if (timerSec <= 0) {
        timerSec = 0;
        stopTimer();
        showToast('⏰ 時間到！', 'error');
      } else {
        renderTimer();
      }
    }, 1000);
    renderTimer();
  }
  $('#timerStartPause').addEventListener('click', () => (timerHandle ? stopTimer() : startTimer()));
  $('#timerReset').addEventListener('click', () => {
    stopTimer();
    timerSec = timerDefault;
    renderTimer();
  });
  $$('[data-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      stopTimer();
      timerDefault = Number(b.dataset.preset);
      timerSec = timerDefault;
      renderTimer();
    });
  });
  $$('[data-timer-start]').forEach((b) => {
    b.addEventListener('click', () => {
      stopTimer();
      timerDefault = Number(b.dataset.timerStart);
      timerSec = timerDefault;
      $('#panelTimer').classList.remove('hidden');
      $('#btnTimer').classList.add('active');
      startTimer();
    });
  });
  renderTimer();

  // --- QR Code 渲染（彈窗 + Slide 9 + Slide 17）---
  let currentModalQr = 'detective';
  function renderModalQr(mode) {
    currentModalQr = mode;
    const url = getStudentUrl(mode);
    $('#modalQrSvg').innerHTML = window.renderQrSvg(url, 250);
    $('#modalQrUrl').textContent = url;
    $('#openQrUrlBtn').href = url;
    $$('#modalQrTabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.qr === mode));
  }
  function renderSlideQrs() {
    const u1 = getStudentUrl('detective');
    const u2 = getStudentUrl('clinic');
    $('#slide9QrMount').innerHTML = window.renderQrSvg(u1, 256);
    $('#slide9QrUrl').textContent = u1;
    $('#slide9QrLink').href = u1;
    $('#slide17QrMount').innerHTML = window.renderQrSvg(u2, 256);
    $('#slide17QrUrl').textContent = u2;
    $('#slide17QrLink').href = u2;
  }
  renderSlideQrs();

  function openQrModal() {
    const mode = slides[currentIdx].dataset.lesson === '2' ? 'clinic' : 'detective';
    renderModalQr(mode);
    $('#modalQr').classList.remove('hidden');
  }
  $('#btnQr').addEventListener('click', openQrModal);
  $$('#modalQrTabs .tab-btn').forEach((b) => b.addEventListener('click', () => renderModalQr(b.dataset.qr)));
  $('#copyQrUrlBtn').addEventListener('click', async () => {
    const url = getStudentUrl(currentModalQr);
    try {
      await navigator.clipboard.writeText(url);
      showToast('已複製學生闖關網址！', 'success');
    } catch (_) {
      showToast('無法自動複製，請手動選取網址', 'error');
    }
  });

  // --- Lightbox 圖片放大 ---
  document.addEventListener('click', (e) => {
    const trig = e.target.closest('[data-lightbox]');
    if (!trig) return;
    $('#lightboxImg').src = trig.dataset.lightbox;
    $('#lightboxCaption').textContent = trig.dataset.caption || '';
    $('#modalLightbox').classList.remove('hidden');
  });
  $('#modalLightbox').addEventListener('click', (e) => {
    if (e.target.id === 'modalLightbox') $('#modalLightbox').classList.add('hidden');
  });
  $('#modalQr').addEventListener('click', (e) => {
    if (e.target.id === 'modalQr') $('#modalQr').classList.add('hidden');
  });

  // --- 即時編輯模式（E 鍵：文字內容＋字體大小＋顏色＋行距）---
  let activeEditable = null;
  let savedRange = null;

  function rgbToHex(rgb) {
    const m = String(rgb || '').match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return '#1f1b16';
    return '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('');
  }

  function hasNonCollapsedRangeIn(el) {
    return !!(el && savedRange && !savedRange.collapsed && el.contains(savedRange.commonAncestorContainer));
  }

  function setSelectValueWithDynamicOption(sel, value, suffix) {
    if (!sel) return;
    Array.from(sel.options).forEach((o) => { if (o.dataset.dynamic === '1') o.remove(); });
    if (!value) { sel.value = ''; return; }
    const str = String(value);
    const exists = Array.from(sel.options).some((o) => o.value === str);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = str;
      opt.textContent = suffix ? `${str}${suffix}` : str;
      opt.dataset.dynamic = '1';
      sel.appendChild(opt);
    }
    sel.value = str;
  }

  function syncFmtControls() {
    const badge = $('#editTargetBadge');
    if (!activeEditable) {
      badge.textContent = '請點選文字區塊';
      setSelectValueWithDynamicOption($('#fmtSizeSelect'), '', 'px');
      setSelectValueWithDynamicOption($('#fmtLhSelect'), '', '');
      return;
    }
    const isSel = hasNonCollapsedRangeIn(activeEditable);
    badge.textContent = isSel ? '已反白局部文字' : '已選取整個區塊';

    const refNode = isSel
      ? (savedRange.commonAncestorContainer.nodeType === 1 ? savedRange.commonAncestorContainer : savedRange.commonAncestorContainer.parentElement)
      : activeEditable;
    const cs = getComputedStyle(refNode || activeEditable);
    const px = Math.round(parseFloat(cs.fontSize) || 18);
    setSelectValueWithDynamicOption($('#fmtSizeSelect'), px, 'px');

    const blockCs = getComputedStyle(activeEditable);
    const bPx = parseFloat(blockCs.fontSize) || 18;
    const bLh = blockCs.lineHeight === 'normal' ? 1.5 : (parseFloat(blockCs.lineHeight) / bPx);
    const lhRounded = Math.round(bLh * 100) / 100;
    const lhLabel = [1.15, 1.3, 1.5, 1.7, 1.9, 2.1].includes(lhRounded) ? String(lhRounded) : String(Math.round(bLh * 10) / 10);
    setSelectValueWithDynamicOption($('#fmtLhSelect'), lhLabel, '');

    $('#fmtColorPicker').value = rgbToHex(cs.color);
  }

  function updateSelectionState() {
    if (!editMode) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    const host = node?.closest?.('.editable');
    if (host && slides[currentIdx]?.contains(host)) {
      if (activeEditable && activeEditable !== host) activeEditable.classList.remove('editing-target');
      activeEditable = host;
      activeEditable.classList.add('editing-target');
      savedRange = range.cloneRange();
      syncFmtControls();
    }
  }

  function restoreRange() {
    if (!savedRange) return;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }

  function wrapOrUpdateInlineStyle(styleProp, styleVal) {
    if (!hasNonCollapsedRangeIn(activeEditable)) return false;
    const containerEl = savedRange.commonAncestorContainer.nodeType === 1
      ? savedRange.commonAncestorContainer
      : savedRange.commonAncestorContainer.parentElement;
    if (
      containerEl &&
      containerEl !== activeEditable &&
      containerEl.tagName === 'SPAN' &&
      containerEl.textContent === savedRange.toString() &&
      activeEditable.contains(containerEl)
    ) {
      containerEl.style[styleProp] = styleVal;
      const r = document.createRange();
      r.selectNodeContents(containerEl);
      savedRange = r;
      restoreRange();
      return true;
    }
    const span = document.createElement('span');
    span.style[styleProp] = styleVal;
    const frag = savedRange.extractContents();
    span.appendChild(frag);
    savedRange.insertNode(span);
    const r = document.createRange();
    r.selectNodeContents(span);
    savedRange = r;
    restoreRange();
    return true;
  }

  function applyFontSize(px) {
    if (!activeEditable) { showToast('請先點選要編輯的文字區塊', 'error'); return; }
    const clamped = Math.max(12, Math.min(120, Math.round(px)));
    if (!wrapOrUpdateInlineStyle('fontSize', `${clamped}px`)) {
      activeEditable.style.fontSize = `${clamped}px`;
    }
    syncFmtControls();
  }

  function applyFontColor(hex) {
    if (!activeEditable) { showToast('請先點選要編輯的文字區塊', 'error'); return; }
    if (hasNonCollapsedRangeIn(activeEditable)) {
      restoreRange();
      let ok = false;
      try {
        document.execCommand('styleWithCSS', false, true);
        ok = document.execCommand('foreColor', false, hex);
      } catch (_) {}
      if (!ok) wrapOrUpdateInlineStyle('color', hex);
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
    } else {
      activeEditable.style.color = hex;
    }
    $('#fmtColorPicker').value = hex;
    syncFmtControls();
  }

  function applyLineHeight(val) {
    if (!activeEditable) { showToast('請先點選要編輯的文字區塊', 'error'); return; }
    const clamped = Math.max(1.0, Math.min(3.0, Math.round(val * 100) / 100));
    activeEditable.style.lineHeight = String(clamped);
    syncFmtControls();
  }

  function clearCurrentBlockStyle() {
    if (!activeEditable) { showToast('請先點選要清除樣式的文字區塊', 'error'); return; }
    activeEditable.style.fontSize = '';
    activeEditable.style.color = '';
    activeEditable.style.lineHeight = '';
    // 僅解包純樣式 span（避免移除 .text-mark / .hl-* 教學標記）
    const spans = Array.from(activeEditable.querySelectorAll('span[style]')).filter(
      (sp) => !sp.className
    );
    spans.forEach((sp) => {
      sp.style.fontSize = '';
      sp.style.color = '';
      sp.style.lineHeight = '';
      if (!sp.getAttribute('style') || !sp.getAttribute('style').trim()) {
        const parent = sp.parentNode;
        while (sp.firstChild) parent.insertBefore(sp.firstChild, sp);
        parent.removeChild(sp);
      }
    });
    if (!activeEditable.getAttribute('style')?.trim()) activeEditable.removeAttribute('style');
    savedRange = null;
    syncFmtControls();
    showToast('已清除此區塊的字體大小、顏色與行距', 'success');
  }

  document.addEventListener('selectionchange', updateSelectionState);
  document.addEventListener('focusin', (e) => {
    if (!editMode) return;
    const host = e.target?.closest?.('.editable');
    if (host) {
      if (activeEditable && activeEditable !== host) activeEditable.classList.remove('editing-target');
      activeEditable = host;
      activeEditable.classList.add('editing-target');
      syncFmtControls();
    }
  });

  // 防止點擊編輯工具列按鈕時失去文字反白選區
  $$('#editBar button, #editBar .color-dot').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
  });

  $('#fmtSizeDec').addEventListener('click', () => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); return; }
    const cur = parseFloat($('#fmtSizeSelect').value) || parseFloat(getComputedStyle(activeEditable).fontSize) || 18;
    applyFontSize(cur - 2);
  });
  $('#fmtSizeInc').addEventListener('click', () => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); return; }
    const cur = parseFloat($('#fmtSizeSelect').value) || parseFloat(getComputedStyle(activeEditable).fontSize) || 18;
    applyFontSize(cur + 2);
  });
  $('#fmtSizeSelect').addEventListener('change', (e) => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); e.target.value = ''; return; }
    if (!e.target.value) {
      activeEditable.style.fontSize = '';
      syncFmtControls();
      return;
    }
    applyFontSize(Number(e.target.value));
  });

  $$('[data-fmt-color]').forEach((dot) => {
    dot.addEventListener('click', () => applyFontColor(dot.dataset.fmtColor));
  });
  $('#fmtColorPicker').addEventListener('input', (e) => applyFontColor(e.target.value));

  $('#fmtLhDec').addEventListener('click', () => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); return; }
    const cur = parseFloat($('#fmtLhSelect').value) || 1.5;
    applyLineHeight(cur - 0.1);
  });
  $('#fmtLhInc').addEventListener('click', () => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); return; }
    const cur = parseFloat($('#fmtLhSelect').value) || 1.5;
    applyLineHeight(cur + 0.1);
  });
  $('#fmtLhSelect').addEventListener('change', (e) => {
    if (!activeEditable) { showToast('請先點選文字區塊', 'error'); e.target.value = ''; return; }
    if (!e.target.value) {
      activeEditable.style.lineHeight = '';
      syncFmtControls();
      return;
    }
    applyLineHeight(Number(e.target.value));
  });

  $('#fmtClearStyle').addEventListener('click', clearCurrentBlockStyle);

  function setEditMode(on) {
    editMode = on;
    document.body.classList.toggle('edit-mode', on);
    $('#editBar').classList.toggle('hidden', !on);
    $('#btnEdit').classList.toggle('active', on);
    $$('.editable').forEach((el) => {
      if (on) {
        el.setAttribute('contenteditable', 'true');
      } else {
        el.removeAttribute('contenteditable');
        el.classList.remove('editing-target');
      }
    });
    if (!on) {
      activeEditable = null;
      savedRange = null;
    } else {
      syncFmtControls();
      showToast('已進入編輯模式：點字即可改內容、字級、顏色與行距', 'success');
    }
  }
  function saveEditsToLocal() {
    const data = {};
    $$('[data-edit-id]').forEach((el) => {
      data[el.dataset.editId] = {
        html: el.innerHTML,
        style: el.getAttribute('style') || ''
      };
    });
    try {
      localStorage.setItem(EDIT_STORAGE_KEY, JSON.stringify(data));
      showToast('已儲存文字與樣式至這台電腦瀏覽器！', 'success');
    } catch (_) {
      showToast('儲存失敗（可能是無痕視窗）', 'error');
    }
  }
  function exportEditedHtml() {
    saveEditsToLocal();
    const wasEditing = editMode;
    if (wasEditing) {
      document.body.classList.remove('edit-mode');
      $$('.editable').forEach((el) => {
        el.removeAttribute('contenteditable');
        el.classList.remove('editing-target');
      });
    }
    const clone = document.documentElement.cloneNode(true);
    clone.querySelector('#editBar')?.classList.add('hidden');
    clone.querySelector('#drawerMap')?.classList.add('hidden');
    clone.querySelector('#drawerNotes')?.classList.add('hidden');
    clone.querySelector('#panelTimer')?.classList.add('hidden');
    clone.querySelector('#modalQr')?.classList.add('hidden');
    clone.querySelector('#modalLightbox')?.classList.add('hidden');
    clone.querySelector('#progressSegments').innerHTML = '';
    clone.querySelector('#mapList').innerHTML = '';
    clone.querySelector('#slide9QrMount').innerHTML = '';
    clone.querySelector('#slide17QrMount').innerHTML = '';
    const out = '<!DOCTYPE html>\n' + clone.outerHTML;
    if (wasEditing) {
      document.body.classList.add('edit-mode');
      $$('.editable').forEach((el) => el.setAttribute('contenteditable', 'true'));
      activeEditable?.classList.add('editing-target');
    }
    const blob = new Blob([out], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('已下載包含樣式的 index.html！', 'success');
  }

  $('#btnEdit').addEventListener('click', () => setEditMode(!editMode));
  $('#editSaveBtn').addEventListener('click', saveEditsToLocal);
  $('#editExportBtn').addEventListener('click', exportEditedHtml);
  $('#editExitBtn').addEventListener('click', () => { saveEditsToLocal(); setEditMode(false); });
  $('#editResetBtn').addEventListener('click', () => {
    if (confirm('確定要還原所有文字為預設版本嗎？')) {
      localStorage.removeItem(EDIT_STORAGE_KEY);
      location.reload();
    }
  });

  // --- 鍵盤快捷鍵（編輯模式或輸入框內自動停用）---
  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const isTyping = target && (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    );

    if (e.key === 'Escape') {
      ['modalQr', 'modalLightbox', 'drawerMap', 'drawerNotes', 'panelTimer'].forEach((id) => {
        $('#' + id)?.classList.add('hidden');
      });
      $('#btnMap').classList.remove('active');
      $('#btnNotes').classList.remove('active');
      $('#btnTimer').classList.remove('active');
      if (editMode) {
        saveEditsToLocal();
        setEditMode(false);
      }
      return;
    }

    if (editMode || isTyping) return;

    const k = e.key.toLowerCase();
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      goTo(currentIdx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goTo(currentIdx - 1);
    } else if (e.key === 'Home') {
      goTo(0);
    } else if (e.key === 'End') {
      goTo(totalSlides - 1);
    } else if (k === 'm') {
      toggleMap();
    } else if (k === 'q') {
      openQrModal();
    } else if (k === 'c') {
      toggleTimerPanel();
    } else if (k === 't') {
      toggleNotes();
    } else if (k === 'e') {
      setEditMode(true);
    } else if (k === 'f') {
      toggleFullscreen();
    }
  });

  // --- Slide 3：便利貼牆 ---
  let stickies = [];
  try { stickies = JSON.parse(localStorage.getItem(STICKY_STORAGE_KEY) || '[]'); } catch (_) {}
  function renderStickies() {
    const board = $('#stickyBoard');
    if (stickies.length === 0) {
      board.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--ink-soft);padding:36px 0;font-size:1.1rem;">還沒貼上便利貼，請輸入同學的想法按「＋ 貼上想法」👇</div>`;
      return;
    }
    board.innerHTML = stickies.map((txt, idx) => `
      <div class="sticky-note">
        <button type="button" class="sticky-del" data-del="${idx}" title="刪除">×</button>
        ${escHtml(txt)}
      </div>
    `).join('');
  }
  $('#stickyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#stickyInput');
    const val = inp.value.trim();
    if (!val) return;
    stickies.push(val);
    localStorage.setItem(STICKY_STORAGE_KEY, JSON.stringify(stickies));
    inp.value = '';
    renderStickies();
  });
  $('#stickyBoard').addEventListener('click', (e) => {
    const d = e.target.closest('[data-del]');
    if (!d) return;
    stickies.splice(Number(d.dataset.del), 1);
    localStorage.setItem(STICKY_STORAGE_KEY, JSON.stringify(stickies));
    renderStickies();
  });
  $('#clearStickyBtn').addEventListener('click', () => {
    stickies = [];
    localStorage.removeItem(STICKY_STORAGE_KEY);
    renderStickies();
  });
  renderStickies();

  // --- Slide 4：讀報十大好處翻牌 ---
  $$('#benefitsGrid .benefit-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('revealed'));
  });
  $('#revealAllBenefitsBtn').addEventListener('click', () => {
    $$('#benefitsGrid .benefit-card').forEach((c) => c.classList.add('revealed'));
  });
  $('#hideAllBenefitsBtn').addEventListener('click', () => {
    $$('#benefitsGrid .benefit-card').forEach((c) => c.classList.remove('revealed'));
  });

  // --- Slide 5：三大幕後推手展開 ---
  $$('.role-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('open'));
  });

  // --- Slide 7：《國語日報》互動拆解 ---
  const mdnFrame = $('#mdnAnnotFrame');
  const mdnBtns = $('#mdnElemBtns');
  const mdnDesc = $('#mdnDescBox');
  let mdnShowAll = false;

  function selectMdnElem(id) {
    const item = COURSE_DATA.mdnElements.find((x) => x.id === id);
    if (!item) return;
    $$('.annot-box', mdnFrame).forEach((b) => {
      const isMatch = b.dataset.id === id;
      b.classList.toggle('selected', isMatch);
      if (mdnShowAll) b.classList.add('visible');
      else b.classList.toggle('visible', isMatch);
    });
    $$('.elem-btn', mdnBtns).forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    mdnDesc.style.borderLeftColor = item.color;
    mdnDesc.innerHTML = `<h4 style="color:${item.color};">${escHtml(item.label)}</h4><div>${item.desc}</div>`;
  }

  COURSE_DATA.mdnElements.forEach((item) => {
    const box = document.createElement('div');
    const posCls = item.tagPos === 'above' ? ' tag-above' : (item.tagPos === 'right' ? ' tag-right' : '');
    box.className = 'annot-box' + posCls;
    box.dataset.id = item.id;
    box.style.cssText = `top:${item.top}%;left:${item.left}%;width:${item.width}%;height:${item.height}%;--box-color:${item.color};`;
    box.innerHTML = `<span class="annot-label-tag">${escHtml(item.label)}</span>`;
    box.addEventListener('click', () => selectMdnElem(item.id));
    mdnFrame.appendChild(box);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'elem-btn';
    btn.dataset.id = item.id;
    btn.innerHTML = `<span class="swatch" style="background:${item.color};"></span>${escHtml(item.label)}`;
    btn.addEventListener('click', () => selectMdnElem(item.id));
    mdnBtns.appendChild(btn);
  });

  $('#mdnShowAllBtn').addEventListener('click', (e) => {
    mdnShowAll = !mdnShowAll;
    e.currentTarget.textContent = mdnShowAll ? '隱藏全部框線' : '顯示全部框線';
    $$('.annot-box', mdnFrame).forEach((b) => b.classList.toggle('visible', mdnShowAll || b.classList.contains('selected')));
  });
  $('#mdnZoomTopBtn').addEventListener('click', () => {
    $('#lightboxImg').src = 'assets/mdn-top.jpg';
    $('#lightboxCaption').textContent = '《國語日報》報頭、報眉、每日精選放大特寫';
    $('#modalLightbox').classList.remove('hidden');
  });

  // --- Slide 8：中學生報與好讀舉一反三 ---
  const s8Frame = $('#s8AnnotFrame');
  const s8Img = $('#s8Img');
  const s8Btns = $('#s8ElemBtns');
  const s8Desc = $('#s8DescBox');

  function renderS8Paper(key) {
    const paper = COURSE_DATA.otherPapers[key];
    s8Frame.style.setProperty('--img-ratio', paper.ratio);
    s8Img.src = paper.img;
    s8Img.alt = paper.alt;
    $$('.annot-box', s8Frame).forEach((b) => b.remove());
    s8Btns.innerHTML = '';
    s8Desc.innerHTML = `<h4>觀察任務｜${escHtml(paper.alt)}</h4><div>先請同學用手指找出「報頭、報眉、圖說」，再點擊按鈕揭曉！</div>`;
    paper.items.forEach((item) => {
      const box = document.createElement('div');
      const posCls = item.tagPos === 'above' ? ' tag-above' : (item.tagPos === 'right' ? ' tag-right' : '');
      box.className = 'annot-box' + posCls;
      box.dataset.id = item.id;
      box.style.cssText = `top:${item.top}%;left:${item.left}%;width:${item.width}%;height:${item.height}%;--box-color:${item.color};`;
      box.innerHTML = `<span class="annot-label-tag">${escHtml(item.label)}</span>`;
      box.addEventListener('click', () => {
        box.classList.add('visible', 'selected');
        s8Desc.style.borderLeftColor = item.color;
        s8Desc.innerHTML = `<h4 style="color:${item.color};">${escHtml(item.label)}</h4><div>${item.desc}</div>`;
      });
      s8Frame.appendChild(box);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elem-btn';
      btn.dataset.id = item.id;
      btn.innerHTML = `<span class="swatch" style="background:${item.color};"></span>${escHtml(item.label)}`;
      btn.addEventListener('click', () => {
        $$('.annot-box', s8Frame).forEach((b) => b.classList.toggle('selected', b.dataset.id === item.id));
        const target = $(`.annot-box[data-id="${item.id}"]`, s8Frame);
        target?.classList.add('visible', 'selected');
        btn.classList.add('active');
        s8Desc.style.borderLeftColor = item.color;
        s8Desc.innerHTML = `<h4 style="color:${item.color};">${escHtml(item.label)}</h4><div>${item.desc}</div>`;
      });
      s8Btns.appendChild(btn);
    });
  }
  $$('#s8Tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      $$('#s8Tabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
      renderS8Paper(b.dataset.paper);
    });
  });
  $('#s8ShowAllBtn').addEventListener('click', () => {
    $$('.annot-box', s8Frame).forEach((b) => b.classList.add('visible'));
  });
  $('#s8ClearBtn').addEventListener('click', () => {
    $$('.annot-box', s8Frame).forEach((b) => b.classList.remove('visible', 'selected'));
    $$('.elem-btn', s8Btns).forEach((b) => b.classList.remove('active'));
  });
  renderS8Paper('youth');

  // --- Slide 9：頁籤切換 + 版面對對碰 ---
  $$('#s9Tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      $$('#s9Tabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
      const isMatch = b.dataset.s9tab === 'match';
      $('#s9PaneMatch').classList.toggle('hidden', !isMatch);
      $('#s9PaneQr').classList.toggle('hidden', isMatch);
    });
  });

  const quizFrame = $('#quizAnnotFrame');
  const quizTagBtns = $('#quizTagBtns');
  const quizStatus = $('#quizStatus');
  let selectedQuizTag = null;
  let quizAssignments = {}; // targetId -> assignedTagId

  function renderQuizBoard() {
    $$('.annot-box', quizFrame).forEach((b) => b.remove());
    quizTagBtns.innerHTML = '';

    const assignedTags = new Set(Object.values(quizAssignments));
    const items = COURSE_DATA.mdnElements.filter((x) => COURSE_DATA.quizTargets.includes(x.id));

    // 建立可點擊目標虛線框（不顯示正確答案文字）
    items.forEach((item) => {
      const box = document.createElement('div');
      box.className = 'annot-box always-outline';
      box.dataset.target = item.id;
      box.style.cssText = `top:${item.top}%;left:${item.left}%;width:${item.width}%;height:${item.height}%;`;
      const assigned = quizAssignments[item.id];
      if (assigned) {
        const tagObj = items.find((t) => t.id === assigned);
        box.classList.add('quiz-filled');
        box.innerHTML = `<span class="annot-label-tag">${escHtml(tagObj.label)}</span>`;
      }
      box.addEventListener('click', () => {
        if (selectedQuizTag) {
          // 清除舊位置若已放過該標籤
          Object.keys(quizAssignments).forEach((k) => {
            if (quizAssignments[k] === selectedQuizTag) delete quizAssignments[k];
          });
          quizAssignments[item.id] = selectedQuizTag;
          selectedQuizTag = null;
          renderQuizBoard();
          quizStatus.textContent = `已配對 ${Object.keys(quizAssignments).length} / ${items.length} 個區域`;
        } else if (quizAssignments[item.id]) {
          delete quizAssignments[item.id];
          renderQuizBoard();
          quizStatus.textContent = `已配對 ${Object.keys(quizAssignments).length} / ${items.length} 個區域`;
        } else {
          quizStatus.textContent = '請先點選右側一個名詞標籤！';
        }
      });
      quizFrame.appendChild(box);
    });

    // 打亂順序呈現名詞標籤（固定順序易閱讀）
    const tagOrder = ['picks', 'lead', 'headline', 'folio', 'ad', 'masthead', 'caption'];
    tagOrder.forEach((tid) => {
      const item = items.find((x) => x.id === tid);
      if (!item) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elem-btn';
      if (selectedQuizTag === tid) btn.classList.add('active');
      if (assignedTags.has(tid)) btn.classList.add('matched');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        selectedQuizTag = selectedQuizTag === tid ? null : tid;
        renderQuizBoard();
        if (selectedQuizTag) quizStatus.textContent = `已選「${item.label}」，請點左側報紙對應區域！`;
      });
      quizTagBtns.appendChild(btn);
    });
  }
  renderQuizBoard();

  $('#quizCheckBtn').addEventListener('click', () => {
    let right = 0;
    const items = COURSE_DATA.mdnElements.filter((x) => COURSE_DATA.quizTargets.includes(x.id));
    $$('.annot-box', quizFrame).forEach((box) => {
      const tid = box.dataset.target;
      const ans = quizAssignments[tid];
      box.classList.remove('quiz-correct', 'quiz-wrong');
      if (ans === tid) {
        box.classList.add('quiz-correct');
        right++;
      } else if (ans) {
        box.classList.add('quiz-wrong');
      }
    });
    quizStatus.style.color = right === items.length ? 'var(--green)' : 'var(--red)';
    quizStatus.textContent = right === items.length
      ? `🎉 全部答對！（${right} / ${items.length}）`
      : `答對 ${right} / ${items.length} 題，紅框處再調整看看！`;
  });

  $('#quizRevealBtn').addEventListener('click', () => {
    COURSE_DATA.quizTargets.forEach((id) => { quizAssignments[id] = id; });
    selectedQuizTag = null;
    renderQuizBoard();
    $$('.annot-box', quizFrame).forEach((box) => box.classList.add('quiz-correct'));
    quizStatus.style.color = 'var(--green)';
    quizStatus.textContent = '已揭曉全部正確位置！';
  });

  $('#quizResetBtn').addEventListener('click', () => {
    quizAssignments = {};
    selectedQuizTag = null;
    renderQuizBoard();
    quizStatus.style.color = 'var(--blue)';
    quizStatus.textContent = '';
  });

  // --- Slide 12：挑文提示開關 ---
  $$('.toggle-tip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.nextElementSibling;
      const isHidden = box.classList.toggle('hidden');
      btn.textContent = isHidden ? '💡 看選文提示' : '收合選文提示';
    });
  });

  // --- Slide 13：5W1H / 頭尾重點 / 手寫圖切換 ---
  $('#s13Toggle5w1h').addEventListener('click', (e) => {
    const on = $('#s13DigitalList').classList.toggle('show-5w1h');
    e.currentTarget.classList.toggle('active-toggle', on);
  });
  $('#s13ToggleHT').addEventListener('click', (e) => {
    const on = $('#s13DigitalList').classList.toggle('show-headtail');
    e.currentTarget.classList.toggle('active-toggle', on);
  });
  $('#s13ToggleScan').addEventListener('click', (e) => {
    const box = $('#s13ScanBox');
    const willShow = box.classList.contains('hidden');
    box.classList.toggle('hidden', !willShow);
    $('#s13DigitalList').classList.toggle('hidden', willShow);
    e.currentTarget.textContent = willShow ? '📄 回清晰數位文字' : '🖼 看原手寫摘要';
  });

  // --- Slide 14：主詞亮顯 / 手寫圖切換 ---
  $('#s14ToggleSubj').addEventListener('click', (e) => {
    const on = $('#s14Wrap').classList.toggle('show-subject');
    e.currentTarget.classList.toggle('active-toggle', on);
  });
  $('#s14ToggleScan').addEventListener('click', (e) => {
    const box = $('#s14ScanBox');
    const willShow = box.classList.contains('hidden');
    box.classList.toggle('hidden', !willShow);
    e.currentTarget.textContent = willShow ? '隱藏原手寫局部' : '🖼 看原手寫局部';
  });

  // --- 字數門檻 60 / 80 字聯動切換 ---
  $$('[data-toggle-wordgoal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wordGoal = wordGoal === 60 ? 80 : 60;
      $$('.word-goal-num').forEach((el) => { el.textContent = wordGoal; });
      showToast(`已切換字數門檻：每格 ${wordGoal} 字以上`, 'success');
    });
  });

  // --- Slide 16：學長姐範本賞析 ---
  let currentSample = 'tobacco';
  let s16Stance = false;
  let s16Logic = false;

  function renderSample() {
    const s = COURSE_DATA.samples[currentSample];
    const box = $('#s16Content');
    box.className = `${s16Stance ? 'show-stance' : ''} ${s16Logic ? 'show-logic' : ''}`;
    box.innerHTML = `
      <div style="font-size:0.95rem;font-weight:800;color:var(--ink-soft);margin-bottom:2px;">${escHtml(s.title)}</div>
      ${s.rows.map((r) => `
        <div class="scaffold-row" style="grid-template-columns:120px 1fr;">
          <div class="scaffold-stage ${r.cls}">${escHtml(r.stage)}</div>
          <div style="font-size:1.12rem;line-height:1.65;display:flex;align-items:center;"><div>${r.html}</div></div>
        </div>
      `).join('')}
    `;
  }
  $$('#s16Tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      $$('#s16Tabs .tab-btn').forEach((x) => x.classList.toggle('active', x === b));
      currentSample = b.dataset.sample;
      renderSample();
    });
  });
  $('#s16ToggleStance').addEventListener('click', (e) => {
    s16Stance = !s16Stance;
    e.currentTarget.classList.toggle('active-toggle', s16Stance);
    renderSample();
  });
  $('#s16ToggleLogic').addEventListener('click', (e) => {
    s16Logic = !s16Logic;
    e.currentTarget.classList.toggle('active-toggle', s16Logic);
    renderSample();
  });
  renderSample();

  // --- Slide 19：自檢清單 ---
  function updateChecklistScore() {
    const total = $$('#checklistGrid .check-item').length;
    const done = $$('#checklistGrid .check-item.checked').length;
    const el = $('#checklistScore');
    el.textContent = done === total
      ? `🎉 全部確認完畢！（${done} / ${total} 項）可以放心交卷囉！`
      : `已確認：${done} / ${total} 項`;
  }
  $$('#checklistGrid .check-item').forEach((item) => {
    item.addEventListener('click', () => {
      const checked = item.classList.toggle('checked');
      item.querySelector('.box').textContent = checked ? '✓' : '';
      updateChecklistScore();
    });
  });
  $('#resetChecklistBtn').addEventListener('click', () => {
    $$('#checklistGrid .check-item').forEach((it) => {
      it.classList.remove('checked');
      it.querySelector('.box').textContent = '';
    });
    updateChecklistScore();
  });

  // --- Slide 20：教室隨機抽號器 ---
  let picked = [];
  let rolling = false;
  function renderPicked() {
    $('#pickedChips').innerHTML = picked.map((n) => `<span class="picked-chip">${n} 號</span>`).join('');
  }
  $('#pickBtn').addEventListener('click', () => {
    if (rolling) return;
    const maxN = Math.max(2, Math.min(60, Number($('#pickerMax').value) || 30));
    const pool = [];
    for (let i = 1; i <= maxN; i++) if (!picked.includes(i)) pool.push(i);
    if (pool.length === 0) {
      showToast('全部座號都抽過囉！請按「重設名單」', 'error');
      return;
    }
    rolling = true;
    const disp = $('#pickerDisplay');
    disp.classList.add('rolling');
    let ticks = 0;
    const iv = setInterval(() => {
      disp.textContent = pool[Math.floor(Math.random() * pool.length)];
      ticks++;
      if (ticks >= 12) {
        clearInterval(iv);
        const winner = pool[Math.floor(Math.random() * pool.length)];
        disp.textContent = winner;
        disp.classList.remove('rolling');
        picked.push(winner);
        renderPicked();
        rolling = false;
      }
    }, 65);
  });
  $('#pickResetBtn').addEventListener('click', () => {
    picked = [];
    $('#pickerDisplay').textContent = '?';
    renderPicked();
  });

  // 初始顯示
  updateHud();
}

/* ==========================================================================
   第四部分：學生模式一（?mode=detective）— 升級版《版面偵探》
   ========================================================================== */
function initDetectiveMode() {
  document.title = '重慶國中 版面偵探｜媒體識讀闖關';
  const root = $('#studentApp');
  let phase = 'intro'; // intro | play | quiz | feedback | done
  let levelIdx = 0;
  let score = 0;

  function rankOf(sc) {
    if (sc >= 120) return { title: '金牌總編輯', emoji: '🏆', msg: '你已經具備專業新聞人的版面眼光！' };
    if (sc >= 95) return { title: '資深記者', emoji: '🎖️', msg: '你的觀察力非常敏銳，繼續保持！' };
    if (sc >= 60) return { title: '實習記者', emoji: '✍️', msg: '觀念很不錯，再細看圖說與導言會更強！' };
    return { title: '排版學徒', emoji: '📰', msg: '別灰心，多翻幾份報紙就能掌握訣竅！' };
  }

  function topBar() {
    return `
      <header class="student-topbar">
        <div class="brand">📰 重慶國中｜版面偵探</div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="student-score-pill">⭐ ${score} 分</span>
          <a href="./" class="btn btn-sm" style="background:#2d2720;color:#fff;border-color:#4b443b;text-decoration:none;">回簡報</a>
        </div>
      </header>
    `;
  }

  function mockNewspaper(activeTarget) {
    const cls = (id) => `mock-zone ${phase !== 'play' && activeTarget === id ? 'found' : ''}`;
    return `
      <div class="mock-paper">
        <div id="zone-masthead" class="${cls('zone-masthead')} mock-masthead" data-zone="zone-masthead">
          <div>
            <div class="name">重慶國中校園報</div>
            <div style="font-family:var(--font-sans);font-size:0.75rem;letter-spacing:0.16em;color:#5a5248;font-weight:700;">CHONGQING CAMPUS POST</div>
          </div>
          <div style="font-family:var(--font-sans);font-size:0.8rem;color:#7c7265;font-weight:700;">閱讀素養專刊</div>
        </div>

        <div id="zone-folio" class="${cls('zone-folio')} mock-folio" data-zone="zone-folio">
          <strong>本週特別號</strong>
          <span><span style="background:var(--red);color:#fff;padding:1px 7px;border-radius:3px;font-weight:800;">第 1 版</span> 頭版焦點</span>
        </div>

        <div id="zone-headline" class="${cls('zone-headline')} mock-headline" data-zone="zone-headline">
          <span style="display:inline-block;background:var(--ink);color:#fff;font-family:var(--font-sans);font-size:0.74rem;padding:2px 8px;font-weight:800;letter-spacing:0.1em;">獨家報導</span>
          <h1>AI 進入校園　翻轉未來學習新趨勢</h1>
          <h2>培養學生「提問力」與「資訊判讀力」成新世代關鍵能力</h2>
        </div>

        <div class="mock-grid">
          <div>
            <div id="zone-lead" class="${cls('zone-lead')} mock-lead" data-zone="zone-lead">
              【本報訊】隨著人工智慧技術飛速發展，教育現場正迎來新變革。教育部宣布推動數位素養計畫，強調培養學生「向 AI 提問」與「查證資訊真偽」的能力。專家指出，善用工具與獨立思考缺一不可。
            </div>
            <div class="mock-body-cols">
              <p style="margin:0;">第一線教師表示，AI 能加速資料整理，但也提醒學生避免過度依賴，仍須透過閱讀與討論鍛鍊表達能力。</p>
              <p style="margin:0;">面對網路假訊息與深偽影像，新課程將強化媒體識讀單元，讓同學學會分辨新聞事實、觀點與廣告。</p>
            </div>
          </div>
          <div>
            <div class="mock-photo">
              <span style="font-size:2.4rem;">📷</span>
              <span>新聞現場資料照片</span>
            </div>
            <div id="zone-caption" class="${cls('zone-caption')} mock-caption" data-zone="zone-caption">
              ▲ 重慶國中學生在課堂上運用數位載具查證新聞內容，學習如何辨識資訊來源的可靠性。
            </div>
          </div>
        </div>

        <div id="zone-ad" class="${cls('zone-ad')} mock-ad" data-zone="zone-ad">
          <span class="ad-tag">廣告</span>
          <div style="font-weight:900;font-size:1.15rem;color:var(--amber);">🚀 校園書展特賣會・限時 79 折</div>
          <div style="font-size:0.9rem;color:#5a5248;margin-top:2px;">精選青少年好書與科學雜誌，下課快來圖書館看看！</div>
        </div>
      </div>
    `;
  }

  function render() {
    if (phase === 'intro') {
      root.innerHTML = `${topBar()}
        <main class="student-main" style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 64px);">
          <div class="paper-card accent-red" style="max-width:620px;width:100%;text-align:center;padding:34px 28px;">
            <span class="lesson-badge l1">第 1 節 QR 實戰</span>
            <h1 style="font-family:var(--font-serif);font-size:2.4rem;margin:14px 0 8px;">版面偵探：媒體識讀挑戰</h1>
            <p style="font-size:1.12rem;line-height:1.7;color:var(--ink-muted);margin:0 0 24px;">
              化身一日小總編！在模擬報紙《重慶國中校園報》中找出 <strong>6 個核心版面區域</strong>並回答媒體識讀題，滿分 <strong>120 分</strong>！
            </p>
            <button type="button" class="btn btn-red" id="detStartBtn" style="font-size:1.2rem;padding:14px 32px;">開始實習任務 →</button>
          </div>
        </main>`;
      $('#detStartBtn').addEventListener('click', () => { phase = 'play'; render(); });
      return;
    }

    if (phase === 'done') {
      const r = rankOf(score);
      root.innerHTML = `${topBar()}
        <main class="student-main" style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 64px);">
          <div class="paper-card accent-amber" style="max-width:600px;width:100%;text-align:center;padding:34px 28px;">
            <div style="font-size:4rem;">${r.emoji}</div>
            <h2 style="font-family:var(--font-serif);font-size:2.2rem;margin:8px 0;">${r.title}</h2>
            <p style="font-size:1.1rem;color:var(--ink-muted);margin:0 0 18px;">${r.msg}</p>
            <div style="font-size:3rem;font-weight:900;color:var(--red);margin-bottom:22px;">${score} <span style="font-size:1.2rem;color:var(--ink-soft);">/ 120 分</span></div>
            <div class="toolbar-inline" style="justify-content:center;">
              <button type="button" class="btn btn-primary" id="detRetryBtn">↺ 重新挑戰</button>
              <a href="?mode=clinic" class="btn btn-blue" style="text-decoration:none;">前往第 2 節急診室 →</a>
            </div>
          </div>
        </main>`;
      $('#detRetryBtn').addEventListener('click', () => { levelIdx = 0; score = 0; phase = 'intro'; render(); });
      return;
    }

    const lv = COURSE_DATA.detectiveLevels[levelIdx];
    root.innerHTML = `${topBar()}
      <main class="student-main" style="display:flex;flex-direction:column;gap:16px;">
        <div class="paper-card accent-red" style="padding:14px 18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:1.12rem;color:var(--red);">${escHtml(lv.title)}</strong>
            <span style="font-size:0.9rem;font-weight:800;color:var(--ink-soft);">${levelIdx + 1} / ${COURSE_DATA.detectiveLevels.length}</span>
          </div>
          <div style="font-size:1.08rem;font-weight:700;">${escHtml(lv.instruction)}</div>
          <div style="height:6px;background:var(--bg-paper-deep);border-radius:99px;margin-top:10px;overflow:hidden;">
            <div style="height:100%;width:${(levelIdx / COURSE_DATA.detectiveLevels.length) * 100}%;background:var(--red);transition:width 0.3s;"></div>
          </div>
        </div>

        ${mockNewspaper(lv.targetId)}

        ${phase === 'quiz' ? `
          <div class="modal-backdrop" id="detQuizModal">
            <div class="modal-card" style="max-width:580px;">
              <span class="lesson-badge l1">編輯思維加碼題（+10 分）</span>
              <h3 style="font-family:var(--font-serif);font-size:1.35rem;margin:12px 0 16px;line-height:1.5;">${escHtml(lv.quiz.q)}</h3>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${lv.quiz.options.map((op, idx) => `
                  <button type="button" class="quiz-option" data-ok="${op.ok ? '1' : '0'}">
                    <span class="letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${escHtml(op.text)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        ` : ''}

        ${phase === 'feedback' ? `
          <div class="paper-card accent-green" style="display:flex;flex-direction:column;gap:10px;">
            <strong style="color:var(--green);font-size:1.2rem;">✔ 過關重點整理</strong>
            <div style="font-size:1.06rem;line-height:1.6;">${escHtml(lv.desc)}</div>
            <button type="button" class="btn btn-green" id="detNextBtn" style="align-self:flex-end;">
              ${levelIdx < COURSE_DATA.detectiveLevels.length - 1 ? '下一關 →' : '查看結業證書 🏆'}
            </button>
          </div>
        ` : ''}
      </main>`;

    if (phase === 'play') {
      $$('[data-zone]', root).forEach((z) => {
        z.addEventListener('click', () => {
          if (z.dataset.zone === lv.targetId) {
            score += 10;
            showToast('🎯 找對了！+10 分', 'success');
            phase = 'quiz';
            render();
          } else {
            score = Math.max(0, score - 2);
            showToast('找錯區域囉，再試一次！（-2 分）', 'error');
            render();
          }
        });
      });
    } else if (phase === 'quiz') {
      $$('#detQuizModal .quiz-option', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.ok === '1') {
            score += 10;
            btn.classList.add('correct');
            showToast('💡 觀念正確！+10 分', 'success');
            setTimeout(() => { phase = 'feedback'; render(); }, 450);
          } else {
            score = Math.max(0, score - 5);
            btn.classList.add('wrong');
            btn.disabled = true;
            showToast('再想一下喔！（-5 分）', 'error');
            $('.student-score-pill').textContent = `⭐ ${score} 分`;
          }
        });
      });
    } else if (phase === 'feedback') {
      $('#detNextBtn').addEventListener('click', () => {
        if (levelIdx < COURSE_DATA.detectiveLevels.length - 1) {
          levelIdx++;
          phase = 'play';
        } else {
          phase = 'done';
        }
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  render();
}

/* ==========================================================================
   第五部分：學生模式二（?mode=clinic）— 《摘要與觀點急診室》
   ========================================================================== */
function initClinicMode() {
  document.title = '重慶國中 摘要與觀點急診室｜讀報闖關';
  const root = $('#studentApp');
  let phase = 'intro'; // intro | play | done
  let idx = 0;
  let score = 0;
  let answered = false;
  let firstTryCorrect = 0;
  let hadWrongThisQ = false;

  function topBar() {
    return `
      <header class="student-topbar">
        <div class="brand">🩺 重慶國中｜摘要與觀點急診室</div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="student-score-pill">⭐ ${score} 分</span>
          <a href="./" class="btn btn-sm" style="background:#2d2720;color:#fff;border-color:#4b443b;text-decoration:none;">回簡報</a>
        </div>
      </header>
    `;
  }

  function render() {
    if (phase === 'intro') {
      root.innerHTML = `${topBar()}
        <main class="student-main" style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 64px);">
          <div class="paper-card accent-blue" style="max-width:640px;width:100%;text-align:center;padding:34px 28px;">
            <span class="lesson-badge l2">第 2 節 QR 排雷任務</span>
            <h1 style="font-family:var(--font-serif);font-size:2.3rem;margin:14px 0 8px;">摘要與觀點急診室</h1>
            <p style="font-size:1.12rem;line-height:1.7;color:var(--ink-muted);margin:0 0 24px;">
              動筆寫學習單前，先來當 6 分鐘主治醫師！幫忙診斷 <strong>6 道最常見的新聞摘要與觀點錯誤</strong>（主詞、5W1H、頭尾段、因果邏輯、批判思考、層次判斷）。
            </p>
            <button type="button" class="btn btn-blue" id="clStartBtn" style="font-size:1.2rem;padding:14px 32px;">開始問診 →</button>
          </div>
        </main>`;
      $('#clStartBtn').addEventListener('click', () => { phase = 'play'; render(); });
      return;
    }

    if (phase === 'done') {
      const title = score >= 110 ? '讀報思辨總編輯' : score >= 80 ? '主治編輯醫師' : '實習診斷員';
      root.innerHTML = `${topBar()}
        <main class="student-main" style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 64px);">
          <div class="paper-card accent-green" style="max-width:620px;width:100%;text-align:center;padding:32px 26px;">
            <div style="font-size:3.6rem;">🩺✨</div>
            <h2 style="font-family:var(--font-serif);font-size:2.1rem;margin:6px 0;">${title}</h2>
            <div style="font-size:2.8rem;font-weight:900;color:var(--blue);margin:8px 0;">${score} <span style="font-size:1.15rem;color:var(--ink-soft);">/ 120 分</span></div>
            <div style="font-size:1rem;color:var(--ink-muted);margin-bottom:18px;">一次答對：${firstTryCorrect} / 6 題</div>
            <div class="paper-card" style="text-align:left;background:var(--amber-soft);border-color:#f59e0b;margin-bottom:20px;">
              <strong>📝 動筆寫學習單前 3 大提醒：</strong>
              <ol style="margin:8px 0 0;padding-left:20px;line-height:1.7;">
                <li>摘要第 1 點寫 <strong>5W1H</strong>，第 4 點寫<strong>影響與結果</strong>。</li>
                <li>每一句摘要都要檢查有沒有<strong>「主詞」</strong>。</li>
                <li>四格觀點都要寫出<strong>「因為……（所以……）」</strong>，批判有理不罵人！</li>
              </ol>
            </div>
            <div class="toolbar-inline" style="justify-content:center;">
              <button type="button" class="btn btn-primary" id="clRetryBtn">↺ 重新問診</button>
              <a href="?mode=detective" class="btn btn-red" style="text-decoration:none;">回第 1 節《版面偵探》</a>
            </div>
          </div>
        </main>`;
      $('#clRetryBtn').addEventListener('click', () => {
        idx = 0; score = 0; firstTryCorrect = 0; answered = false; hadWrongThisQ = false; phase = 'intro'; render();
      });
      return;
    }

    const q = COURSE_DATA.clinicLevels[idx];
    root.innerHTML = `${topBar()}
      <main class="student-main" style="max-width:780px;display:flex;flex-direction:column;gap:16px;">
        <div class="paper-card accent-blue" style="padding:20px 24px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="lesson-badge l2">${escHtml(q.tag)}</span>
            <span style="font-size:0.92rem;font-weight:800;color:var(--ink-soft);">病歷 ${idx + 1} / ${COURSE_DATA.clinicLevels.length}</span>
          </div>
          <div style="height:6px;background:var(--bg-paper-deep);border-radius:99px;margin-bottom:14px;overflow:hidden;">
            <div style="height:100%;width:${(idx / COURSE_DATA.clinicLevels.length) * 100}%;background:var(--blue);"></div>
          </div>
          <h2 style="font-family:var(--font-serif);font-size:1.45rem;margin:0 0 12px;line-height:1.45;">${escHtml(q.q)}</h2>
          ${q.snippet ? `<div style="background:var(--surface-alt);border-left:5px solid var(--amber);padding:12px 16px;border-radius:6px;font-size:1.05rem;line-height:1.6;margin-bottom:14px;">${escHtml(q.snippet)}</div>` : ''}
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${q.options.map((op, i) => `
              <button type="button" class="quiz-option" data-ok="${op.ok ? '1' : '0'}">
                <span class="letter">${String.fromCharCode(65 + i)}</span>
                <span>${escHtml(op.text)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div id="clFeedback" class="hidden paper-card accent-green" style="display:flex;flex-direction:column;gap:10px;">
          <strong style="color:var(--green);font-size:1.15rem;">✔ 診斷解析</strong>
          <div style="font-size:1.06rem;line-height:1.6;">${escHtml(q.explain)}</div>
          <button type="button" class="btn btn-green" id="clNextBtn" style="align-self:flex-end;">
            ${idx < COURSE_DATA.clinicLevels.length - 1 ? '下一位病歷 →' : '看結業診斷結果 🏆'}
          </button>
        </div>
      </main>`;

    $$('.quiz-option', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        if (btn.dataset.ok === '1') {
          answered = true;
          btn.classList.add('correct');
          if (!hadWrongThisQ) firstTryCorrect++;
          score += hadWrongThisQ ? 12 : 20;
          $('.student-score-pill').textContent = `⭐ ${score} 分`;
          $('#clFeedback').classList.remove('hidden');
          showToast('診斷正確！', 'success');
          $$('.quiz-option', root).forEach((b) => { b.disabled = true; });
          $('#clNextBtn').addEventListener('click', () => {
            if (idx < COURSE_DATA.clinicLevels.length - 1) {
              idx++;
              answered = false;
              hadWrongThisQ = false;
            } else {
              phase = 'done';
            }
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        } else {
          hadWrongThisQ = true;
          btn.classList.add('wrong');
          btn.disabled = true;
          showToast('再檢查一下線索喔！', 'error');
        }
      });
    });
  }

  render();
}
