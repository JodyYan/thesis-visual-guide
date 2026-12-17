// Structured educational content for thesis-visual-guide (strictly aligned with rev2.6 final thesis)
window.GUIDE_CONTENT = {
  tags: [
    "全部",
    "零基礎入門",
    "架構與隔離",
    "公式與模擬",
    "8 張高清圖解",
    "實證數據表",
    "深度診斷",
    "口試防禦QA",
  ],

  aliases: {
    "偷懶": ["Lazy Class", "26.1%", "23.9%", "82.4%"],
    "軟門檻": ["元件（S）", "回退", "0.1389", "S-E1", "S-BR", "純葉過擬合"],
    "回退": ["0.1389", "0.1705", "Con-TPE", "λ=0.25", "FreeTSA"],
    "防作弊": ["EvaluationVault", "4,898", "負向標籤洗牌", "8/8"],
    "公證": ["FreeTSA", "RFC 3161", "協定鎖定"],
    "除錯": ["1f67169", "models.py", "FANOUT", "NOF", "階梯式 AP"],
    "梯形": ["梯形膨脹", "AUC-PRC", "階梯式 AP", "Davis", "0.1817"],
    "反正規化": ["Min-Max", "3.33e-16", "jclouds", "jena", "tomee", "commonsemail", "commonsdbcp"],
    "帕雷托": ["B-AP", "支配", "不主張", "耗時"],
    "敏感度": ["C-paper", "C-fullpool", "Bounds-[1%, 20%]", "Seed 11"],
    "工作量": ["Recall@20% LOC", "0.1631", "0.1500", "權衡"],
    "稽核": ["Gate T0–T9", "Colab", "verification_bundle.zip", "31 篇"],
  },

  // 11 Code Smells (Appendix A, strictly aligned with rev2.6 R2.6-2 note)
  smells: [
    { name: "Large Class（巨大類別）", norm: "LOCClass_zscore > T0", analogy: "程式碼行數過長的龐大類別，承擔過多職責。" },
    { name: "Refused Bequest（拒絕繼承）", norm: "OverrideRatio > T1", analogy: "子類別繼承父類別卻覆寫過高比例方法，像繼承家業卻幾乎全改掉。" },
    { name: "Lazy Class（偷懶類別）", norm: "LOCClass_zscore < T2", analogy: "行數過少的空殼類別。無約束 TPE 會把 T2 拉高致 82.4%/79.7% 常駐觸發，Con-TPE 約束後壓降至 26.1%/23.9%。" },
    { name: "God Class（上帝類別）", norm: "LOCClass_zscore > T3 AND TCC_zscore < T4", analogy: "行數超長且緊密內聚比（TCC）低，什麼都管但內部鬆散。" },
    { name: "Multifaceted Abstraction（多面抽象）", norm: "LCOM > T5 AND NOF > T6 AND NOM > T7", analogy: "缺乏內聚力且同時擁有過多欄位與方法，承擔多種不相關職責。" },
    { name: "Hub-Like Modularization（樞紐模組）", norm: "FANIN_zscore > T8 AND FANOUT_zscore > T9", analogy: "像交通打結的圓環，被大量呼叫也大量呼叫他人（上游 models.py:L28 曾誤寫 FANOUT <，已修正為 >）。" },
    { name: "Deep Hierarchy（過深繼承）", norm: "DIT_zscore > T10", analogy: "繼承樹過深，改動父層容易波及多層子類別。" },
    { name: "Swiss Army Knife（瑞士刀介面）", norm: "IsAbstract == 1 AND IMDC_zscore > T11", analogy: "抽象介面宣告過多方法，職責過載。" },
    { name: "Unnecessary Abstraction（不必要抽象）", norm: "NOPM_bool == 1 AND NOF_zscore > T12", analogy: "無公開方法卻含大量欄位（上游 models.py:L30 曾誤指 FANIN 索引 6，已修為 NOF 索引 4；比較方向 > 依上游程式與資料集對齊，與原論文 [1] 表 1 印刷互易）。" },
    { name: "Broken Modularization（破碎模組化）", norm: "NOPM_bool == 1 AND NOF_zscore < T13", analogy: "無公開方法且欄位稀少，資料與操作被拆散（同樣修復 NOF 索引 4；比較方向 < 依上游程式與資料集對齊，與原論文 [1] 表 1 印刷互易）。" },
    { name: "Class Data Should Be Private（公開欄位暴露）", norm: "PublicFieldCount_zscore > T14", analogy: "直接公開內部欄位，破壞封裝原則。" },
  ],

  // 9 Core + 1 NN + 3 Sensitivity Strategies (Table 3-2)
  strategies: [
    { group: "唯讀基線", code: "A", track: "WPDP / CPDP", type: "全域固定硬門檻", obj: "無", reg: "無", desc: "文獻固定專家門檻（0 次試驗，直接沿用資料集預先計算氣味欄位，唯讀複用）。" },
    { group: "唯讀基線", code: "B", track: "WPDP / CPDP", type: "硬門檻 TPE", obj: "梯形 AUC-PRC", reg: "無", desc: "既有未約束單種子 50 次 TPE 基線（唯讀複用）。Lazy Class 觸發率高達 82.4% / 79.7%。" },
    { group: "唯讀基線", code: "C", track: "WPDP / CPDP", type: "動態神經門檻", obj: "驗證梯形＋分類", reg: "無", desc: "2-1-1 層、256 維、bs=256（層數與原論文刊出版本 [1] 一致；CPDP-C 為本研究延伸實作）。" },
    { group: "逐步消融", code: "B-AP", track: "WPDP / CPDP", type: "硬門檻 (+O)", obj: "無插值階梯式 AP", reg: "無", desc: "將內層目標換成階梯式 AP（單種子 50 次）。AP 躍升最大，但 Lazy Class 仍達 86.0% / 83.3%。" },
    { group: "逐步消融", code: "B-R", track: "WPDP / CPDP", type: "硬門檻 (+O+R)", obj: "階梯式 AP", reg: "[0.5%, 30%], λ=0.25", desc: "加上觸發率約束 R，立即將 Lazy Class 壓降至 24.5% / 21.9%，但純 AP 略為回落。" },
    { group: "軟化消融", code: "S-E1", track: "WPDP / CPDP", type: "軟門檻 (c=0.25)", obj: "無（Q80/Q20）", reg: "無", desc: "保留開發集最佳溫度尺度 c*=0.25 的零搜尋軟化對照；在無剪枝 CART 上出現嚴重梯形膨脹。" },
    { group: "軟化消融", code: "S-BR", track: "WPDP / CPDP", type: "軟門檻 (c=0.25)", obj: "階梯式 AP", reg: "[0.5%, 30%], λ=0.25", desc: "軟化版 + O + R；於 78 確認測試專案再次大幅落後 B-R（WPDP -0.0567、CPDP -0.0443），印證回退決策。" },
    { group: "定稿主方法", code: "Con-TPE (Ours)", track: "WPDP / CPDP", type: "硬門檻回退 (R+O+E)", obj: "階梯式 AP", reg: "[0.5%, 30%], λ=0.25", desc: "經 20 開發集預先回退鎖定 λ=0.25，疊加預先固定 K=3 獨立種子中位集成（各 50 次）。H1–H4 4/4 成立！" },
    { group: "對等算力", code: "Ours-150", track: "WPDP / CPDP", type: "硬門檻 (R+O，無集成)", obj: "階梯式 AP", reg: "[0.5%, 30%], λ=0.25", desc: "單種子 150 次長搜尋控制組，檢驗「3×50 中位集成」vs「1×150 單軌跡搜尋」之效率與穩定度。" },
    { group: "輔助分類器", code: "Ours-NN", track: "WPDP-NN", type: "沿用 Con-TPE 門檻", obj: "階梯式 AP", reg: "[0.5%, 30%], λ=0.25", desc: "接上單隱藏層 256 神經元 NN 分類器（bs=256、早停 20）。AP 0.1903 > C-NN 0.1813（雙尾 p_holm=0.0891）。" },
    { group: "Seed 11 敏感度", code: "C-paper", track: "WPDP / CPDP", type: "大批量加深神經", obj: "2-2-2 層, bs=8192", reg: "無", desc: "採原論文批量 8192 並加深為 2-2-2 層；AP 反全面低於基線 C 且耗時更慢。" },
    { group: "Seed 11 敏感度", code: "C-fullpool", track: "CPDP 0%", type: "全量未抽樣來源", obj: "2-1-1 層, bs=8192", reg: "無", desc: "取消 5,000 列 MiniBatchKMeans 抽樣；AP 僅微升 +0.0020 仍輸 Con-TPE，耗時暴增至 798.28 s/折。" },
    { group: "Seed 11 敏感度", code: "Bounds-[1%, 20%]", track: "WPDP / CPDP", type: "收緊觸發區間", obj: "階梯式 AP", reg: "[1%, 20%], λ=0.25", desc: "測試更窄觸發區間；WPDP 仍優於 C，但 CPDP 降至 0.1597，顯示過緊約束折損跨專案遷移。" },
  ],

  // All 8 Official rev2.6 300 DPI Figures
  figures: [
    {
      id: "fig-1-1", file: "fig_1_1_litesoft_architecture.png", num: "圖 1-1",
      title: "LiteSoft-TPE 四元件架構、20/78 隔離協定與預先回退至 Con-TPE (Ours) 流程圖",
      tags: ["8 張高清圖解", "架構與隔離"],
      elements: [
        ["四元件設計", "S（IQR 自適應軟門檻）、R（[0.5%, 30%] 觸發率約束）、O（無插值階梯式 AP 內層目標）、E（同折 K=3 中位集成）。"],
        ["20/78 隔離與兩次 FreeTSA", "開發集 20 專案以單種子 K=1 掃描 12 組候選，因軟版雙軌均 AP (0.1389) < 硬版 (0.1705)，自動回退鎖定 λ=0.25，再疊加預先固定 K=3 構成 Con-TPE (Ours)。"],
        ["稽核閉環", "Gate T0–T9 自動化檢核與 6 本 Colab 重算與一致性驗證筆記本。"],
      ],
      highlights: "清楚區分探索框架 LiteSoft-TPE（S+R+O+E）與回退後定稿主方法 Con-TPE / Ours（硬門檻 R+O+E），展現「預設準則不事後挑結果」的研究紀律。",
      script: "這張總覽圖交代了我們整個方法的來龍去脈：原本探索四個元件，但在獨立的 20 個開發專案上嚴格依事前鎖定的規則比完後，發現軟門檻在無剪枝 CART 上會退化，於是誠實回退到硬門檻約束搭配 K=3 中位集成（Con-TPE），並在獨立的 78 個確認專案上做最終檢定。",
      qa: "Q：為什麼論文標題寫輕量約束門檻最佳化、內文卻有 LiteSoft-TPE 與 Con-TPE 兩個名字？ A：LiteSoft-TPE 是最初含軟化探索的四元件框架名；因為開發集回退捨棄了 Soft 元件，為免誤導讀者，定稿主方法改稱為 Con-TPE（Constrained TPE，表格代號 Ours）。",
    },
    {
      id: "fig-3-1", file: "fig_3_1_upstream_audit_and_guard.png", num: "圖 3-1",
      title: "上游提交 1f67169 原始碼三項修復對照暨兩階段 EvaluationVault 防洩漏流程圖",
      tags: ["8 張高清圖解", "架構與隔離"],
      elements: [
        ["上游三項修復", "(1) models.py:L28 Hub-Like FANOUT <→>；(2) models.py:L30 UA/BM 索引 6 (FANIN) → 4 (NOF)；(3) 統一全策略採無插值階梯式 AP 為主指標。"],
        ["EvaluationVault 執行期守衛", "用 inspect.stack() 限制只有最終計分模組可唯一一次解鎖 v5 真實標籤；全實驗累計 4,898 次合法解鎖、0 次未授權存取。"],
        ["負向標籤洗牌壓力測試", "將封存標籤洗牌重跑 4 案例 × 2 項雜湊（門檻＋預測機率），8/8 位元組完全一致。"],
      ],
      highlights: "把「防洩漏」從口頭宣稱變成程式碼執行期硬性阻斷，並同時修正上游公開程式的三項實作缺陷。",
      script: "在跑任何新實驗前，我們先對上游開源程式碼做了逐行稽核，抓出兩個規則錯誤和一個評估指標不對稱問題；接著把所有測試標籤鎖進 EvaluationVault 容器，確保模型訓練與調參全程零接觸測試答案。",
      qa: "Q：4,898 次授權是怎麼算出來的？ A：開發階段 480 次（嚴格限於 20 個開發專案）＋ 正式階段 4,410 次 ＋ 負向洗牌壓力測試 8 次 ＝ 4,898 次，未授權次數為 0。",
    },
    {
      id: "fig-4-1", file: "fig_4_1_confirmatory_h1_h4_forest.png", num: "圖 4-1",
      title: "確認性主假說族（H1–H4）與關鍵探索性配對差森林圖（n = 78 與 n = 98 並列）",
      tags: ["8 張高清圖解", "實證數據表"],
      elements: [
        ["上圖（確認性 H1–H4）", "WPDP Ours−C (+0.0105)、CPDP Ours−C (+0.0110)、WPDP Ours−A (+0.0183)、CPDP Ours−A (+0.0109)，四條 95% 拔靴信賴區間下界皆嚴格大於 0。"],
        ["下圖（探索性對照）", "涵蓋相對舊 B、B-AP、S-BR、Ours-150 與 NN 層比較，並列呈現 n=78 與全量 n=98 的一致方向。"],
      ],
      highlights: "H1–H4 四項確認性主假說全數成立（p_holm 介於 3.04e-05 至 0.0036），同時誠實揭露相對未約束 B-AP 與舊 B 的差距。",
      script: "這張森林圖是本論文最核心的確認性證據：在從未參與調參的 78 個確認專案上，Con-TPE 無論在專案內還是跨專案冷啟動，都顯著優於神經網路基準 C 與固定門檻 A，四條信賴區間全數落在零線右側。",
      qa: "Q：為什麼統計顯著但 Cliff's δ 只有 +0.039 到 +0.065？ A：因為 78 個 Apache 專案彼此的基礎缺陷率落差極大，無配對邊際分布高度重疊；若看對應配對設計的等級雙列相關 r，則達 +0.350 至 +0.564（逐專案勝率 60.3%–71.8%）。",
    },
    {
      id: "fig-4-2", file: "fig_4_2_pareto_wpdp_cpdp.png", num: "圖 4-2",
      title: "WPDP 與 CPDP 0% 雙場景階梯式 AP（n = 78）對單核心實測耗時散布圖（含非支配前緣）",
      tags: ["8 張高清圖解", "實證數據表"],
      elements: [
        ["左圖（WPDP-DT）", "Con-TPE 達 AP 0.1860、單專案 9.77 s，比神經網路 C（0.1755、12.07 s）同時更準且快 1.24×。"],
        ["右圖（CPDP 0%）", "Con-TPE 達 AP 0.1732、單專案均攤 0.75 s（單折搜尋 5.93 s），比 CPDP-C（0.1621、均攤 1.99 s）快 2.65×（搜尋快 3.11×）。"],
        ["誠實前緣揭露", "未約束 B-AP 在 AP–耗時平面上支配 Con-TPE，但伴隨 86.0% / 83.3% 的 Lazy Class 嚴重退化。"],
      ],
      highlights: "不誇大宣稱帕雷托最優，而是清楚交代「相對神經網路 C 同時更準更快」與「相對未約束 B-AP 用微幅 AP 換取規則可讀性與非退化」。",
      script: "把精準度跟單核心耗時畫在同一個平面上，可以看到 Con-TPE 在雙軌都穩穩壓過神經網路 C（左上角更好）；同時我們也誠實畫出未約束 B-AP 位於前緣上，但它在下一張診斷圖裡有高達八成以上的 Lazy Class 退化。",
      qa: "Q：CPDP 的 2.65× 加速有沒有佔既有基線的便宜？ A：反而是對我們保守的估計——既有基線的均攤耗時紀錄並未計入來源池壓縮時間，而 Con-TPE 的 0.75 s 已把壓縮、搜尋、氣味轉換全部算進去。",
    },
    {
      id: "fig-4-3", file: "fig_4_3_ablation_ladder.png", num: "圖 4-3",
      title: "LiteSoft-TPE 逐步元件消融階梯與基線對照圖（n = 78，主指標 AP 含拔靴信賴區間）",
      tags: ["8 張高清圖解", "實證數據表"],
      elements: [
        ["步驟一（+O：B→B-AP）", "WPDP +0.0130、CPDP +0.0072，為消融階梯中 AP 增幅最大的一步（註：亦含種子派生差異）。"],
        ["步驟二（+R：B-AP→B-R）", "加入觸發約束後 AP 回落 -0.0095 / -0.0144，量化「可解釋性約束的真實代價」。"],
        ["步驟三（+S：B-R→S-BR）", "軟化在 78 測試專案重挫 -0.0567 / -0.0443，驗證開發集回退決策完全正確。"],
        ["步驟四（+E：B-R→Ours）", "CPDP 顯著補回 +0.0102（補回約七成約束代價），且比對等預算 Ours-150 更穩、更快。"],
      ],
      highlights: "四個元件各自扮演的角色一目了然：O 提效、R 治退化、S 經實證淘汰、E 補回跨專案泛化並壓低變異。",
      script: "這張階梯圖拆解了每個元件的功勞與代價：換成無插值 AP 帶來最大增幅；加約束會有代價但換來正常氣味規則；軟化確實重摔；最後靠 K=3 中位集成在跨專案把大約七成的約束代價補回來。",
      qa: "Q：為什麼不直接跑單一種子 150 次（Ours-150）？ A：在 CPDP 上 Con-TPE (3×50) 的 AP 比 Ours-150 高 +0.0061，耗時更少，且跨種子門檻變異（SD）低了 34.6%–42.2%，顯示「分散探索取中位」優於單一長搜尋。",
    },
    {
      id: "fig-4-4", file: "fig_4_4_trigger_rates_and_lazy.png", num: "圖 4-4",
      title: "十一項程式碼氣味 v5 觸發率熱圖暨 Lazy Class 退化抑制與排除 Lazy Class 後之全零向量率對照圖",
      tags: ["8 張高清圖解", "深度診斷"],
      elements: [
        ["Lazy Class 退化壓制", "無約束 B（82.4% / 79.7%）、B-AP（86.0% / 83.3%）與神經網路 C（62.4% / 69.1%）皆嚴重常駐觸發；Con-TPE 壓降至 26.1% / 23.9%。"],
        ["全零向量率雙口徑", "並列「含 Lazy」與「排除 Lazy 後其餘十項結構氣味」的全零率，避免被常駐 Lazy Class 掩蓋真實稀疏度。"],
      ],
      highlights: "證明單靠換評估指標（O）無法根治 Lazy Class 退化，唯有觸發率約束（R）才能恢復合理的氣味語意。",
      script: "深度診斷一揭開了無約束優化的盲點：B、B-AP 甚至神經網路 C 為了湊分數，把超過六成到八成六的類別都標成 Lazy Class，規則完全失去意義；加入區間約束後，Con-TPE 把它穩定壓回到兩成多。",
      qa: "Q：Con-TPE 排除 Lazy 後全零率是 65.8% / 67.4%，比 B 和 C 高，這樣好嗎？ A：在真實軟體中，本來就只有少數類別具有結構性程式碼氣味；固定專家門檻 A 的排除 Lazy 全零率高達 80.9%，Con-TPE 介於 A 與過度觸發的 C 之間，維持了合理的告警密度。",
    },
    {
      id: "fig-4-5", file: "fig_4_5_stability_icc1.png", num: "圖 4-5",
      title: "CPDP 跨折目標端百分位 ICC(1) 與 WPDP 跨種子目標端百分位標準差診斷圖",
      tags: ["8 張高清圖解", "深度診斷"],
      elements: [
        ["WPDP 跨種子 SD", "由 B 的 11.55 與 C 的 23.88 個百分點壓低至 Con-TPE 的 7.11（較 B 降 38.4%、較 Ours-150 降 34.6%），平均 ICC(1) = +0.251（13/15 為正）。"],
        ["CPDP 跨種子 / 跨折 SD", "跨種子 SD 降至 5.90（較 B 降 41.8%）、跨折 SD 驟降至 4.44（B 為 13.38、C 為 27.47）。"],
        ["CPDP 負 ICC(1) 解釋", "因 10 折共享約九成來源專案，當跨折變異（4.44）被壓到小於折內跨種子變異（5.90）時，數學上 MS_B < MS_W 導致 ICC(1) = -0.157。"],
      ],
      highlights: "誠實區分「壓縮百分位離散度」與「高 ICC(1) 絕對常數」，絕不對負 ICC(1) 避而不談。",
      script: "這張圖檢驗學出來的門檻穩不穩定。K=3 中位集成讓跨種子百分位標準差大幅下降約四成，跨折標準差更降到 4.44 個百分點；同時我們也如實解釋為什麼 CPDP 的 ICC(1) 會是負值。",
      qa: "Q：ICC(1) 只有 +0.251 甚至負值，還能說門檻穩定嗎？ A：我們在論文第 4.6 節明確限定主張：不將單一門檻宣稱為高信度固定常數，而是準確表述為「顯著壓縮跨種子與跨折百分位變異幅度的輕量集成門檻」。",
    },
    {
      id: "fig-4-6", file: "fig_4_6_pr_discreteness_v2.png", num: "圖 4-6",
      title: "各策略預測機率離散度、PR 曲線梯形膨脹落差與雙口徑指標分歧診斷圖",
      tags: ["8 張高清圖解", "深度診斷"],
      elements: [
        ["負相關實證", "橫跨 3,822 筆 WPDP 與 2,646 筆 CPDP 運行，不重複機率數與梯形膨脹落差呈 Spearman 負相關（ρ = -0.448 / -0.570）。"],
        ["軟門檻假象", "S-E1 在無剪枝 CART 上平均僅輸出 4.1（WPDP）與 2.1（CPDP）個不重複機率，造成 +0.1817 / +0.1452 的驚人梯形膨脹假象！"],
        ["Con-TPE 表現", "雙軌梯形膨脹落差（+0.0392 / +0.0338）均為表列決策樹／CPDP 策略最低。"],
      ],
      highlights: "用實證數據完整解釋為何上游混用梯形 AUC-PRC 會嚴重扭曲排名，甚至讓真實 AP 墊底的軟門檻在梯形面積下看似第一名。",
      script: "這張圖是最有戲劇性的診斷：如果沿用上游的梯形 AUC-PRC，真實 AP 墊底的 S-E1 竟然會因為只輸出 2 到 4 種極端機率、在 PR 曲線上拉出大片假三角形面積，反而表面上衝到第一名；這也是為什麼必須全面改用無插值階梯式 AP。",
      qa: "Q：Spearman ρ 有做顯著性 p 值檢定嗎？ A：因為各運行跨種子與跨策略屬於重複測量、彼此非獨立，我們刻意不報告誤導性的 p 值，僅以描述性相關係數呈現場景趨勢。",
    },
  ],

  glossary: [
    { term: "LiteSoft-TPE vs. Con-TPE (Ours)", cat: "方法命名", def: "LiteSoft-TPE 是包含 S（軟化）、R（約束）、O（階梯 AP）、E（中位集成）的四元件探索框架；因開發集回退捨棄 S，定稿主方法命名為 Con-TPE（硬門檻 R+O+E），程式碼與表格代號為 Ours。" },
    { term: "無插值階梯式 AP", cat: "評估指標", def: "Average Precision，依召回率階躍高度加權精確率（式 3-5），不在相鄰點之間畫斜線插值，可避免決策樹少量離散機率造成的梯形樂觀膨脹。" },
    { term: "梯形膨脹落差 (Δ_inflate)", cat: "評估指標", def: "梯形面積 AUC-PRC 減去無插值階梯式 AP 的差值。當模型僅輸出 2–4 個極端機率（如 S-E1）時，膨脹可高達 +0.1452 至 +0.1817。" },
    { term: "20/78 隔離協定與協定鎖定", cat: "防洩漏", def: "以 SHA-256(專案名 + 'nchu-dev') 確定性切分 20 開發／78 確認測試專案，並以兩次 FreeTSA RFC 3161 時間戳鎖定開發前與正式前組態（定位為 Protocol Lock，非臨床盲測預註冊）。" },
    { term: "EvaluationVault", cat: "防洩漏", def: "封裝 v5 真實測試標籤的執行期容器，以 Python inspect.stack() 驗證僅計分模組可唯一一次解鎖；全實驗累計 4,898 次合法解鎖、0 次未授權存取。" },
    { term: "負向標籤洗牌壓力測試", cat: "防洩漏", def: "將測試標籤隨機洗牌重跑管線，抽樣 4 案例（WPDP 2 案、CPDP 2 折）× 2 項雜湊（門檻＋預測機率），8/8 位元組一致，佐證測試標籤未隱性回流。" },
    { term: "Recall@20% LOC", cat: "工作量指標", def: "依風險機率由高到低（同分先看較短類別）累計審查前 20% 程式碼行數所能抓到的缺陷比例。Con-TPE 在此指標低於神經網路 C，為論文誠實揭露之實務權衡。" },
    { term: "配對等級雙列相關 r vs. Cliff's δ", cat: "統計檢定", def: "r 為對應配對 Wilcoxon 設計的效應量（H1–H4 為 +0.350 至 +0.564）；Cliff's δ 為非配對邊際分布重疊量（+0.039 至 +0.065，微弱量級），兩者並列避免過度詮釋。" },
    { term: "Min-Max 實體反正規化", cat: "可讀規則", def: "驗證資料集雖以 _zscore 命名，實為同版本 Min-Max 線性正規化（最大重建誤差 3.33e-16），可透過式 3-8 精確還原為真實 CLOC、NOF、NOM、FANOUT 門檻。" },
    { term: "Gate T0–T9", cat: "可重現稽核", def: "涵蓋 845 檔唯讀雜湊（T0）、兩次 FreeTSA（T1）、4,898 次防洩漏與洗牌（T2）、59/59 AST 參數（T3）、統計檢定（T4）、31 篇 HTTP-200 文獻（T5）、0 字面數違規（T6）、8 圖與 16 公式（T7）、80 頁 0 空白頁（T8）與 6 本 Colab 筆記本（T9）。" },
  ],

  qa: [
    {
      q: "Q1：原本想做「軟門檻（LiteSoft-TPE）」，結果開發集表現慘輸硬門檻而回退，這算研究失敗嗎？",
      a: "不是失敗，反而是本研究最關鍵的方法論發現之一。我們事前在 20 個開發專案以 FreeTSA 鎖定回退規則：軟門檻雙軌均 AP 僅 0.1389，低於硬門檻 0.1705，於是自動回退至 Con-TPE（硬門檻 R+O+E），同時保留 c*=0.25 供 78 確認測試專案消融。結果 S-BR 在測試集再度重挫 -0.0567 / -0.0443，且深度診斷三揭露出「軟門檻在無剪枝 CART 上會退化至僅 2.1–4.1 個不重複機率並製造 +0.18 梯形膨脹假象」的機制（註：未另設剪枝 CART 直接對照）。回退機制直接避免了約 0.057 AP 的退步。",
    },
    {
      q: "Q2：Con-TPE 的 H1–H4 雖然都顯著，但 Cliff's δ 只有 +0.039 到 +0.065，實務上真的有差嗎？",
      a: "我們在表 4-2 與附錄 C 誠實並列非配對 Cliff's δ 與配對等級雙列相關 r：因為 78 個異質 Apache 專案基準缺陷率落差極大，無配對邊際分布必然高度重疊（δ < 0.147）；但看逐專案配對檢定，Con-TPE 對 C 與 A 的配對 r 達 +0.350 至 +0.564（逐專案勝率 60.3%–71.8%）。同時我們也指出 H1、H2、H4 落在 ±0.02 等價帶內（約佔基準 AP 的 12%），統計顯著不等於實務幅度巨大；Con-TPE 的核心工程價值在於「相對 C 同時具較高 AP 與較低單核心耗時、消除 Lazy Class 退化、且可輸出實體可讀規則」。",
    },
    {
      q: "Q3：既然 B-AP 的 AP 比 Con-TPE 還高（WPDP 0.1949 vs 0.1860），為什麼不直接用 B-AP？",
      a: "我們在 §4.3 與圖 4-2 誠實揭露：在單純 AP–耗時平面上，B-AP 確實支配 Con-TPE（WPDP 差 -0.0089，13 對家族 p_holm = 0.0137；CPDP 差 -0.0042 不顯著），因此我們明確不主張 Con-TPE 是無約束帕雷托最優。但深度診斷一顯示 B-AP 的 Lazy Class 觸發率高達 86.0%（WPDP）與 83.3%（CPDP）——幾乎把整個系統每個類別都標成氣味，完全喪失靜態規則的可審計意義。Con-TPE 是為了在「優於 C 與 A」的同時，滿足 [0.5%, 30%] 氣味觸發合理性。",
    },
    {
      q: "Q4：為什麼 Con-TPE 在工作量指標 Recall@20% LOC 上顯著輸給神經網路 C（WPDP 0.1631 vs 0.1933；CPDP 0.1500 vs 0.2170）？",
      a: "這是論文第 4.3 節與第 5.2 節主動揭露的真實權衡。Recall@20% LOC 的計分規則會在同風險機率下優先審查較短類別（LOC 較小）；我們提出一種可能機制（未直接驗證）：當模型將大型類別排在前面時，單一大型類別就會消耗較多 LOC 預算。因此若團隊重視「以類別為單位的精準排序、低算力與可讀規則」，選 Con-TPE；若嚴格受限於固定審查行數預算，則應將 LOC 納入排序目標（已列為未來方向）。",
    },
    {
      q: "Q5：基線 C 的設定（bs=256）和原論文（bs=8192）不同，而且原論文沒有 CPDP 版本，比較公平嗎？",
      a: "我們在 §3.4 與 §4.9 做了完整揭露與 Seed 11 敏感度複查：(1) 現行基線 C 採 2-1-1 層（與原論文刊出版本 [1] 層數一致）、bs=256（承襲先前階段組態，當初選定過程未記錄於工作區）；(2) CPDP-C 為本研究延伸實作；(3) 我們在 Seed 11 補跑了大批量加深架構 C-paper（2-2-2 層、bs=8192）與全量來源池 C-fullpool，結果 C-paper 的 AP 反而全面低於基線 C 且更慢，而 C-fullpool 耗時暴增至 798.28 s/折卻只微增 +0.0020、仍落後 Con-TPE。",
    },
    {
      q: "Q6：實體反正規化門檻（表 4-9）可以直接拿到未來新版本（v6）的靜態分析工具去用嗎？",
      a: "不可直接宣稱不經調整即可跨版本套用。表 4-9 的精確還原（最大誤差 3.33e-16）是基於 v5 同版本度量上下界的事後可讀性還原；且小型專案（如 commonsemail，僅 37 類別）會因小樣本尺度偏移出現極端數值（Lazy CLOC = 128.7 行），使用前須人工審視；若要前向套用到未釋出新版本，需改以歷史訓練版本（v1–v4）上下界近似映射。",
    },
    {
      q: "Q7：附錄 A 裡 Unnecessary Abstraction 與 Broken Modularization 的大於小於方向為什麼跟原論文 [1] 表 1 相反？",
      a: "這正是 rev2.6（R2.6-2）特別補上的透明註記：我們實地核對上游公開程式碼 models.py 與 Zenodo 資料集預計算欄位，確認實作上 Unnecessary Abstraction 採 NOF > T12、Broken Modularization 採 NOF < T13（與原論文 [1] 表 1 印刷方向互易）。本研究為確保與上游實作及資料集完全一致，依程式碼與資料集對齊並於附錄 A 明確揭露。",
    },
  ],
};
