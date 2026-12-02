/* thesis-visual-guide — Interactive Engine (Zero dependencies beyond optional KaTeX CDN) */
(function () {
  "use strict";

  const D = window.SITE_DATA;
  const C = window.GUIDE_CONTENT;
  const F = D.facts;

  // ---------- Helpers ----------
  const fmt = (v, d = 4, signed = false) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return (signed && n >= 0 ? "+" : "") + n.toFixed(d);
  };
  const fmtP = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    return Number(v) < 0.00005 ? "&lt;0.0001" : Number(v).toFixed(4);
  };
  const fmtCI = (lo, hi, d = 4) => `[${fmt(lo, d, true)}, ${fmt(hi, d, true)}]`;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const numCls = (v) => (Number(v) > 0 ? "num-pos" : Number(v) < 0 ? "num-neg" : "num-muted");

  // Wrap known glossary terms in interactive tooltip spans
  const gMap = {};
  C.glossary.forEach((g) => { gMap[g.term] = g; });
  function gt(term, label) {
    return `<span class="gterm" data-term="${esc(term)}" tabindex="0">${esc(label || term)}</span>`;
  }

  function tagPills(tags) {
    return `<div class="card-tags">${tags.map((t) => `<span class="tag-pill">#${esc(t)}</span>`).join("")}</div>`;
  }

  function cardHtml(id, tags, title, bodyHtml) {
    return `<article class="card searchable-card" id="${id}" data-tags="${tags.join(",")}" data-title="${esc(title)}">
      ${tagPills(tags)}
      <h3>${title}</h3>
      ${bodyHtml}
    </article>`;
  }

  // ---------- Section 1: Intro ----------
  function renderIntro() {
    const h1t = F.hypotheses.H1_auc_prc_trapz;
    const h1ap = F.hypotheses.H1_average_precision;
    const h3ap = F.hypotheses.H3_average_precision;
    const dt = F.hypotheses.D_vs_A_auc_prc_trapz;
    const e2t = F.hypotheses.E2_vs_A_auc_prc_trapz;

    const metaphorCard = cardHtml(
      "card-metaphor",
      ["零基礎入門"],
      "30 秒生活比喻：把這篇論文想成「軟體醫院看健檢報告抓生病」",
      `<p>完全不懂程式或統計也沒關係！只要用醫院健檢就能瞬間懂整篇研究在做什麼：</p>
       <div class="tbl-scroll"><table class="data-tbl">
         <thead><tr><th>論文專有名詞</th><th>生活白話比喻</th><th>這篇論文裡實際是什麼</th></tr></thead>
         <tbody>
           <tr><td><strong>專案（Project）</strong></td><td>一家公司</td><td>98 個開源 Apache Java 專案（如 hadoop、hive、tomcat）</td></tr>
           <tr><td><strong>類別（Class）</strong></td><td>公司裡的每位員工／零件</td><td>目標測試集 v5 共 ${F.data.n_classes_test.toLocaleString()} 個 Java 類別</td></tr>
           <tr><td><strong>缺陷（Bug）</strong></td><td>員工生病／零件故障</td><td>v5 共 ${F.data.n_defects_test.toLocaleString()} 個有缺陷類別（盛行率 ${F.data.prevalence_test_pct.toFixed(2)}%）</td></tr>
           <tr><td><strong>${gt("Code Smell", "程式碼氣味")}</strong></td><td>健檢報告上的異常警訊</td><td>11 種寫法警訊（如程式太長、沒封裝、過度耦合）</td></tr>
           <tr><td><strong>${gt("Threshold", "偵測門檻")}</strong></td><td>紅字警戒線（例如血糖 &gt; 126）</td><td>15 個數值門檻（t00–t14）決定何時亮紅燈</td></tr>
           <tr><td><strong>${gt("WPDP")} vs. ${gt("CPDP")}</strong></td><td>看老病人舊病歷 vs. 幫沒病歷的新病人看診</td><td>專案內預測（有歷史）vs. 冷啟動跨專案預測（零目標標籤）</td></tr>
         </tbody>
       </table></div>
       <div class="callout"><strong>整篇論文只問一個核心問題：</strong>當一家新公司（新專案）完全沒有歷史生病紀錄時，我們去「別家公司的資料」苦心客製化調整出的健檢紅字警戒線（策略 B、C），搬來新公司用真的會比「教科書固定警戒線（策略 A）」更準嗎？</div>`
    );

    const kpiCard = cardHtml(
      "card-kpi",
      ["零基礎入門", "核心結果"],
      "一句話看懂全部結果：4 張核心數字結論卡（直讀 facts.json）",
      `<div class="kpi-grid">
         <div class="kpi-card neg">
           <div class="kpi-label">主考題 H1（B − A，梯形 ${gt("AUC-PRC")}）</div>
           <div class="kpi-val">${fmt(h1t.mean_diff, 4, true)}</div>
           <div class="kpi-sub">單尾 p = ${fmt(h1t.p_raw, 4)}、${gt("Cliff's δ")} = ${fmt(h1t.cliffs_delta, 4, true)}<br/>勝/平/負 = ${h1t.wins}/${h1t.ties}/${h1t.losses} → <strong>無顯著正向轉移</strong></div>
         </div>
         <div class="kpi-card warn">
           <div class="kpi-label">敏感度 ${gt("AP")} 雙口徑分歧</div>
           <div class="kpi-val">B−A ${fmt(h1ap.mean_diff, 4, true)} / C−A ${fmt(h3ap.mean_diff, 4, true)}</div>
           <div class="kpi-sub">兩者皆 p &lt; 0.0001，但 δ = ${fmt(h1ap.cliffs_delta, 4, true)} 與 ${fmt(h3ap.cliffs_delta, 4, true)} <strong>皆小於 0.147（體感可忽略）</strong></div>
         </div>
         <div class="kpi-card pos">
           <div class="kpi-label">有答案 vs. 沒答案落差（D vs. E2）</div>
           <div class="kpi-val">D−A ${fmt(dt.mean_diff, 4, true)}</div>
           <div class="kpi-sub">使用目標標籤參考線 D（δ = ${fmt(dt.cliffs_delta, 4, true)}）大幅勝出，無標籤目標分位數 E2 為 ${fmt(e2t.mean_diff, 4, true)}</div>
         </div>
         <div class="kpi-card info">
           <div class="kpi-label">給工程師的實務建議</div>
           <div class="kpi-val">沿用固定門檻 A</div>
           <div class="kpi-sub">冷啟動跨專案情境下，未見來源端最佳化優於固定門檻；策略 A 為<strong>計算成本最低</strong>之選項</div>
         </div>
       </div>`
    );

    const storyCard = cardHtml(
      "card-story",
      ["零基礎入門"],
      "3 分鐘全景串講劇本（點開可直接當口頭簡報或科普導讀）",
      `<details class="acc"><summary>展開 3 分鐘白話串講劇本（從動機到結論）</summary><div class="acc-body">
        <p><strong>① 緣起（30 秒）：</strong>過去研究（如 Mashiach 等人，2026）發現，如果幫軟體專案動態客製化「程式碼氣味紅字門檻」，抓 Bug 會變準。但過去都只測「老專案用自己歷史資料調門檻（WPDP）」，沒人嚴格測過「全新冷啟動專案（CPDP）」把別家調好的門檻搬來用到底行不行。</p>
        <p><strong>② 我們先做了兩件嚴謹的事（45 秒）：</strong>第一，我們打開原作者公開於 GitHub 的程式碼（提交 <code>1f67169</code>）逐行稽核，真的抓出兩處實作錯誤（索引錯位與方向相反）及評估口徑不對稱；第二，我們在正式實驗前用 ${gt("FreeTSA / RFC 3161", "FreeTSA 密碼學時間戳")} 鎖定分析計畫，並用 ${gt("LabelGuard")} 把目標專案答案鎖進保險箱。</p>
        <p><strong>③ 核心實證發現（60 秒）：</strong>跨 98 個 Apache 專案、8 種策略、240 個實驗分片（366 萬筆預測）顯示：在主指標梯形 AUC-PRC 上，來源最佳化門檻（B）平均只拿到 ${fmt(h1t.mean_diff, 4, true)}（p = ${fmt(h1t.p_raw, 4)}），動態神經生成器（C）也未勝出；就算換成 AP 口徑看到微小正值，效應量也遠低於 0.147 可忽略門檻。相對地，能看到目標標籤的參考線 D 卻大漲 ${fmt(dt.mean_diff, 4, true)}，證實「缺乏目標標籤分布資訊」才是核心瓶頸。</p>
        <p><strong>④ 結論與意義（45 秒）：</strong>在七種分類器架構、79 個 Apache 家族混合效應模型、參數網格與外部 33 個 Java 專案描述性驗證後，我們給實務界一個省時又誠實的答案：在冷啟動跨專案情境下，不必花大把算力去來源池搜尋門檻，直接沿用文獻固定門檻（策略 A）就是成本最低的穩健基準。</p>
      </div></details>`
    );

    document.getElementById("sec-intro").innerHTML = `
      <div class="section-hdr"><h2>1. 零基礎入門與 3 分鐘全景故事</h2></div>
      ${metaphorCard}${kpiCard}${storyCard}`;
  }

  // ---------- Section 2: Method, Smells, Strategies, Upstream Bug Hunt ----------
  function renderMethod() {
    const pf = D.plan_freeze;
    const dataCard = cardHtml(
      "card-data",
      ["研究設計與除錯"],
      "資料集核對（99 專案為何剩 98 個？）與標籤來源揭露",
      `<div class="tbl-scroll"><table class="data-tbl">
         <thead><tr><th>原始 CSV 檔案</th><th>專案數</th><th>版本數</th><th>總類別列數</th><th>缺陷列數</th><th>盛行率</th><th>缺值數</th></tr></thead>
         <tbody>
           <tr><td><code>Metrics.csv</code>（全部五版）</td><td>99</td><td>495</td><td>${F.data.n_classes_metrics.toLocaleString()}</td><td>${F.data.n_defects_metrics.toLocaleString()}</td><td>${F.data.prevalence_metrics_pct.toFixed(2)}%</td><td>136</td></tr>
           <tr><td><code>df_train.csv</code>（v1–v4 來源池）</td><td>98</td><td>392</td><td>${F.data.n_classes_train.toLocaleString()}</td><td>${F.data.n_defects_train.toLocaleString()}</td><td>${F.data.prevalence_train_pct.toFixed(2)}%</td><td>0</td></tr>
           <tr><td><code>df_test.csv</code>（v5 目標集）</td><td>98</td><td>98</td><td>${F.data.n_classes_test.toLocaleString()}</td><td>${F.data.n_defects_test.toLocaleString()}</td><td>${F.data.prevalence_test_pct.toFixed(2)}%</td><td>0</td></tr>
         </tbody>
       </table></div>
       <p><strong>為何 99 變 98？</strong>逐列查核證實 <code>Metrics.csv</code> 多出單一專案 <code>commonscsv</code>（5 版共 136 列），且全部 136 筆缺值（皆位於 <code>OverrideRatio</code>）全數屬於該專案；精確滿足 <code>475,339 + 152,585 + 136 = 628,060</code>。</p>
       <div class="callout warn"><strong>缺陷標籤來源邊界（v20 口徑）：</strong>同研究團隊先前建構 100 個 Apache Java 專案資料集（Sotto-Mayor &amp; Kalech, 2021 [21]）時，係採 ${gt("SZZ")} 變體連結 Jira 已關閉錯誤回報與非測試 Java 檔案進行缺陷標記；惟 Mashiach 等人（2026）之 Zenodo 紀錄未明載本版公開檔案是否完全沿用該流程。</div>`
    );

    const smellsCard = cardHtml(
      "card-smells",
      ["研究設計與除錯", "零基礎入門"],
      "11 項程式碼氣味 × 15 項門檻白話百科（表 A-1）",
      `<div class="tbl-scroll"><table class="data-tbl">
         <thead><tr><th>程式碼氣味</th><th>策略 A 固定規則</th><th>策略 B–E 正規化規則</th><th>白話比喻</th></tr></thead>
         <tbody>${C.smells.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td><code>${esc(s.fixed)}</code></td><td><code>${esc(s.norm)}</code></td><td>${esc(s.analogy)}</td></tr>`).join("")}</tbody>
       </table></div>`
    );

    const stratCard = cardHtml(
      "card-strategies",
      ["研究設計與除錯"],
      "8 種門檻策略分群總覽（表 3-2）與防作弊／協定鎖定護欄",
      `<div class="tbl-scroll"><table class="data-tbl">
         <thead><tr><th>分群</th><th>代號</th><th>策略名稱</th><th>用目標標籤？</th><th>白話說明與實作設定</th></tr></thead>
         <tbody>${C.strategies.map((s) => `<tr><td>${esc(s.group)}</td><td><strong>${esc(s.code)}</strong></td><td>${esc(s.name)}</td><td>${esc(s.label)}</td><td>${esc(s.desc)}</td></tr>`).join("")}</tbody>
       </table></div>
       <div class="callout"><strong>三大嚴謹護欄：</strong>① ${gt("LabelGuard")} 呼叫堆疊隔離（目標標籤隨機打亂負向測試中，A/B/C/E1–E4 預測機率與門檻位元組 100% 相同，D 如預期改變）；② ${gt("AST")} 自動抽核 27 項程式碼參數與設定檔零差異；③ 正式實驗前協定鎖定並取得 ${gt("FreeTSA / RFC 3161", "FreeTSA RFC 3161 時間戳")}（簽發於 <code>${esc(pf.tsa_time)}</code>，早於首分片 <code>${esc(pf.first_shard_time)}</code>，屬協定鎖定、不具對結果盲性質）。</div>`
    );

    const upstreamCard = cardHtml(
      "card-upstream",
      ["研究設計與除錯", "核心結果"],
      "上游 GitHub（提交 1f67169）捉蟲現場還原與四支檔案分工（附錄 G）",
      `<p>Mashiach 等人（2026）提出結合神經門檻生成器與<strong>${gt("協作評論器", "協作評論器（Cooperative Critic）")}</strong>之動態門檻架構。本研究逐行稽核其公開 GitHub 儲存庫（提交 <code>1f67169</code>）中四支核心檔案：<code>data_creation.py</code>（資料與固定氣味基準產生腳本）、<code>models.py</code>（動態模型與氣味計算模組）、<code>thresholds_model.py</code>（動態模型評估，第 280 行用梯形 AUC-PRC）、<code>origin_thresholds_model.py</code>（固定基準評估，第 140 行卻改用階梯式 AP，導致雙方口徑不對稱）。</p>
       <div class="code-compare">
         <div class="code-pane bad"><strong>❌ 上游原始錯誤（models.py:28, 30）</strong><br/># 第 28 行 Hub-Like Modularization<br/>[[6, 8, 1], [7, 9, <strong>0</strong>]]  # FANOUT 誤設為 &lt;<br/><br/># 第 30 行 Unnecessary / Broken<br/>[[11, 0, 2], [<strong>6</strong>, 12, 1]]  # 誤指索引 6 (FANIN)<br/>[[11, 0, 2], [<strong>6</strong>, 13, 0]]  # 誤指索引 6 (FANIN)</div>
         <div class="code-pane good"><strong>✅ 依 data_creation.py 修復後</strong><br/># 第 28 行（對齊 data_creation.py:77）<br/>[[6, 8, 1], [7, 9, <strong>1</strong>]]  # FANOUT 修正為 &gt;<br/><br/># 第 30 行（對齊 data_creation.py:81-82）<br/>[[11, 0, 2], [<strong>4</strong>, 12, 1]]  # 修正為索引 4 (NOF)<br/>[[11, 0, 2], [<strong>4</strong>, 13, 0]]  # 修正為索引 4 (NOF)</div>
       </div>
       <p><strong>修復前後影響（表 4-2）：</strong>修正上述兩處錯誤後，Mashiach 神經分類器在梯形 AUC-PRC 上之平均差異由 <strong>+0.0390（p = 0.0003）</strong>變動為 <strong>+0.0081（p = 0.2430，未達顯著）</strong>；且在 AP 口徑下原始版（-0.0012）與修復版（+0.0031）皆未達顯著。另確認 <code>models.py:66-74</code> 多條件合併本為 AND，無誤植 OR。</p>`
    );

    document.getElementById("sec-method").innerHTML = `
      <div class="section-hdr"><h2>2. 研究方法、11 種氣味、8 種策略與上游捉蟲</h2></div>
      ${dataCard}${smellsCard}${stratCard}${upstreamCard}`;
  }

  // ---------- Section 3: 6 Formula Cards + Interactive Simulators ----------
  function renderFormulas() {
    const h1t = F.hypotheses.H1_auc_prc_trapz;
    const h1ap = F.hypotheses.H1_average_precision;
    const dt = F.hypotheses.D_vs_A_auc_prc_trapz;

    const f1 = cardHtml(
      "formula-1",
      ["公式與範例", "核心結果"],
      "公式 (1) 轉移增益（Transfer Gain, TG）— 新方法比老方法多賺幾分？",
      `<p><strong>白話一句：</strong>把同一個目標專案上「策略 B 的分數」減掉「固定門檻 A 的分數」；正數代表客製化賺到，負數代表倒退。</p>
       <div class="math-box">$$TG_p = M(B, p) - M(A, p)$$</div>
       <p><strong>符號翻譯：</strong>$p$ = 目標專案、$M$ = 評估指標（主指標梯形 AUC-PRC 或 AP）、$B$ = 來源最佳化門檻、$A$ = 文獻固定門檻。</p>
       <p><strong>論文真實代入：</strong>最贏專案 <code>hive</code>：$0.6109 - 0.4097 = \\mathbf{+0.2012}$；最慘專案 <code>directoryserver</code>：$0.1134 - 0.4507 = \\mathbf{-0.3373}$。</p>
       <div class="sim-box">
         <strong>🧮 互動試算器：自己代入一個專案算 TG</strong>
         <div class="sim-controls">
           <label>策略 A 分數：<input id="tgA" type="number" step="0.001" min="0" max="1" value="0.4097" /></label>
           <label>策略 B 分數：<input id="tgB" type="number" step="0.001" min="0" max="1" value="0.6109" /></label>
           <button class="btn outline" id="tgPresetHive">代入 hive</button>
           <button class="btn outline" id="tgPresetDir">代入 directoryserver</button>
         </div>
         <div id="tgOut" style="font-weight:700;font-size:1.05rem;"></div>
       </div>`
    );

    const f2 = cardHtml(
      "formula-2",
      ["公式與範例", "核心結果"],
      "公式 (2) 梯形積分 AUC-PRC vs. 階梯式 AP — 互動面積對比模擬器 B",
      `<p><strong>白話一句：</strong>兩條公式都在算精確率－召回率（PR）曲線下的面積；梯形積分用「斜線連相鄰兩點」，階梯式 AP 用「右端點水平切矩形」，所以同一份預測分數會不同！</p>
       <div class="math-box">$$\\text{AUC-PRC} = \\sum_{i=1}^{m-1} \\frac{P_i + P_{i+1}}{2}(R_{i+1} - R_i) \\qquad \\text{vs.} \\qquad \\text{AP} = \\sum_{i=1}^{m-1} P_{i+1}(R_{i+1} - R_i)$$</div>
       <p><strong>4 點手算範例：</strong>取 $(R, P) = (0.0, 1.0), (0.5, 0.8), (0.8, 0.5), (1.0, 0.2)$：<br/>
       • 梯形面積 = $\\frac{1.0+0.8}{2}(0.5) + \\frac{0.8+0.5}{2}(0.3) + \\frac{0.5+0.2}{2}(0.2) = 0.45 + 0.195 + 0.07 = \\mathbf{0.7150}$<br/>
       • 階梯 AP = $0.8(0.5) + 0.5(0.3) + 0.2(0.2) = 0.40 + 0.15 + 0.04 = \\mathbf{0.5900}$（梯形比 AP 高出 +0.1250！）</p>
       <div class="sim-box">
         <strong>📐 互動模擬器 B：拖動精確率即時比較「梯形（藍斜線）」與「AP（橘矩形）」幾何面積</strong>
         <div class="sim-controls">
           <label>P1 (R=0.0): <input id="apP1" type="range" min="0.1" max="1" step="0.05" value="1.0" /><span id="apP1v">1.00</span></label>
           <label>P2 (R=0.5): <input id="apP2" type="range" min="0.1" max="1" step="0.05" value="0.8" /><span id="apP2v">0.80</span></label>
           <label>P3 (R=0.8): <input id="apP3" type="range" min="0.1" max="1" step="0.05" value="0.5" /><span id="apP3v">0.50</span></label>
           <label>P4 (R=1.0): <input id="apP4" type="range" min="0.05" max="1" step="0.05" value="0.2" /><span id="apP4v">0.20</span></label>
         </div>
         <div id="apSvgWrap" style="max-width:680px;margin:10px auto;"></div>
         <div id="apRes" style="font-weight:700;text-align:center;"></div>
       </div>`
    );

    const f3 = cardHtml(
      "formula-3",
      ["公式與範例", "研究設計與除錯"],
      "公式 (3) TPE 密度比 — 聰明猜門檻演算法如何挑下一組參數？",
      `<p><strong>白話一句：</strong>把過去試過的成績切出「前 $\\gamma$ 資優生分布 $l(x)$」和「後 $1-\\gamma$ 普通生分布 $g(x)$」，下次優先挑『最像資優生、最不像普通生』的候選門檻。</p>
       <div class="math-box">$$r_{y^*}(x) = \\frac{l(x)}{g(x)}, \\qquad y^* = Q_\\gamma(y)$$</div>
       <p><strong>10 次試驗完整代入範例（取 $\\gamma = 0.2$，前 2 名為資優生）：</strong>假設 10 次試驗內層驗證分數排序後第 2 高為 $y^* = 0.28$。若候選門檻 $x_1 = 0.14$ 在資優生密度 $l(x_1) = 4.2$、普通生密度 $g(x_1) = 0.7$，則 $r(x_1) = 4.2 / 0.7 = \\mathbf{6.0}$；另一候選 $x_2 = 0.80$ 的 $l(x_2) = 0.5, g(x_2) = 2.0$，則 $r(x_2) = \\mathbf{0.25}$ → TPE 優先選擇 $x_1$ 進行下一次測試（用於 3.3 節策略 B、D、E3、E4）。</p>`
    );

    const f4 = cardHtml(
      "formula-4",
      ["公式與範例", "核心結果"],
      "公式 (4) Cliff's δ 順序效應量 — 贏的比輸的多多少？（含效應量溫度計）",
      `<p><strong>白話一句：</strong>把兩組分數所有配對兩兩單挑，算「X 贏的場次減掉 X 輸的場次」占全部場次的比例；完全不假設常態分布。</p>
       <div class="math-box">$$\\delta = \\frac{\\#(x_i &gt; y_j) - \\#(x_i &lt; y_j)}{n_x \\cdot n_y}$$</div>
       <p><strong>3 對 3 完整手算範例：</strong>設 $X = [0.30, 0.25, 0.10]$、$Y = [0.20, 0.15, 0.12]$，共有 $3 \\times 3 = 9$ 場單挑：0.30 贏 3 場、0.25 贏 3 場、0.10 輸 3 場 → $\\delta = (6 - 3) / 9 = \\mathbf{+0.3333}$。</p>
       <div class="scale-bar">
         <div class="scale-seg" style="background:#64748B;">|δ| &lt; 0.147<br/>可忽略</div>
         <div class="scale-seg" style="background:#0284C7;">0.147 – 0.33<br/>小效應</div>
         <div class="scale-seg" style="background:#D97706;">0.33 – 0.474<br/>中效應</div>
         <div class="scale-seg" style="background:#15803D;">≥ 0.474<br/>大效應</div>
       </div>
       <p><strong>本論文實測定位：</strong>主指標 $H1_{\\text{AUC}} = \\mathbf{${fmt(h1t.cliffs_delta, 4, true)}}$（可忽略）、敏感度 $H1_{\\text{AP}} = \\mathbf{${fmt(h1ap.cliffs_delta, 4, true)}}$（仍可忽略！）、有標籤參考線 $D - A = \\mathbf{${fmt(dt.cliffs_delta, 4, true)}}$（中等效應）。</p>
       <div class="sim-box">
         <strong>🧮 互動試算器：輸入兩組數字（逗號分隔）即時算 Cliff's δ</strong>
         <div class="sim-controls">
           <label>X 組：<input id="cdX" type="text" value="0.30, 0.25, 0.10" style="width:180px;" /></label>
           <label>Y 組：<input id="cdY" type="text" value="0.20, 0.15, 0.12" style="width:180px;" /></label>
           <button class="btn" id="cdCalcBtn">計算 δ</button>
         </div>
         <div id="cdOut" style="font-weight:700;"></div>
       </div>`
    );

    const f5 = cardHtml(
      "formula-5",
      ["公式與範例", "穩健性與外部驗證"],
      "補充公式 (5) 跨折組內相關係數 ICC(1) — 為什麼會出現負值？",
      `<p><strong>白話一句：</strong>衡量「不同外層折的差異（組間 $MS_B$）」與「同一折換隨機種子亂跳的差異（組內 $MS_W$）」誰比較大。</p>
       <div class="math-box">$$\\text{ICC}(1) = \\frac{MS_B - MS_W}{MS_B + (k - 1) MS_W}$$</div>
       <p><strong>負值實算範例（$k = 3$ 種子）：</strong>若 $MS_B = 0.002 &lt; MS_W = 0.005$，代入得 $\\text{ICC}(1) = (0.002 - 0.005) / (0.002 + 2 \\times 0.005) = -0.003 / 0.012 = \\mathbf{-0.2500}$。這直接解釋為何圖 4-6 多項門檻呈現負 ICC(1)（最低 $-0.3730$）：同一折換隨機種子跑 TPE 的變異大於不同折之間的差異。</p>`
    );

    const f6 = cardHtml(
      "formula-6",
      ["公式與範例", "穩健性與外部驗證"],
      "補充公式 (6) 雙單尾等價性檢定（TOST）與 HL 90% CI 數線圖",
      `<p><strong>白話一句：</strong>「沒顯著差異」不等於「兩者一樣好」；必須檢查 Hodges-Lehmann 90% 信賴區間是否<strong>完全被包進</strong>事後設定的最小實質關注效應量（SESOI）界限內。</p>
       <p><strong>主資料集 n = 98 實測：</strong>HL 中位數差 = <strong>${fmt(h1t.hl_est, 4, true)}</strong>，90% CI = <strong>${fmtCI(h1t.ci90_lo, h1t.ci90_hi)}</strong>：</p>
       <ul>
         <li>事後 SESOI $\\pm 0.01$：右界 $+0.0109$ 稍微超出 $+0.01$ → <strong>未達等價</strong></li>
         <li>事後 SESOI $\\pm 0.02$：完全落入 $[-0.02, +0.02]$ → <strong>達成等價</strong></li>
         <li>事後 SESOI $\\pm 0.03$：完全落入 $[-0.03, +0.03]$ → <strong>達成等價</strong></li>
       </ul>
       <div class="concept-panel" id="hl-tost-sesoi-guide">
         <div class="concept-lead">
           <h4 class="concept-lead-title">Hodges-Lehmann 90% CI（TOST / SESOI 等價性檢定）</h4>
           <p>這三個名詞組合起來，構成統計學上用來證明「<strong>兩組方法表現實務上幾乎一樣（無實質差異）</strong>」的無母數等價性檢定框架。</p>
         </div>
         <div class="concept-subhdr">📌 核心名詞定義</div>
         <div class="concept-grid">
           <div class="concept-card">
             <div class="concept-card-hdr">
               <span class="concept-num">1</span>
               <h5 class="concept-card-title">Hodges-Lehmann (HL) 估計量</h5>
             </div>
             <p>與 Wilcoxon 符號秩檢定相對應的無母數位置差估計量，具有高度抗離群值能力（穩健中位數差）。對於 <span class="math-sym">n</span> 個配對差值 <span class="math-sym">d<sub>1</sub>, d<sub>2</sub>, …, d<sub>n</sub></span>（本論文為 <span class="math-sym">n</span> = 98 個專案的轉移增益 <span class="math-sym">TG<sub>p</sub></span>），HL 估計值為所有成對平均（Walsh averages）的中位數：</p>
             <div class="concept-eq" aria-label="HL 等於所有成對平均 (d_i + d_j)/2 的中位數">
               <strong>HL</strong> = median
               <span style="margin:0 2px;">{</span>
               <span class="math-frac"><span class="num"><span class="math-sym">d<sub>i</sub></span> + <span class="math-sym">d<sub>j</sub></span></span><span class="den">2</span></span>
               <span style="margin:0 4px;">|</span>
               1 &le; <span class="math-sym">i</span> &le; <span class="math-sym">j</span> &le; <span class="math-sym">n</span>
               <span style="margin:0 2px;">}</span>
             </div>
           </div>
           <div class="concept-card">
             <div class="concept-card-hdr">
               <span class="concept-num">2</span>
               <h5 class="concept-card-title">SESOI（Smallest Effect Size of Interest，最小實質關注效應量）</h5>
             </div>
             <p>研究者在實務上認為「值得在意的最小分數差距門檻」，若差距小於此門檻則視為實務無差別；本論文事後設定的 AUC-PRC 界限為 <span class="math-pill">&plusmn;0.01</span>、<span class="math-pill">&plusmn;0.02</span> 與 <span class="math-pill">&plusmn;0.03</span>。</p>
           </div>
           <div class="concept-card">
             <div class="concept-card-hdr">
               <span class="concept-num">3</span>
               <h5 class="concept-card-title">TOST（Two One-Sided Tests，雙單尾等價性檢定）</h5>
             </div>
             <p>傳統檢定無法在 <span class="math-sym">p</span> &gt; 0.05 時直接宣稱「兩者相等」（因為可能只是檢定力不足）；TOST 透過同時檢驗「<strong>真實差異 &gt; &minus;SESOI</strong>」與「<strong>真實差異 &lt; +SESOI</strong>」兩個單尾假說，來正面驗證差異落入等價區間內。</p>
           </div>
           <div class="concept-card">
             <div class="concept-card-hdr">
               <span class="concept-num">4</span>
               <h5 class="concept-card-title">為何採用 90% 信賴區間（CI）</h5>
             </div>
             <p>在顯著水準 <span class="math-sym">&alpha;</span> = 0.05 下執行雙單尾檢定，左右兩端各保留 5% 的型一錯誤率（<span class="math-pill">1 &minus; 2&alpha; = 0.90</span>），因此 TOST 在 <span class="math-sym">&alpha;</span> = 0.05 下成立的充要條件，就是 Hodges-Lehmann 90% 信賴區間完全落在 <span class="math-pill">[&minus;SESOI, +SESOI]</span> 之間。</p>
             <div class="concept-eq" aria-label="TOST 成立充要條件為 HL 90% CI 完全落於正負 SESOI 之間">
               <span style="white-space:nowrap;">TOST 成立 (<span class="math-sym">&alpha;</span> = 0.05)</span>
               <span style="margin:0 6px;">&hArr;</span>
               <span style="white-space:nowrap;">HL 90% CI &sub; [&minus;SESOI, +SESOI]</span>
             </div>
           </div>
         </div>
       </div>`
    );

    document.getElementById("sec-formulas").innerHTML = `
      <div class="section-hdr"><h2>3. 公式互動實驗室（6 組核心公式 ＋ 數字代入 ＋ 互動模擬）</h2></div>
      ${f1}${f2}${f3}${f4}${f5}${f6}`;
  }

  // ---------- Section 4: All 8 Figures Gallery ----------
  function renderFigures() {
    const cards = C.figures.map((fig) => {
      const elRows = fig.elements.map((e) => `<tr><td><strong>${esc(e[0])}</strong></td><td>${esc(e[1])}</td></tr>`).join("");
      const lazySimHtml = fig.hasLazySim ? `
        <div class="sim-box" id="sim-lazy-wrap">
          <strong>🎛️ 互動模擬器 A：「Lazy Class 94.61% 爆表成因」即時滑桿實驗</strong>
          <p style="font-size:15px;margin:6px 0;">目標集 v5 的 <code>LOCClass_zscore</code> 極度右偏（Q50 = ${fmt(F.lazy_class_diagnostic.LOCClass_zscore_quantiles.q50, 4)}、Q75 = ${fmt(F.lazy_class_diagnostic.LOCClass_zscore_quantiles.q75, 4)}、Q90 = ${fmt(F.lazy_class_diagnostic.LOCClass_zscore_quantiles.q90, 4)}、Q95 = ${fmt(F.lazy_class_diagnostic.LOCClass_zscore_quantiles.q95, 4)}）。拖曳下方「小於型門檻 t02」看看觸發比例如何暴衝：</p>
          <div class="sim-controls">
            <label>門檻 t02：<input id="lazySlider" type="range" min="0.005" max="0.25" step="0.001" value="0.1373" /></label>
            <strong id="lazyThreshVal">0.1373</strong>
            <button class="btn" id="lazyJumpB">跳至策略 B 實測均值 (0.1373)</button>
            <button class="btn outline" id="lazyJumpQ50">跳至中位數 (0.0191)</button>
          </div>
          <div id="lazySvgWrap" style="max-width:720px;margin:8px auto;"></div>
          <div id="lazyStatOut" style="font-weight:800;font-size:1.05rem;text-align:center;"></div>
        </div>` : "";

      return cardHtml(
        fig.id,
        fig.tags,
        `${fig.num}：${fig.title}`,
        `<div class="fig-img-wrap" data-src="./assets/figures/${fig.file}" data-cap="${esc(fig.num + ' ' + fig.title)}">
           <img src="./assets/figures/${fig.file}" alt="${esc(fig.num + ' ' + fig.title)}" loading="lazy" />
           <div class="fig-zoom-hint">🔍 點擊圖片可全螢幕放大檢視（原始 300 dpi 圖檔）</div>
         </div>
         <h4>① 圖上元素導覽</h4>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>圖上元素</th><th>代表意義</th></tr></thead><tbody>${elRows}</tbody></table></div>
         <h4>② 手把手看圖亮點</h4>
         <p>${esc(fig.highlights)}</p>
         <details class="acc"><summary>③ 點開可照唸的口語解說稿</summary><div class="acc-body"><p>${esc(fig.script)}</p></div></details>
         <div class="callout"><strong>④ 外行常見疑問拆彈：</strong>${esc(fig.qa)}</div>
         ${lazySimHtml}`
      );
    }).join("");

    document.getElementById("sec-figures").innerHTML = `
      <div class="section-hdr"><h2>4. 正文全部 8 張高清圖解畫廊（點擊皆可放大）</h2></div>
      ${cards}`;
  }

  // ---------- Section 5: 28 Tables Interactive Database ----------
  function renderTables() {
    const t41 = D.strategy_performance.map((r) => `<tr><td><strong>${r.strategy}</strong></td><td>${fmt(r.auc_prc_trapz_mean)} (${fmt(r.auc_prc_trapz_sd)})</td><td>${fmt(r.auc_prc_trapz_median)}</td><td>${fmt(r.average_precision_mean)} (${fmt(r.average_precision_sd)})</td><td>${fmt(r.roc_auc_mean)}</td><td>${fmt(r.f1_mean)}</td></tr>`).join("");
    const t42 = D.mashiach_2x2.map((r) => `<tr><td>${r.variant.includes("buggy") ? "原始實作" : "修復實作"}</td><td>${r.metric === "auc_prc_trapz" ? "梯形 AUC-PRC" : "AP"}</td><td>${fmt(r.mean_y)}</td><td>${fmt(r.mean_x)}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtP(r.p_raw)}</td><td>${fmtP(r.ttest_p_n98)}</td></tr>`).join("");
    const hypRow = (r) => `<tr><td><strong>${r.hypothesis.replace("_vs_A", "-A")}</strong></td><td>${["H1","H2","H3"].includes(r.hypothesis) ? "單尾(>)" : "雙尾"}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtCI(r.ci95_lo, r.ci95_hi)}</td><td>${fmtP(r.p_raw)}</td><td>${fmtP(r.p_holm)}</td><td class="${numCls(r.cliffs_delta)}">${fmt(r.cliffs_delta, 4, true)}</td></tr>`;
    const t43a = D.hypotheses_trapz.map(hypRow).join("");
    const t43b = D.hypotheses_ap.map(hypRow).join("");

    const archShort = {
      KNN_SMOTE_DT: "KNN+SMOTE+DT", KNN_SMOTE_RF: "KNN+SMOTE+RF", KNN_SMOTE_LR: "KNN+SMOTE+LR",
      KNN_SMOTE_HGB: "KNN+SMOTE+HGB", FullSource_SMOTE_DT: "FullSrc+SMOTE+DT",
      FullSource_SMOTE_RF: "FullSrc+SMOTE+RF", KNN_NoSMOTE_DT: "KNN+NoSMOTE+DT",
    };
    const t44 = D.arch_7.map((r) => `<tr><td><strong>${archShort[r.arch] || r.arch}</strong></td><td>${fmt(r.mean_y)}</td><td>${fmt(r.mean_x)}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtCI(r.ci95_lo, r.ci95_hi)}</td><td>${fmtP(r.p_raw)}</td><td class="${numCls(r.cliffs_delta)}">${fmt(r.cliffs_delta, 4, true)}</td></tr>`).join("");
    const t45 = D.external_summary.map((r) => `<tr><td>${r.mode === "same_name_excluded" ? "同名排除" : "未排除對照"}</td><td>${r.track === "track1_overlap" ? "軌道 1（重疊）" : "軌道 2（非重疊）"}</td><td>${r.n_projects}</td><td>${fmt(r.A_mean)}</td><td>${fmt(r.B_mean)}</td><td class="${numCls(r.TG_mean)}">${fmt(r.TG_mean, 4, true)}</td><td>${r.track === "track1_overlap" ? "—" : `${r.wins}/${r.losses}`}</td></tr>`).join("");
    const t46 = D.thresholds.map((r) => `<tr><td><code>${r.threshold}</code></td><td>${r.direction}</td><td>${fmt(r.B_mean_norm)}</td><td>${fmt(r.B_target_percentile, 1)}%</td><td>${(r.trigger_rate_A * 100).toFixed(2)}%</td><td>${(r.trigger_rate_B * 100).toFixed(2)}%</td><td class="${numCls(r.cross_fold_icc1)}">${fmt(r.cross_fold_icc1)}</td><td>${fmtCI(r.icc1_ci95_lo, r.icc1_ci95_hi, 3)}</td></tr>`).join("");
    const t47 = D.stratification.map((r) => `<tr><td>${r.dimension === "n_classes" ? "類別規模" : "缺陷盛行率"}</td><td>${r.stratum}</td><td>${r.n}</td><td>${fmt(r.A_mean)}</td><td>${fmt(r.B_mean)}</td><td class="${numCls(r.TG_mean)}">${fmt(r.TG_mean, 4, true)}</td><td>${(r.win_rate * 100).toFixed(1)}%</td></tr>`).join("");
    const t48 = D.extreme_projects.map((r) => `<tr><td>${r.group === "top5_gain" ? "前五正增益" : "前五負增益"}</td><td><strong>${r.Project}</strong></td><td>${r.n_classes}</td><td>${(r.prevalence * 100).toFixed(1)}%</td><td>${fmt(r.A)}</td><td>${fmt(r.B)}</td><td class="${numCls(r.TG_B_minus_A)}">${fmt(r.TG_B_minus_A, 4, true)}</td></tr>`).join("");

    const tf1 = D.pool_k.map((r) => `<tr><td>${r.N_s}</td><td>${r.k}</td><td>${fmt(r.mean_y)}</td><td>${fmt(r.mean_x)}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtP(r.p_raw)}</td></tr>`).join("");
    const tf2 = D.label_perturbation.map((r) => `<tr><td><code>${r.mode}</code></td><td>${fmt(r.mean_y)}</td><td>${fmt(r.mean_x)}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtP(r.p_raw)}</td></tr>`).join("");
    const tf3 = D.tpe_trials.map((r) => `<tr><td>${r.n_trials}</td><td>${fmt(r.mean_y)}</td><td>${fmt(r.mean_x)}</td><td class="${numCls(r.mean_diff)}">${fmt(r.mean_diff, 4, true)}</td><td>${fmtP(r.p_raw)}</td><td>${fmt(r.cliffs_delta, 4, true)}</td></tr>`).join("");
    const tf4 = D.knn_tie.map((r) => `<tr><td><strong>${r.strategy}</strong></td><td>${fmt(r.range_mean, 6)}</td><td>${fmt(r.range_max, 6)}</td><td>${fmt(r.std_mean, 6)}</td><td>${fmt(r.std_max, 6)}</td></tr>`).join("");
    const tf5 = D.family_summary.map((r) => `<tr><td>${esc(r.family)}</td><td>${r.n_proj}</td><td>${fmt(r.mean_A)}</td><td>${fmt(r.mean_B)}</td><td class="${numCls(r.mean_TG)}">${fmt(r.mean_TG, 4, true)}</td></tr>`).join("");
    const tf6 = D.legacy_top10.map((r) => `<tr><td><strong>${r.Project}</strong></td><td>${fmt(r.A)}</td><td>${fmt(r.B)}</td><td class="${numCls(r.TG_B_minus_A)}">${fmt(r.TG_B_minus_A, 4, true)}</td><td class="${numCls(r.legacy_TG)}">${fmt(r.legacy_TG, 4, true)}</td><td class="${numCls(r.delta_new_minus_legacy)}">${fmt(r.delta_new_minus_legacy, 4, true)}</td></tr>`).join("");
    const t33 = D.params_in_code.map((r) => `<tr><td><code>${esc(r.config_key)}</code></td><td><code>${esc(r.code_value)}</code></td><td><code>${esc(r.location)}</code></td></tr>`).join("");

    const mainTabHtml = `
      ${cardHtml("tbl-4-1", ["核心結果"], "表 4-1：八種門檻策略跨 98 專案預測效能彙整",
        `<div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略</th><th>AUC-PRC 均值 (SD)</th><th>AUC-PRC 中位數</th><th>AP 均值 (SD)</th><th>ROC-AUC</th><th>F1</th></tr></thead><tbody>${t41}</tbody></table></div>`)}
      ${cardHtml("tbl-4-2", ["核心結果", "研究設計與除錯"], "表 4-2：Mashiach 神經分類器 2×2 複現矩陣（除錯前後落差）",
        `<div class="callout warn"><strong>核心發現：</strong>修正上游 <code>models.py</code> 第 28、30 行兩處錯誤後，梯形 AUC-PRC 平均差由 +0.0390（p = 0.0003）降至 +0.0081（p = 0.2430，未達顯著）；AP 口徑無論修復前後皆未達顯著。</div>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>版本</th><th>指標</th><th>固定基準</th><th>動態模型</th><th>平均差異</th><th>Wilcoxon p</th><th>配對 t p</th></tr></thead><tbody>${t42}</tbody></table></div>`)}
      ${cardHtml("tbl-4-3", ["核心結果"], "表 4-3A & 4-3B：雙口徑假說檢定對照（梯形 AUC-PRC vs. AP 符號翻轉）",
        `<div class="callout warn"><strong>雙口徑分歧重點：</strong>於 AP 口徑下 H3 (C-A) 為 +0.0124（Holm p &lt; 0.0001，δ = +0.0685），且 E1、E2、E3 相對 A 於梯形積分下為負，於 AP 下卻為正，同一比較於兩種口徑給出相反符號！</div>
         <h4>表 4-3A 主指標：梯形積分 AUC-PRC（n = 98）</h4>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>項目</th><th>方向</th><th>平均差異</th><th>95% 拔靴 CI</th><th>原始 p</th><th>Holm p</th><th>Cliff's δ</th></tr></thead><tbody>${t43a}</tbody></table></div>
         <h4>表 4-3B 敏感度指標：平均精確率 AP（n = 98）</h4>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>項目</th><th>方向</th><th>平均差異</th><th>95% 拔靴 CI</th><th>原始 p</th><th>Holm p</th><th>Cliff's δ</th></tr></thead><tbody>${t43b}</tbody></table></div>`)}
      ${cardHtml("tbl-4-4", ["穩健性與外部驗證"], "表 4-4：七種轉移架構與分類器組合敏感度分析（B - A，n = 98）",
        `<div class="callout warn"><strong>KNN+SMOTE+LR 誠實註記：</strong>七組中有六組平均為負，僅 <code>KNN+SMOTE+LR</code> 為正（平均 <strong>+0.0073</strong>、未校正單尾 <strong>p = 0.0344</strong>），惟其 95% 拔靴 CI <strong>[-0.0059, +0.0200]</strong> 仍包含零、Cliff's δ = <strong>+0.0496</strong> 屬可忽略，且七項比較未做多重檢定校正。</div>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>架構組合</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>95% 拔靴 CI</th><th>單尾 p</th><th>Cliff's δ</th></tr></thead><tbody>${t44}</tbody></table></div>`)}
      ${cardHtml("tbl-4-5", ["穩健性與外部驗證"], "表 4-5：Ferenc (2020) 外部資料集描述性驗證（33 個 Java 專案）",
        `<div class="callout"><strong>描述性邊界：</strong>軌道 1（2 個同名排除專案）為 <strong>-0.1076</strong>（樣本數小不報勝率）；軌道 2（31 個名稱不重複專案）為 <strong>+0.0279</strong>（20 勝 11 負）。因 SourceMeter 缺少 4 項欄位以 <code>0.0</code> 填補，嚴格定位為<strong>描述性佐證、不做推論</strong>。</div>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>來源池處理</th><th>外部軌道</th><th>專案數</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>勝/負</th></tr></thead><tbody>${t45}</tbody></table></div>`)}
      ${cardHtml("tbl-4-6", ["穩健性與外部驗證", "核心結果"], "表 4-6 & 表 D-1：十五項凍結策略 B 門檻、觸發率與跨折 ICC(1)",
        `<div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>門檻</th><th>方向</th><th>B 均值</th><th>目標百分位</th><th>A 觸發率</th><th>B 觸發率</th><th>跨折 ICC(1)</th><th>ICC 95% CI</th></tr></thead><tbody>${t46}</tbody></table></div>`)}
      ${cardHtml("tbl-4-7", ["穩健性與外部驗證"], "表 4-7 & 表 4-8：三分位分層結果與前五正／負增益極端專案",
        `<h4>表 4-7 規模與盛行率三分位分層</h4>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>分層維度</th><th>層級</th><th>專案數</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>B 勝率</th></tr></thead><tbody>${t47}</tbody></table></div>
         <h4>表 4-8 前五正增益與前五負增益極端專案</h4>
         <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>分組</th><th>專案名稱</th><th>類別數</th><th>盛行率</th><th>策略 A</th><th>策略 B</th><th>TG (B-A)</th></tr></thead><tbody>${t48}</tbody></table></div>`)}`;

    const appTabHtml = `
      ${cardHtml("tbl-explorer", ["核心結果", "穩健性與外部驗證"], "互動專案查詢器：98 個 Apache 專案（表 C-1/C-2/I-1）＋ 33 個 Ferenc 外部專案（表 E-1）",
        `<div class="sim-controls">
           <select id="projDataset"><option value="apache">主資料集：98 Apache 專案</option><option value="ferenc">外部資料集：33 Ferenc 專案</option></select>
           <input id="projSearch" type="text" placeholder="輸入專案名（如 hive, hadoop, Elastic...）" style="min-width:220px;" />
           <select id="projFilter"><option value="all">全部專案</option><option value="pos">只看正增益 (TG &gt; 0)</option><option value="neg">只看負增益 (TG &lt; 0)</option></select>
           <select id="projSort"><option value="tg_desc">依 TG 由大到小</option><option value="tg_asc">依 TG 由小到大</option><option value="name">依名稱 A–Z</option><option value="classes">依類別數由多到少</option><option value="prev">依盛行率由高到低</option></select>
         </div>
         <div id="projCountInfo" style="font-size:15px;font-weight:700;color:var(--primary);margin-bottom:6px;"></div>
         <div class="tbl-scroll" style="max-height:460px;overflow-y:auto;"><table class="data-tbl" id="projTable"></table></div>`)}
      ${cardHtml("tbl-app-f", ["穩健性與外部驗證"], "附錄 F（表 F-1 至 F-6）：敏感度、標籤擾動、Oracle 正對照、79 家族 MixedLM 與新舊對照",
        `<details class="acc"><summary>表 F-1 來源池規模 × KNN k（3×3 敏感度）</summary><div class="acc-body"><div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>來源池上限</th><th>KNN k</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>單尾 p</th></tr></thead><tbody>${tf1}</tbody></table></div></div></details>
         <details class="acc"><summary>表 F-2 來源標籤隨機擾動與 Oracle 正對照（AUC-PRC = 1.0000）</summary><div class="acc-body"><div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>擾動模式</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>雙尾 p</th></tr></thead><tbody>${tf2}</tbody></table></div></div></details>
         <details class="acc"><summary>表 F-3 TPE 試驗次數敏感度（25 / 50 / 100 次）與 表 F-4 KNN 順序置換波動</summary><div class="acc-body">
           <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>TPE 次數</th><th>策略 A</th><th>策略 B</th><th>平均 TG</th><th>單尾 p</th><th>Cliff's δ</th></tr></thead><tbody>${tf3}</tbody></table></div>
           <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略</th><th>平均全距</th><th>最大全距</th><th>平均標準差</th><th>最大標準差</th></tr></thead><tbody>${tf4}</tbody></table></div>
         </div></details>
         <details class="acc"><summary>表 F-5 Apache 79 家族 MixedLM（固定截距 -0.0024，p = 0.6282）與 表 F-6 新舊對照前十差異（n = 97，缺 activemqartemis）</summary><div class="acc-body">
           <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>家族名稱</th><th>專案數</th><th>策略 A</th><th>策略 B</th><th>家族平均 TG</th></tr></thead><tbody>${tf5}</tbody></table></div>
           <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>專案</th><th>新版 A</th><th>新版 B</th><th>新版 TG</th><th>舊版 TG</th><th>差異 (新-舊)</th></tr></thead><tbody>${tf6}</tbody></table></div>
         </div></details>`)}
      ${cardHtml("tbl-3-3", ["研究設計與除錯"], "表 3-3（全部 27 項 AST 程式碼參數）與 表 B-1（FreeTSA 凍結紀錄）與 表 H-1（7 本 Colab 筆記本）",
        `<details class="acc"><summary>展開表 3-3：全部 27 項由 AST 抽核之程式碼參數</summary><div class="acc-body"><div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>設定鍵 (config.yaml)</th><th>程式碼實際值</th><th>原始碼位置</th></tr></thead><tbody>${t33}</tbody></table></div></div></details>
         <p style="margin-top:10px;"><strong>表 B-1 凍結紀錄：</strong>標籤 <code>${esc(D.plan_freeze.freeze_tag)}</code>，時間 <code>${esc(D.plan_freeze.freeze_time)}</code>，TSA <code>${esc(D.plan_freeze.tsa_name)}</code>（<code>${esc(D.plan_freeze.tsa_time)}</code>），OpenSSL <code>Verification: OK</code>。</p>
         <p><strong>表 H-1 驗證套件：</strong>7 本預先執行之 Colab 筆記本（<code>00</code>–<code>06</code>，支援自動解壓與 <code>MODE='verify'</code>），<code>03</code> 直接從 3,662,040 筆原始預測檔無斷點重算全部統計量並印出 <code>ALL MATCH</code>。</p>`)}`;

    document.getElementById("sec-tables").innerHTML = `
      <div class="section-hdr"><h2>5. 全論文 28 張表互動資料庫（正文 13 表 ＋ 附錄 15 表）</h2></div>
      <div class="tab-bar">
        <button class="tab-btn active" data-ttab="main">正文重點表（表 4-1 ～ 4-8）</button>
        <button class="tab-btn" data-ttab="app">附錄與 98+33 互動專案查詢器（表 3-3、A–I）</button>
      </div>
      <div id="ttab-main">${mainTabHtml}</div>
      <div id="ttab-app" style="display:none;">${appTabHtml}</div>`;
  }

  // ---------- Section 6: Glossary ----------
  function renderGlossary() {
    document.getElementById("sec-glossary").innerHTML = `
      <div class="section-hdr"><h2>6. 零基礎名詞白話字典（${C.glossary.length} 個必備詞條）</h2></div>
      <article class="card searchable-card" id="card-glossary" data-tags="零基礎入門" data-title="零基礎名詞白話字典">
        ${tagPills(["零基礎入門"])}
        <div class="sim-controls">
          <input id="glossFilter" type="text" placeholder="篩選名詞（如 AUC、TPE、LabelGuard、SZZ...）" style="flex:1;min-width:240px;" />
        </div>
        <div class="tbl-scroll"><table class="data-tbl" id="glossTable">
          <thead><tr><th>英文／縮寫</th><th>中文名稱</th><th>一句生活比喻</th><th>在本論文的用途</th></tr></thead>
          <tbody>${C.glossary.map((g) => `<tr><td><strong>${esc(g.term)}</strong></td><td>${esc(g.zh)}</td><td>${esc(g.metaphor)}</td><td>${esc(g.usage)}</td></tr>`).join("")}</tbody>
        </table></div>
      </article>`;
  }

  // ---------- Section 7: Defense Q&A ----------
  function renderQA() {
    const groupsHtml = C.qaGroups.map((grp, gi) => cardHtml(
      `qa-group-${gi}`,
      ["口試與審查QA"],
      grp.group,
      grp.items.map((it) => `<details class="acc"><summary>${esc(it.q)}</summary><div class="acc-body"><p>${esc(it.a)}</p></div></details>`).join("")
    )).join("");

    const threatsCard = cardHtml(
      "card-threats-future",
      ["口試與審查QA", "穩健性與外部驗證"],
      "四項效度威脅（5.3 節）與三大未來工作（6.2 節）",
      `<h4>四項效度威脅（5.3 節）</h4>
       <ul>
         <li><strong>建構效度：</strong>主資料集標籤雖有同團隊 [21] SZZ+Jira 脈絡但本版 Zenodo 未明載是否完全沿用；策略 C 採單隱藏層 256 / batch 4,096 精簡設定；外部 Ferenc 缺 4 欄補 0.0 故僅作描述。</li>
         <li><strong>內部效度：</strong>正式實驗前凍結分析計畫並取得 FreeTSA RFC 3161 時間戳，惟針對既公開資料集延伸設計，屬協定鎖定、不具對結果盲性質。</li>
         <li><strong>結論效度：</strong>跨折 ICC(1) 僅衡量 10 折 × 3 種子穩定性，不推論專案異質性；事後 SESOI 僅適用主資料集 n = 98；主結果採固定穩定排序之單一結果。</li>
         <li><strong>外部效度：</strong>主資料集全為 Apache Java 專案，推論至非 Java 或閉源商業系統仍待驗證。</li>
       </ul>
       <h4>三大未來工作（6.2 節）</h4>
       <ol>
         <li>於具備完整歷史版本之專案上以獨立專案歷史最佳化設計重新估計專案層級門檻異質性。</li>
         <li>探討少樣本目標標籤（few-shot CPDP）情境下，需多少比例目標標記樣本方能逼近參考線策略 D。</li>
         <li>將評估擴展至多語言開源生態系與連續型氣味嚴重度特徵。</li>
       </ol>`
    );

    document.getElementById("sec-qa").innerHTML = `
      <div class="section-hdr"><h2>7. 指導教授與口試委員防禦 Q&A（16 題核心拆彈）</h2></div>
      ${groupsHtml}${threatsCard}`;
  }

  // ---------- Interactive Simulators ----------
  function initSimulators() {
    // 1. TG Calculator
    const tgA = document.getElementById("tgA");
    const tgB = document.getElementById("tgB");
    const tgOut = document.getElementById("tgOut");
    function updateTG() {
      const a = parseFloat(tgA.value) || 0;
      const b = parseFloat(tgB.value) || 0;
      const d = b - a;
      tgOut.innerHTML = `計算結果：TG = ${b.toFixed(4)} - ${a.toFixed(4)} = <span class="${numCls(d)}">${fmt(d, 4, true)}</span>（${d > 0 ? "策略 B 勝出" : d < 0 ? "固定門檻 A 勝出" : "平手"}）`;
    }
    tgA.addEventListener("input", updateTG);
    tgB.addEventListener("input", updateTG);
    document.getElementById("tgPresetHive").onclick = () => { tgA.value = "0.4097"; tgB.value = "0.6109"; updateTG(); };
    document.getElementById("tgPresetDir").onclick = () => { tgA.value = "0.4507"; tgB.value = "0.1134"; updateTG(); };
    updateTG();

    // 2. Simulator B: Trapezoidal vs AP SVG Geometry
    const rPts = [0.0, 0.5, 0.8, 1.0];
    const pIds = ["apP1", "apP2", "apP3", "apP4"];
    function updateAPSim() {
      const P = pIds.map((id) => {
        const v = parseFloat(document.getElementById(id).value);
        document.getElementById(id + "v").textContent = v.toFixed(2);
        return v;
      });
      let trapz = 0, ap = 0;
      for (let i = 0; i < 3; i++) {
        const dR = rPts[i + 1] - rPts[i];
        trapz += 0.5 * (P[i] + P[i + 1]) * dR;
        ap += P[i + 1] * dR;
      }
      const W = 620, H = 220, padL = 48, padB = 34, padT = 18, padR = 20;
      const gw = W - padL - padR, gh = H - padT - padB;
      const sx = (r) => padL + r * gw;
      const sy = (p) => padT + (1 - p) * gh;

      const trapPoly = `${sx(0)},${sy(0)} ` + rPts.map((r, i) => `${sx(r)},${sy(P[i])}`).join(" ") + ` ${sx(1)},${sy(0)}`;
      let stepRects = "";
      for (let i = 0; i < 3; i++) {
        const x = sx(rPts[i]), w = sx(rPts[i + 1]) - x, y = sy(P[i + 1]), h = sy(0) - y;
        stepRects += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(234,88,12,0.28)" stroke="#EA580C" stroke-width="2" />`;
      }
      const dots = rPts.map((r, i) => `<circle cx="${sx(r)}" cy="${sy(P[i])}" r="5" fill="#1E3A5F" />`).join("");
      document.getElementById("apSvgWrap").innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#fff;border:1px solid #CBD5E1;border-radius:8px;">
          <line x1="${padL}" y1="${sy(0)}" x2="${sx(1)}" y2="${sy(0)}" stroke="#64748B" />
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${sy(0)}" stroke="#64748B" />
          <polygon points="${trapPoly}" fill="rgba(37,99,235,0.20)" stroke="#2563EB" stroke-width="2.5" />
          ${stepRects}${dots}
          <text x="${W/2}" y="${H-6}" text-anchor="middle" font-size="13" fill="#334155">召回率 Recall (R)</text>
          <text x="14" y="${H/2}" text-anchor="middle" font-size="13" fill="#334155" transform="rotate(-90 14 ${H/2})">精確率 P</text>
        </svg>`;
      document.getElementById("apRes").innerHTML = `🔵 梯形積分 AUC-PRC = <span style="color:#1D4ED8;">${trapz.toFixed(4)}</span> ｜ 🟠 階梯式 AP = <span style="color:#C2410C;">${ap.toFixed(4)}</span> ｜ 差值 = ${(trapz - ap >= 0 ? "+" : "") + (trapz - ap).toFixed(4)}`;
    }
    pIds.forEach((id) => document.getElementById(id).addEventListener("input", updateAPSim));
    updateAPSim();

    // 3. Cliff's Delta Interactive Calculator
    function updateCD() {
      const parseArr = (s) => s.split(",").map((x) => parseFloat(x.trim())).filter((x) => !Number.isNaN(x));
      const xs = parseArr(document.getElementById("cdX").value);
      const ys = parseArr(document.getElementById("cdY").value);
      if (!xs.length || !ys.length) { document.getElementById("cdOut").textContent = "請輸入有效數字"; return; }
      let gtC = 0, ltC = 0;
      xs.forEach((x) => ys.forEach((y) => { if (x > y) gtC++; else if (x < y) ltC++; }));
      const d = (gtC - ltC) / (xs.length * ys.length);
      const absD = Math.abs(d);
      const mag = absD < 0.147 ? "可忽略" : absD < 0.33 ? "小效應" : absD < 0.474 ? "中效應" : "大效應";
      document.getElementById("cdOut").innerHTML = `共 ${xs.length * ys.length} 組比較（X 勝 ${gtC}、X 輸 ${ltC}）→ Cliff's δ = <span class="${numCls(d)}">${fmt(d, 4, true)}</span>（${mag}）`;
    }
    document.getElementById("cdCalcBtn").onclick = updateCD;
    updateCD();

    // 4. Simulator A: Lazy Class 94.61% Right-Skewed Slider
    const q = F.lazy_class_diagnostic.LOCClass_zscore_quantiles;
    // Piecewise linear empirical CDF interpolation from real measured quantiles
    const cdfPts = [
      [0.0, 0.0],
      [q.q50, 0.50],
      [q.q75, 0.75],
      [q.q90, 0.90],
      [F.lazy_class_diagnostic.t02_lazy_class_LOC_B_mean, F.lazy_class_diagnostic.target_frac_below_t02],
      [q.q95, 0.95],
      [0.25, 0.985],
    ];
    function interpCdf(t) {
      if (t <= 0) return 0;
      for (let i = 0; i < cdfPts.length - 1; i++) {
        const [x0, y0] = cdfPts[i], [x1, y1] = cdfPts[i + 1];
        if (t <= x1) return y0 + ((t - x0) / (x1 - x0)) * (y1 - y0);
      }
      return 0.99;
    }
    const lazySlider = document.getElementById("lazySlider");
    function updateLazySim() {
      const t = parseFloat(lazySlider.value);
      document.getElementById("lazyThreshVal").textContent = t.toFixed(4);
      const frac = interpCdf(t);
      const pct = (frac * 100).toFixed(2);
      const W = 660, H = 190, padL = 45, padB = 30, padT = 16, padR = 20;
      const gw = W - padL - padR, gh = H - padT - padB;
      const maxX = 0.25;
      const sx = (x) => padL + (Math.min(x, maxX) / maxX) * gw;
      // Stylized right-skewed density curve matching Q50=0.0191, Q90=0.0994
      const N = 80;
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * maxX;
        const dens = Math.exp(-x / 0.032) * (1 + 2.2 * Math.exp(-Math.pow((x - 0.012) / 0.018, 2)));
        pts.push([x, dens]);
      }
      const maxD = Math.max(...pts.map((p) => p[1]));
      const sy = (d) => padT + (1 - d / maxD) * gh;
      const fullPoly = `${sx(0)},${sy(0)} ` + pts.map((p) => `${sx(p[0])},${sy(p[1])}`).join(" ") + ` ${sx(maxX)},${sy(0)}`;
      const shadedPts = pts.filter((p) => p[0] <= t);
      const shPoly = shadedPts.length
        ? `${sx(0)},${sy(0)} ` + shadedPts.map((p) => `${sx(p[0])},${sy(p[1])}`).join(" ") + ` ${sx(t)},${sy(0)}`
        : "";
      document.getElementById("lazySvgWrap").innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#fff;border:1px solid #CBD5E1;border-radius:8px;">
          <polygon points="${fullPoly}" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5" />
          ${shPoly ? `<polygon points="${shPoly}" fill="rgba(185,28,28,0.32)" />` : ""}
          <line x1="${sx(t)}" y1="${padT}" x2="${sx(t)}" y2="${sy(0)}" stroke="#B91C1C" stroke-width="2.5" stroke-dasharray="5,3" />
          <text x="${Math.min(sx(t) + 6, W - 120)}" y="${padT + 16}" font-size="13" font-weight="700" fill="#B91C1C">t02 = ${t.toFixed(4)}</text>
          <text x="${W/2}" y="${H-6}" text-anchor="middle" font-size="13" fill="#334155">目標集 LOCClass_zscore（高度右偏分布）</text>
        </svg>`;
      document.getElementById("lazyStatOut").innerHTML = `小於門檻 ${t.toFixed(4)} → 估計有 <span style="color:#B91C1C;font-size:1.25rem;">${pct}%</span> 的目標類別被標記為 Lazy Class！`;
    }
    lazySlider.addEventListener("input", updateLazySim);
    document.getElementById("lazyJumpB").onclick = () => { lazySlider.value = "0.1373"; updateLazySim(); };
    document.getElementById("lazyJumpQ50").onclick = () => { lazySlider.value = "0.0191"; updateLazySim(); };
    updateLazySim();
  }

  // ---------- Project Explorer (98 Apache + 33 Ferenc) ----------
  function initProjectExplorer() {
    const dsSel = document.getElementById("projDataset");
    const qInp = document.getElementById("projSearch");
    const fSel = document.getElementById("projFilter");
    const sSel = document.getElementById("projSort");
    const tbl = document.getElementById("projTable");
    const info = document.getElementById("projCountInfo");

    function render() {
      const mode = dsSel.value;
      const q = qInp.value.trim().toLowerCase();
      const flt = fSel.value;
      const srt = sSel.value;
      let rows = mode === "apache"
        ? D.per_project.map((r) => ({ name: r.Project, extra: `${r.train_rows || "—"}`, classes: r.n_classes, prev: r.prevalence, A: r.A, B: r.B, D: r.D, TG: r.TG_B_minus_A }))
        : D.external_projects.map((r) => ({ name: r.project, extra: r.track === "track1_overlap" ? "軌道 1" : "軌道 2", classes: r.n_classes, prev: r.prevalence, A: r.A, B: r.B, D: null, TG: r.TG_B_minus_A }));

      if (q) rows = rows.filter((r) => r.name.toLowerCase().includes(q));
      if (flt === "pos") rows = rows.filter((r) => r.TG > 0);
      if (flt === "neg") rows = rows.filter((r) => r.TG < 0);

      rows.sort((a, b) => {
        if (srt === "tg_desc") return b.TG - a.TG;
        if (srt === "tg_asc") return a.TG - b.TG;
        if (srt === "name") return a.name.localeCompare(b.name);
        if (srt === "classes") return b.classes - a.classes;
        if (srt === "prev") return b.prev - a.prev;
        return 0;
      });

      info.textContent = `顯示 ${rows.length} 個專案（正增益 ${rows.filter((r) => r.TG > 0).length} / 負增益 ${rows.filter((r) => r.TG < 0).length}）`;
      const hdr = mode === "apache"
        ? "<tr><th>Apache 專案</th><th>v1–v4 類別</th><th>v5 類別</th><th>v5 盛行率</th><th>策略 A</th><th>策略 B</th><th>策略 D</th><th>TG (B−A)</th></tr>"
        : "<tr><th>Ferenc 外部專案</th><th>軌道</th><th>類別數</th><th>盛行率</th><th>策略 A</th><th>策略 B</th><th>TG (B−A)</th></tr>";
      const body = rows.map((r) => mode === "apache"
        ? `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.extra}</td><td>${r.classes}</td><td>${(r.prev * 100).toFixed(1)}%</td><td>${fmt(r.A)}</td><td>${fmt(r.B)}</td><td>${fmt(r.D)}</td><td class="${numCls(r.TG)}">${fmt(r.TG, 4, true)}</td></tr>`
        : `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.extra}</td><td>${r.classes}</td><td>${(r.prev * 100).toFixed(1)}%</td><td>${fmt(r.A)}</td><td>${fmt(r.B)}</td><td class="${numCls(r.TG)}">${fmt(r.TG, 4, true)}</td></tr>`
      ).join("");
      tbl.innerHTML = `<thead>${hdr}</thead><tbody>${body}</tbody>`;
    }
    [dsSel, qInp, fSel, sSel].forEach((el) => el.addEventListener("input", render));
    dsSel.addEventListener("change", render);
    render();
  }

  // ---------- Tag Filtering ----------
  function initTagFilter() {
    const cards = Array.from(document.querySelectorAll(".searchable-card"));
    const bar = document.getElementById("filterChips");
    const counts = { "全部": cards.length };
    C.tags.slice(1).forEach((t) => {
      counts[t] = cards.filter((c) => (c.dataset.tags || "").split(",").includes(t)).length;
    });
    bar.innerHTML = C.tags.map((t, idx) =>
      `<button class="chip ${idx === 0 ? "active" : ""}" data-tag="${esc(t)}">#${esc(t)}<span class="chip-count">(${counts[t] || 0})</span></button>`
    ).join("");

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      const tag = btn.dataset.tag;
      bar.querySelectorAll(".chip").forEach((b) => b.classList.toggle("active", b === btn));
      cards.forEach((c) => {
        const match = tag === "全部" || (c.dataset.tags || "").split(",").includes(tag);
        c.classList.toggle("hidden-by-filter", !match);
      });
    });
  }

  // ---------- Global Search & Highlight Engine ----------
  function initSearch() {
    const inp = document.getElementById("globalSearch");
    const clearBtn = document.getElementById("searchClear");
    const panel = document.getElementById("searchPanel");
    const summary = document.getElementById("searchSummary");
    const tagStats = document.getElementById("searchTagStats");
    const list = document.getElementById("searchResultsList");

    // Build searchable index: all cards + 98 Apache + 33 Ferenc projects
    const cardIdx = Array.from(document.querySelectorAll(".searchable-card")).map((el) => ({
      type: "card", id: el.id, title: el.dataset.title || el.id,
      tags: (el.dataset.tags || "").split(","), text: el.innerText,
    }));
    const projIdx = [
      ...D.per_project.map((r) => ({
        type: "project", dataset: "apache", name: r.Project,
        title: `Apache 專案：${r.Project}`, tags: ["核心結果"],
        text: `${r.Project} Apache 類別 ${r.n_classes} 盛行率 ${(r.prevalence*100).toFixed(1)}% A=${fmt(r.A)} B=${fmt(r.B)} D=${fmt(r.D)} TG=${fmt(r.TG_B_minus_A, 4, true)}`,
      })),
      ...D.external_projects.map((r) => ({
        type: "project", dataset: "ferenc", name: r.project,
        title: `Ferenc 外部專案：${r.project}`, tags: ["穩健性與外部驗證"],
        text: `${r.project} Ferenc 外部 ${r.track} 類別 ${r.n_classes} A=${fmt(r.A)} B=${fmt(r.B)} TG=${fmt(r.TG_B_minus_A, 4, true)}`,
      })),
    ];

    function expandTerms(raw) {
      const q = raw.trim();
      if (!q) return [];
      const terms = [q];
      Object.entries(C.aliases).forEach(([k, vals]) => {
        if (q.toLowerCase().includes(k.toLowerCase())) terms.push(...vals);
      });
      return Array.from(new Set(terms));
    }

    function clearMarks() {
      document.querySelectorAll("#mainCol mark.live-hl").forEach((m) => {
        m.replaceWith(document.createTextNode(m.textContent));
      });
    }

    function highlightInElement(el, terms) {
      clearMarks();
      if (!terms.length) return;
      const re = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentElement && !["SCRIPT", "STYLE", "MARK"].includes(n.parentElement.tagName) && re.test(n.nodeValue)) {
          nodes.push(n);
        }
        re.lastIndex = 0;
      }
      nodes.forEach((tn) => {
        const span = document.createElement("span");
        span.innerHTML = esc(tn.nodeValue).replace(re, '<mark class="live-hl">$1</mark>');
        tn.replaceWith(span);
      });
    }

    function makeSnippet(text, terms) {
      const low = text.toLowerCase();
      let idx = -1, hitTerm = terms[0];
      for (const t of terms) {
        const p = low.indexOf(t.toLowerCase());
        if (p !== -1) { idx = p; hitTerm = t; break; }
      }
      const start = Math.max(0, idx - 35);
      const raw = (start > 0 ? "…" : "") + text.slice(start, start + 115).replace(/\s+/g, " ") + "…";
      const re = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
      return esc(raw).replace(re, "<mark>$1</mark>");
    }

    function runSearch() {
      const raw = inp.value.trim();
      if (!raw) { panel.classList.remove("open"); clearMarks(); return; }
      const terms = expandTerms(raw);
      const hits = [...cardIdx, ...projIdx].filter((item) => {
        const hay = (item.title + " " + item.text).toLowerCase();
        return terms.some((t) => hay.includes(t.toLowerCase()));
      });

      const byTag = {};
      hits.forEach((h) => h.tags.forEach((t) => { byTag[t] = (byTag[t] || 0) + 1; }));
      summary.textContent = `搜尋「${raw}」共命中 ${hits.length} 筆` + (terms.length > 1 ? `（含同義詞：${terms.slice(1).join("、")}）` : "");
      tagStats.innerHTML = Object.entries(byTag).map(([t, n]) => `<span class="search-stat-pill">#${esc(t)} ${n}</span>`).join("");
      list.innerHTML = hits.slice(0, 30).map((h, i) => `
        <div class="search-hit" data-hidx="${i}">
          <div class="search-hit-title">${esc(h.title)}</div>
          <div class="search-hit-snip">${makeSnippet(h.text, terms)}</div>
        </div>`).join("") || `<div style="padding:10px;">找不到符合「${esc(raw)}」的內容，請嘗試其他關鍵字。</div>`;
      panel.classList.add("open");

      list.querySelectorAll(".search-hit").forEach((el) => {
        el.onclick = () => {
          const h = hits[Number(el.dataset.hidx)];
          // Reset tag filter to All so target is visible
          const allChip = document.querySelector('.chip[data-tag="全部"]');
          if (allChip) allChip.click();
          if (h.type === "project") {
            document.querySelector('.tab-btn[data-ttab="app"]').click();
            document.getElementById("projDataset").value = h.dataset;
            document.getElementById("projSearch").value = h.name;
            document.getElementById("projSearch").dispatchEvent(new Event("input"));
            const target = document.getElementById("tbl-explorer");
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            highlightInElement(target, terms);
          } else {
            const target = document.getElementById(h.id);
            if (target) {
              if (target.closest("#ttab-app")) document.querySelector('.tab-btn[data-ttab="app"]').click();
              if (target.closest("#ttab-main")) document.querySelector('.tab-btn[data-ttab="main"]').click();
              target.querySelectorAll("details.acc").forEach((d) => { d.open = true; });
              target.scrollIntoView({ behavior: "smooth", block: "start" });
              highlightInElement(target, terms);
            }
          }
        };
      });
    }

    inp.addEventListener("input", runSearch);
    clearBtn.onclick = () => { inp.value = ""; panel.classList.remove("open"); clearMarks(); inp.focus(); };
    document.getElementById("closeSearchBtn").onclick = () => panel.classList.remove("open");
    document.getElementById("clearHighlightBtn").onclick = clearMarks;
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== inp && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault(); inp.focus();
      } else if (e.key === "Escape") {
        document.getElementById("lightbox").classList.remove("open");
        panel.classList.remove("open");
      }
    });
  }

  // ---------- UI Utilities: Font Size, Tour, Tooltips, Lightbox, Tabs, Glossary Filter ----------
  function initUI() {
    // Font size switcher with localStorage
    const savedFont = localStorage.getItem("thesis_guide_font") || "md";
    const applyFont = (sz) => {
      document.documentElement.setAttribute("data-font", sz);
      localStorage.setItem("thesis_guide_font", sz);
      document.querySelectorAll(".font-btn").forEach((b) => b.classList.toggle("active", b.dataset.font === sz));
    };
    applyFont(savedFont);
    document.querySelectorAll(".font-btn").forEach((b) => b.addEventListener("click", () => applyFont(b.dataset.font)));

    // Mobile sidebar toggle
    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");
    menuBtn.onclick = () => sidebar.classList.toggle("mobile-open");
    sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => sidebar.classList.remove("mobile-open")));

    // 5-Minute Beginner Tour
    document.querySelectorAll(".tour-step").forEach((btn) => {
      btn.onclick = () => {
        const step = Number(btn.dataset.step);
        document.getElementById("tourProgressText").textContent = `進度 ${step} / 5`;
        document.querySelectorAll(".tour-step").forEach((b) => {
          const s = Number(b.dataset.step);
          b.classList.toggle("active", s === step);
          b.classList.toggle("done", s < step);
        });
        const allChip = document.querySelector('.chip[data-tag="全部"]');
        if (allChip) allChip.click();
        const el = document.getElementById(btn.dataset.target);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });

    // Table tabs
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.onclick = () => {
        const which = b.dataset.ttab;
        document.querySelectorAll(".tab-btn").forEach((x) => x.classList.toggle("active", x === b));
        document.getElementById("ttab-main").style.display = which === "main" ? "block" : "none";
        document.getElementById("ttab-app").style.display = which === "app" ? "block" : "none";
      };
    });

    // Glossary filter
    const gf = document.getElementById("glossFilter");
    gf.addEventListener("input", () => {
      const q = gf.value.trim().toLowerCase();
      document.querySelectorAll("#glossTable tbody tr").forEach((tr) => {
        tr.style.display = !q || tr.innerText.toLowerCase().includes(q) ? "" : "none";
      });
    });

    // Lightbox for 8 figures
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCap");
    document.querySelectorAll(".fig-img-wrap").forEach((w) => {
      w.onclick = () => {
        lbImg.src = w.dataset.src;
        lbImg.alt = w.dataset.cap;
        lbCap.textContent = w.dataset.cap;
        lb.classList.add("open");
      };
    });
    document.getElementById("lightboxClose").onclick = () => lb.classList.remove("open");
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });

    // Inline Glossary Tooltips
    const tip = document.getElementById("tooltipBox");
    const tipTitle = document.getElementById("tooltipTitle");
    const tipBody = document.getElementById("tooltipBody");
    function showTip(el) {
      const g = gMap[el.dataset.term];
      if (!g) return;
      tipTitle.textContent = `${g.term}（${g.zh}）`;
      tipBody.innerHTML = `${esc(g.metaphor)}<br/><span style="color:#CBD5E1;">${esc(g.usage)}</span>`;
      const rect = el.getBoundingClientRect();
      tip.style.left = Math.min(window.innerWidth - 375, Math.max(12, rect.left)) + "px";
      tip.style.top = (rect.bottom + 8 + 140 > window.innerHeight ? Math.max(12, rect.top - 130) : rect.bottom + 8) + "px";
      tip.classList.add("show");
    }
    document.addEventListener("mouseover", (e) => { const el = e.target.closest(".gterm"); if (el) showTip(el); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest(".gterm")) tip.classList.remove("show"); });
    document.addEventListener("click", (e) => {
      const el = e.target.closest(".gterm");
      if (el) showTip(el); else tip.classList.remove("show");
    });

    // Render KaTeX formulas if CDN loaded
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.getElementById("mainCol"), {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
        ],
        throwOnError: false,
      });
    }
  }

  // Boot
  renderIntro();
  renderMethod();
  renderFormulas();
  renderFigures();
  renderTables();
  renderGlossary();
  renderQA();
  initSimulators();
  initProjectExplorer();
  initTagFilter();
  initSearch();
  initUI();
  if (window.location.hash && window.location.hash.length > 1) {
    const hashTarget = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (hashTarget) {
      requestAnimationFrame(() => hashTarget.scrollIntoView({ behavior: "auto", block: "start" }));
    }
  }
})();
