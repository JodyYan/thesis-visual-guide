// Interactive application for LiteSoft-TPE / Con-TPE (rev2.6) visual guide
(function () {
  "use strict";

  const DATA = window.SITE_DATA;
  const CONTENT = window.GUIDE_CONTENT;

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const f4 = (v) => (v == null || Number.isNaN(Number(v)) ? "—" : Number(v).toFixed(4));
  const f3 = (v) => (v == null || Number.isNaN(Number(v)) ? "—" : Number(v).toFixed(3));
  const f2 = (v) => (v == null || Number.isNaN(Number(v)) ? "—" : Number(v).toFixed(2));
  const fPct = (v) => (v == null || Number.isNaN(Number(v)) ? "—" : (Number(v) * 100).toFixed(1) + "%");
  const fSigned4 = (v) => {
    if (v == null || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return (n >= 0 ? "+" : "") + n.toFixed(4);
  };
  const fP = (v) => {
    if (v == null || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return n < 0.001 ? n.toExponential(2) : n.toFixed(4);
  };

  function card(id, title, tags, bodyHtml) {
    const tagAttr = esc(tags.join(","));
    const pills = tags.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("");
    return `<article class="card" id="${esc(id)}" data-tags="${tagAttr}" data-title="${esc(title)}">
      <div class="card-tags">${pills}</div>
      <h3>${title}</h3>
      ${bodyHtml}
    </article>`;
  }

  // =========================================================================
  // Section 1: Intro & 3-Minute Story
  // =========================================================================
  function renderIntro() {
    const m = DATA.meta;
    const h = DATA.confirmatory_h1_h4;
    const el = document.getElementById("sec-intro");
    el.innerHTML = `
      <div class="section-hdr"><h2>1. 零基礎入門與 3 分鐘故事</h2></div>
      ${card(
        "card-metaphor",
        "30 秒看懂這篇論文在做什麼？（健檢門檻比喻）",
        ["零基礎入門"],
        `
        <p>想像你在幫 <strong>98 個大型 Apache Java 軟體專案（v5 測試集共 152,585 個程式類別）</strong>做「程式碼健康檢查」：如果一個類別行數太多（Large Class）或太鬆散（God Class），就標記為「有程式碼氣味（Code Smell）」，再用這些氣味去預測哪些類別容易藏有 Bug（缺陷）。</p>
        <p>問題是：<strong>「幾行才算太長？」這條門檻線怎麼訂？</strong>過去有三種做法，各有痛點：</p>
        <ul>
          <li><strong>固定專家門檻（A）</strong>：一套標準走天下，但大型專案（如 <code>jclouds</code>，6,822 類別）跟小型專案（如 <code>commonsdbcp</code>，28 類別）尺度差太多。</li>
          <li><strong>未約束貝氏搜尋（B）</strong>：用 TPE 自動調門檻，卻為了湊分數把 <strong>82.4% / 79.7%</strong> 的類別全標成 <em>Lazy Class</em>（幾乎人人有病，規則失效）。</li>
          <li><strong>深度神經網路動態門檻（C）</strong>：算力重、跨種子波動大，且學出的抽象門檻難以直接轉回工程師看得懂的靜態規則。</li>
        </ul>
        <div class="callout pos">
          <strong>本研究解方（Con-TPE / Ours）：</strong>先以四元件框架 <strong>LiteSoft-TPE</strong>（軟化 S ＋ 觸發約束 R ＋ 無插值階梯式 AP 目標 O ＋ K=3 中位集成 E）在獨立的 20 個開發專案上驗證；實證發現軟化在無剪枝決策樹上退化後，依事前 FreeTSA 鎖定準則自動回退至硬門檻約束版 <strong>Con-TPE（R+O+E）</strong>，在獨立的 78 個確認測試專案上達成 <strong>H1–H4 4/4 統計顯著超越 C 與 A</strong>、單核心更快、Lazy Class 壓回兩成多，並可無損反演為真實程式碼行數與欄位門檻！
        </div>
        `
      )}
      ${card(
        "card-kpi",
        "一頁看懂 rev2.6 定稿核心成績單（n = 78 確認測試專案，3 種子）",
        ["零基礎入門", "實證數據表"],
        `
        <div class="kpi-grid">
          <div class="kpi-card pos">
            <div class="kpi-label">確認性主假說 H1–H4（階梯式 AP）</div>
            <div class="kpi-val">4 / 4 全數成立</div>
            <div class="kpi-sub">WPDP：0.1860 vs C 0.1755 / A 0.1677<br>CPDP：0.1732 vs C 0.1621 / A 0.1622<br>單尾 Holm p ≤ 0.0036，配對 r = +0.350～+0.564</div>
          </div>
          <div class="kpi-card info">
            <div class="kpi-label">單核心 CPU 速度優勢（對神經網路 C）</div>
            <div class="kpi-val">1.24× / 2.65×</div>
            <div class="kpi-sub">WPDP 單專案 9.77 s vs C 12.07 s<br>CPDP 均攤 0.75 s vs C 1.99 s（單折搜尋 5.93 s vs 18.43 s，快 3.11×）</div>
          </div>
          <div class="kpi-card pos">
            <div class="kpi-label">Lazy Class 退化抑制 & 穩定度</div>
            <div class="kpi-val">26.1% / 23.9%</div>
            <div class="kpi-sub">由無約束 B 之 82.4% / 79.7% 壓降；跨種子百分位 SD 較 B 降 38.4% / 41.8%；5 專案反正規化最大誤差 3.33e-16</div>
          </div>
          <div class="kpi-card warn">
            <div class="kpi-label">誠實研究邊界（口試必守）</div>
            <div class="kpi-val">不誇大・全揭露</div>
            <div class="kpi-sub">Cliff's δ = +0.039～+0.065（微弱）；受未約束 B-AP 支配（不主張帕雷托最優）；Recall@20% LOC 低於 C（0.1631/0.1500 vs 0.1933/0.2170）</div>
          </div>
        </div>
        <div class="callout">
          <strong>自動化稽核定稿狀態（${esc(m.version)}）：</strong>Gate T0–T9 全數 <strong>${esc(m.overall_status)}</strong>｜${m.pdf_pages} 頁 PDF（${m.blank_pages} 空白頁）｜${m.verified_refs} 篇 HTTP-200 文獻｜${m.ast_violations} AST 字面數違規｜全實驗累計 ${m.guard_total.toLocaleString()} 次 <code>EvaluationVault</code> 合法解鎖（0 次未授權）。
        </div>
        `
      )}
    `;
  }

  // =========================================================================
  // Section 2: Architecture, Protocol & Upstream Audit
  // =========================================================================
  function renderMethod() {
    const m = DATA.meta;
    const el = document.getElementById("sec-method");
    const stratRows = CONTENT.strategies
      .map(
        (s) => `<tr${s.code.includes("Con-TPE") ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
          <td>${esc(s.group)}</td>
          <td><code>${esc(s.code)}</code></td>
          <td>${esc(s.track)}</td>
          <td>${esc(s.type)}</td>
          <td>${esc(s.obj)}</td>
          <td>${esc(s.reg)}</td>
          <td>${esc(s.desc)}</td>
        </tr>`
      )
      .join("");

    el.innerHTML = `
      <div class="section-hdr">
        <h2>2. 四元件架構、隔離協定與上游修復</h2>
        <a href="./flowchart.html" target="_blank" rel="noopener" class="btn" style="text-decoration:none;font-size:14px;">開啟互動式五站實驗流程圖 ↗</a>
      </div>

      ${card(
        "card-upstream",
        "第一步：上游提交 1f67169 三項實證修復 & Gate T0（845 檔唯讀鎖定）",
        ["架構與隔離"],
        `
        <p>在啟動任何新實驗前，本研究先對原論文公開儲存庫（提交 <code>1f67169</code>）逐行稽核，修復三項影響公平比較的實作異常（表 3-1），並以 SHA-256 鎖定既有工作區 <strong>845 份</strong>唯讀資產（706 + 41 + 98）：</p>
        <div class="code-compare">
          <div class="code-pane bad">
            <strong>上游原始碼 1f67169 異常</strong><br>
            1. <code>models.py:L28</code> Hub-Like FANOUT 誤用 <code>&lt;</code><br>
            2. <code>models.py:L30</code> UA/BM 誤指索引 6 (<code>FANIN</code>)<br>
            3. 基線用階梯 AP、模型用梯形 <code>auc()</code> 口徑分裂
          </div>
          <div class="code-pane good">
            <strong>本研究 rev2.6 統一修復</strong><br>
            1. 修正為符合高耦合定義之 <code>FANOUT &gt;</code><br>
            2. 修正為索引 4 (<code>NumberOfFields_zscore</code>)<br>
            3. 全策略統一以<strong>無插值階梯式 AP</strong> 為主指標（並列報告梯形）
          </div>
        </div>
        `
      )}

      ${card(
        "card-protocol",
        "第二步：20/78 隔離協定、兩次 FreeTSA 時間戳與硬門檻回退",
        ["架構與隔離"],
        `
        <ul>
          <li><strong>確定性切分</strong>：依 <code>SHA-256(專案名 + "nchu-dev")</code> 排序取前 <strong>20 個開發專案</strong>、其餘 <strong>78 個確認測試專案</strong>（嚴格子集 ≥20 缺陷為 65 個）。</li>
          <li><strong>第一次協定鎖定（FreeTSA）</strong>：<code>${esc(m.dev_freetsa_utc)}</code>，鎖定開發前組態與切分表後，僅在 20 開發專案（Seed 11, K=1）掃描 12 組候選（9 軟 / 3 硬）。</li>
          <li><strong>預先回退觸發</strong>：最佳軟門檻雙軌均 AP（<code>0.1389</code>, c*=0.25）低於最佳硬門檻（<code>0.1705</code>, λ=0.25），依事前鎖定規則自動回退至硬門檻 <code>λ=0.25</code>，疊加預先固定 <code>K=3</code> 中位集成構成 <strong>Con-TPE (Ours, R+O+E)</strong>，並保留 <code>c*=0.25</code> 供消融組 <code>S-E1 / S-BR</code> 驗證。</li>
          <li><strong>第二次協定鎖定（FreeTSA）</strong>：<code>${esc(m.formal_freetsa_utc)}</code>，驗證通過 <code>openssl ts -verify</code> 方啟動正式全量 98 專案三種子執行。</li>
          <li><strong>EvaluationVault 執行期防洩漏</strong>：全實驗累計 <strong>${m.guard_total.toLocaleString()} 次</strong>合法解鎖（開發 ${m.guard_dev} + 正式 ${m.guard_formal} + 負向洗牌壓測 ${m.guard_stress}），未授權存取 <strong>0 次</strong>，負向標籤洗牌 <strong>8/8 項雜湊（4 案例 × 2 項）位元組一致</strong>。</li>
        </ul>
        <div class="callout warn">
          <strong>口試邊界提醒：</strong>兩次 FreeTSA 時間戳定位為「協定鎖定（Protocol Lock）」，非臨床試驗之結果盲測預註冊；實際保護範圍為軟硬回退決策與 λ 選擇（K=3 為預先固定）。
        </div>
        `
      )}

      ${card(
        "card-strategies",
        "第三步：表 3-2 全部九組主對照／消融策略、WPDP-NN 與三組 Seed 11 敏感度組",
        ["架構與隔離", "實證數據表"],
        `
        <div class="tbl-scroll">
          <table class="data-tbl">
            <thead>
              <tr><th>分類</th><th>策略代號</th><th>軌道</th><th>門檻類型</th><th>內層目標 / 架構</th><th>觸發約束</th><th>說明</th></tr>
            </thead>
            <tbody>${stratRows}</tbody>
          </table>
        </div>
        `
      )}
    `;
  }

  // =========================================================================
  // Section 3: Formulas & Interactive Simulators
  // =========================================================================
  function renderFormulas() {
    const el = document.getElementById("sec-formulas");
    const projects = ["jclouds", "jena", "tomee", "commonsemail", "commonsdbcp"];
    const projOpts = projects.map((p) => `<option value="${p}">${p}</option>`).join("");

    el.innerHTML = `
      <div class="section-hdr"><h2>3. 核心公式與互動模擬室</h2></div>

      ${card(
        "sim-pr-wrap",
        "公式 1（式 3-5）＆ 模擬器 A：無插值階梯式 AP vs. 梯形 AUC-PRC 膨脹",
        ["公式與模擬", "深度診斷"],
        `
        <div class="math-box">
          $$\\mathrm{AP} = \\sum_{n=1}^{N}(R_n - R_{n-1})P_n \\quad \\text{vs.} \\quad \\mathrm{AUC\\text{-}PRC}_{\\mathrm{trapz}} = \\sum_{n=1}^{N}(R_n - R_{n-1})\\frac{P_n + P_{n-1}}{2}$$
        </div>
        <p>當模型僅輸出少數離散機率（例如軟門檻 <code>S-E1</code> 在無剪枝 CART 上平均只輸出 2.1–4.1 個不重複機率）時，PR 曲線會在相鄰召回率之間畫出長斜線，導致梯形面積嚴重高估真實排序效能（<strong>+0.1452 至 +0.1817</strong>）。</p>
        <div class="sim-box">
          <strong>互動模擬：調整不重複預測機率階梯數（k）觀察梯形膨脹假象</strong>
          <div class="sim-controls">
            <label for="simK">不重複機率階梯數 k = <strong id="simKVal">3</strong></label>
            <input id="simK" type="range" min="2" max="20" step="1" value="3" />
          </div>
          <div id="simPrOut" class="callout" style="margin-top:8px;"></div>
        </div>
        `
      )}

      ${card(
        "sim-reg-wrap",
        "公式 2（式 3-3）＆ 模擬器 B：觸發率區間約束目標 J(t) 如何治癒 Lazy Class 退化",
        ["公式與模擬", "架構與隔離"],
        `
        <div class="math-box">
          $$J(\\mathbf{t}) = \\frac{1}{F}\\sum_{f=1}^{F}\\mathrm{AP}_f(\\mathbf{t}) - \\lambda \\sum_{k=1}^{11}\\max\\!\\left(0,\\, r_{\\min} - r_k,\\, r_k - r_{\\max}\\right), \\quad [r_{\\min}, r_{\\max}] = [0.5\\%, 30\\%]$$
        </div>
        <div class="sim-box">
          <strong>互動模擬：調整 Lazy Class 觸發率 r 與懲罰權重 λ</strong>
          <div class="sim-controls">
            <label>內層 AP：<strong id="simApVal">0.195</strong></label>
            <input id="simAp" type="range" min="0.12" max="0.25" step="0.005" value="0.195" />
            <label>Lazy 觸發率 r：<strong id="simRVal">82.4%</strong></label>
            <input id="simR" type="range" min="0" max="95" step="1" value="82" />
            <label>權重 λ：</label>
            <select id="simLam">
              <option value="0">0（無約束 B-AP）</option>
              <option value="0.25" selected>0.25（Con-TPE 鎖定值）</option>
              <option value="1.0">1.00</option>
              <option value="4.0">4.00</option>
            </select>
          </div>
          <div id="simRegOut" class="callout" style="margin-top:8px;"></div>
        </div>
        `
      )}

      ${card(
        "card-formula-soft-ens",
        "公式 3（式 3-1, 3-2, 3-4）：IQR 自適應軟門檻（元件 S）與 K=3 獨立種子中位集成（元件 E）",
        ["公式與模擬", "架構與隔離"],
        `
        <div class="math-box">
          $$s_{\\mathrm{gt}}(x_j, t_i) = \\sigma\\!\\left(\\frac{x_j - t_i}{\\tau_j}\\right), \\quad \\tau_j = c \\cdot \\max(\\mathrm{IQR}_j, 0.005) \\qquad | \\qquad t_{\\mathrm{final}, i} = \\mathrm{median}\\!\\left\\{t_i^{(1)}, t_i^{(2)}, t_i^{(3)}\\right\\}$$
        </div>
        <p>元件（S）之溫度尺度嚴格僅由訓練集 IQR 計算（絕不接觸測試集）；因開發集回退捨棄 S，正式主方法 <strong>Con-TPE</strong> 採硬門檻搭配元件（E）對三組 50 次 TPE 搜尋取逐維中位數，跨種子百分位 SD 較舊 B 降低 <strong>38.4%（WPDP）</strong> 與 <strong>41.8%（CPDP）</strong>。</p>
        `
      )}

      ${card(
        "sim-denorm-wrap",
        "公式 4（式 3-8）＆ 模擬器 C：五專案實體程式碼指標 Min-Max 精確反正規化查表器",
        ["公式與模擬", "深度診斷"],
        `
        <div class="math-box">
          $$t_{\\mathrm{raw}, j} = x_{\\min, j} + t_{\\mathrm{norm}, j} \\cdot \\left(x_{\\max, j} - x_{\\min, j}\\right) \\quad (\\text{全域最大重建誤差 } 3.33 \\times 10^{-16})$$
        </div>
        <div class="sim-box">
          <div class="sim-controls">
            <label for="denormProjSel"><strong>選擇代表專案（3 大 ＋ 2 小）：</strong></label>
            <select id="denormProjSel">${projOpts}</select>
            <span id="denormProjMeta" style="font-size:14px;color:var(--text-muted);"></span>
          </div>
          <div class="tbl-scroll" id="denormTableWrap"></div>
          <p style="font-size:14px;color:var(--text-muted);margin:6px 0 0;">註：<code>jclouds</code> 與 <code>commonsemail</code> 屬開發集（n=20），<code>jena</code>、<code>tomee</code> 與 <code>commonsdbcp</code> 屬確認測試集（n=78）；此為 v5 同版本事後可讀性還原，前向套用至新版本需改用歷史訓練版本邊界近似映射。</p>
        </div>
        `
      )}
    `;
  }

  // =========================================================================
  // Section 4: All 8 Official rev2.6 300 DPI Figures
  // =========================================================================
  function renderFigures() {
    const el = document.getElementById("sec-figures");
    const cards = CONTENT.figures
      .map((fig) => {
        const elems = fig.elements
          .map(([k, v]) => `<li><strong>${esc(k)}：</strong>${esc(v)}</li>`)
          .join("");
        return card(
          fig.id,
          `${esc(fig.num)}：${esc(fig.title)}`,
          fig.tags,
          `
          <div class="fig-img-wrap" data-src="./assets/figures/${esc(fig.file)}" data-cap="${esc(fig.num + "：" + fig.title)}">
            <img src="./assets/figures/${esc(fig.file)}" alt="${esc(fig.num + "：" + fig.title)}" loading="lazy" />
            <div class="fig-zoom-hint">🔍 點擊圖片放大檢視 300 DPI 原圖（<code>${esc(fig.file)}</code>）</div>
          </div>
          <h4>圖表重點拆解</h4>
          <ul>${elems}</ul>
          <div class="callout pos"><strong>核心判讀：</strong>${esc(fig.highlights)}</div>
          <div class="callout"><strong>口試 30 秒解說詞：</strong>「${esc(fig.script)}」</div>
          <div class="callout warn"><strong>常見提問：</strong>${esc(fig.qa)}</div>
          `
        );
      })
      .join("");
    el.innerHTML = `<div class="section-hdr"><h2>4. 正文全部 8 張 300 DPI 高清圖解（rev2.6 原圖）</h2></div>${cards}`;
  }

  // =========================================================================
  // Section 5: 10 Interactive Empirical Tables (from SITE_DATA)
  // =========================================================================
  function renderTables() {
    const el = document.getElementById("sec-tables");
    const tabs = [
      ["t41", "表 4-1 開發回退"],
      ["t42", "表 4-2 H1–H4 檢定"],
      ["t43", "表 4-3 WPDP 九策略"],
      ["t44", "表 4-4 CPDP 九策略"],
      ["t45", "表 4-5 逐步消融"],
      ["t46", "表 4-6 氣味觸發率"],
      ["t47", "表 4-7 穩定度 ICC(1)"],
      ["t48", "表 4-8 PR 梯形膨脹"],
      ["t410", "表 4-10 敏感度 & NN"],
      ["gates", "附錄 F Gate T0–T9"],
    ];
    const btns = tabs
      .map(
        ([id, lbl], idx) =>
          `<button class="tab-btn${idx === 0 ? " active" : ""}" data-tab="${id}">${esc(lbl)}</button>`
      )
      .join("");

    el.innerHTML = `
      <div class="section-hdr"><h2>5. 核心實證數據互動資料庫（自動同步 rev2.6 facts_final.json）</h2></div>
      ${card(
        "card-tables-db",
        "切換檢視全部 10 組關鍵實證表與自動化稽核狀態",
        ["實證數據表"],
        `<div class="tab-bar" id="tableTabBar">${btns}</div><div id="tableTabContent"></div>`
      )}
    `;
  }

  function renderTableTab(tabId) {
    const box = document.getElementById("tableTabContent");
    if (!box) return;
    if (tabId === "t41") {
      const rows = DATA.dev_stage
        .map((r) => {
          const isLock = r.config_id === "hard_br_l0p25";
          const isSoftBest = r.config_id === "soft_c0p25_l1p0";
          const status = isLock ? "★ 鎖定 Con-TPE" : isSoftBest ? "保留 c* 消融" : "淘汰";
          return `<tr${isLock ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td><code>${esc(r.config_id)}</code></td>
            <td>${r.c == null ? "—" : f2(r.c)}</td>
            <td>${f2(r.lambda)}</td>
            <td>${f4(r.wpdp_dev_ap)}</td>
            <td>${f4(r.cpdp_dev_ap)}</td>
            <td><strong>${f4(r.combined_dev_ap)}</strong></td>
            <td>${fPct(r.wpdp_lazy_rate_v5)} / ${fPct(r.cpdp_lazy_rate_v5)}</td>
            <td>${status}</td>
          </tr>`;
        })
        .join("");
      box.innerHTML = `<p>開發階段（n = 20，Seed 11，單種子 K = 1）全部 12 組候選設定雙軌結果；最佳軟版（0.1389）&lt; 最佳硬版（0.1705），自動觸發預先鎖定之硬版回退。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>候選設定</th><th>c</th><th>λ</th><th>WPDP AP</th><th>CPDP AP</th><th>雙軌均 AP</th><th>Lazy% (W/C)</th><th>決策</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t42") {
      const rows = DATA.confirmatory_h1_h4
        .map(
          (r) => `<tr style="background:#F0FDF4;">
            <td><strong>${esc(r.hypothesis_id)}</strong></td>
            <td>${esc(r.track)}: ${esc(r.strategy_a)} − ${esc(r.strategy_b)}</td>
            <td>${f4(r.mean_a)} vs ${f4(r.mean_b)}</td>
            <td class="num-pos">${fSigned4(r.mean_diff)} [${fSigned4(r.boot_ci95_low)}, ${fSigned4(r.boot_ci95_high)}]</td>
            <td>${fP(r.p_holm)}</td>
            <td>+${f3(r.matched_rank_biserial_r)} (${fPct(r.win_rate)})</td>
            <td>+${f3(r.cliffs_delta)} (微弱)</td>
            <td>${r.wins}/${r.ties}/${r.losses}</td>
            <td class="num-pos">成立</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<p>確認性主假說族（H1–H4，n = 78，主指標階梯式 AP，單尾 Holm 校正，10,000 次拔靴 CI）。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>假說</th><th>對照組別</th><th>均值對照</th><th>均差 Δ (95% CI)</th><th>p_holm</th><th>配對 r (勝率)</th><th>Cliff's δ</th><th>勝/平/負</th><th>判定</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t43" || tabId === "t44") {
      const arr = tabId === "t43" ? DATA.wpdp_n78 : DATA.cpdp_n78;
      const lbl = tabId === "t43" ? "WPDP-DT（n = 78，3 種子）" : "CPDP 0% 冷啟動（n = 78，3 種子）";
      const timeHdr = tabId === "t43" ? "單專案耗時 (對 C)" : "均攤耗時 (對 C)";
      const rows = arr
        .map(
          (r) => `<tr${r.strategy === "Ours" ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td>${esc(r.label)}</td>
            <td><strong>${f4(r.ap)}</strong></td>
            <td>${f4(r.trapz)}</td>
            <td>${f4(r.roc)}</td>
            <td>${f4(r.f1)}</td>
            <td>${f4(r.recall20)}</td>
            <td>${f2(r.sec)} s (${f2(r.speedup_vs_c)}×)</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<p>${lbl} 全九組策略多指標效能與單核心實測耗時。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略</th><th>階梯 AP (主)</th><th>梯形 PR</th><th>ROC-AUC</th><th>F1</th><th>R@20%LOC</th><th>${timeHdr}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t45") {
      const rows = DATA.ablation_t45
        .map(
          (r) => `<tr>
            <td><strong>${esc(r.label)}</strong></td>
            <td class="${r.wpdp_diff >= 0 ? "num-pos" : "num-neg"}">${fSigned4(r.wpdp_diff)} [${fSigned4(r.wpdp_ci_lo)}, ${fSigned4(r.wpdp_ci_hi)}]</td>
            <td>${fP(r.wpdp_p12)}</td>
            <td>${fP(r.wpdp_p13)}</td>
            <td class="${r.cpdp_diff >= 0 ? "num-pos" : "num-neg"}">${fSigned4(r.cpdp_diff)} [${fSigned4(r.cpdp_ci_lo)}, ${fSigned4(r.cpdp_ci_hi)}]</td>
            <td>${fP(r.cpdp_p12)}</td>
            <td>${fP(r.cpdp_p13)}</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<p>逐步元件消融與對等算力控制組（n = 78，雙尾配對檢定，並列原 12 對與納入事後新增列之 13 對探索家族 Holm 校正）。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>消融步驟</th><th>WPDP Δ (95% CI)</th><th>WPDP p12</th><th>WPDP p13</th><th>CPDP Δ (95% CI)</th><th>CPDP p12</th><th>CPDP p13</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t46") {
      const rows = DATA.trigger_rates_v5
        .map((r) => {
          const isOurs = String(r.strategy).includes("Ours") && !String(r.strategy).includes("150");
          return `<tr${isOurs ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td>${esc(r.strategy)}</td>
            <td>${fPct(r.lazy_class)}</td>
            <td>${fPct(r.large_class)}</td>
            <td>${fPct(r.god_class)}</td>
            <td>${fPct(r.zero_vector_rate_all)}</td>
            <td>${fPct(r.zero_vector_rate_excl_lazy)}</td>
          </tr>`;
        })
        .join("");
      box.innerHTML = `<p>v5 測試集（全量 98 專案，152,585 筆）關鍵氣味觸發率與含／排除 Lazy Class 全零向量率。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略</th><th>Lazy Class</th><th>Large Class</th><th>God Class</th><th>全零率 (含 Lazy)</th><th>全零率 (排除 Lazy)</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t47") {
      const rows = DATA.icc_t47
        .map(
          (r) => `<tr${r.key.endsWith("Ours") ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td>${esc(r.label)}</td>
            <td>${f2(r.cross_seed_sd)}</td>
            <td>${r.cross_fold_sd == null ? "—" : f2(r.cross_fold_sd)}</td>
            <td>${r.mean_icc1 >= 0 ? "+" : ""}${f3(r.mean_icc1)}</td>
            <td>${r.median_icc1 >= 0 ? "+" : ""}${f3(r.median_icc1)}</td>
            <td>${r.n_pos}/15</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<p>十五項門檻映射至目標端 v5 經驗百分位之跨種子／跨折標準差與組內相關係數 ICC(1)。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略與軌道</th><th>跨種子 SD (百分點)</th><th>跨折 SD (百分點)</th><th>平均 ICC(1)</th><th>中位 ICC(1)</th><th>正值門檻數</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t48") {
      const rows = DATA.pr_discreteness
        .map(
          (r) => `<tr${r.strategy === "Ours" ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td>${esc(r.track)}</td>
            <td>${esc(r.strategy)}</td>
            <td>${f2(r.unique_probs_mean)}</td>
            <td>${f4(r.ap_mean)}</td>
            <td>${f4(r.trapz_mean)}</td>
            <td class="${r.inflation_gap_mean > 0.1 ? "num-neg" : ""}">+${f4(r.inflation_gap_mean)}</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<p>預測機率離散度與 PR 曲線梯形膨脹落差（全量 n = 98，3 種子；Spearman ρ：WPDP = ${f3(DATA.pr_spearman.wpdp.rho)}、CPDP = ${f3(DATA.pr_spearman.cpdp.rho)}）。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>軌道</th><th>策略</th><th>不重複機率均數</th><th>階梯式 AP</th><th>梯形 AUC-PRC</th><th>膨脹落差 Δ_inflate</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if (tabId === "t410") {
      const sRows = DATA.sensitivity_s11
        .map(
          (r) => `<tr>
            <td>${esc(r.setting)}</td>
            <td><strong>${f4(r.n78_ap)}</strong></td>
            <td>${f4(r.n98_ap)}</td>
            <td>${esc(r.sec)}</td>
            <td>${esc(r.note)}</td>
          </tr>`
        )
        .join("");
      const nnRows = DATA.wpdp_nn_n78
        .map(
          (r) => `<tr${r.strategy === "Ours-NN" ? ' style="background:#F0FDF4;font-weight:700;"' : ""}>
            <td>${esc(r.label)}</td>
            <td><strong>${f4(r.ap)}</strong></td>
            <td>${f4(r.trapz)}</td>
            <td>${f4(r.roc)}</td>
            <td>${f4(r.f1)}</td>
            <td>${f4(r.recall20)}</td>
            <td>${f2(r.sec)} s</td>
          </tr>`
        )
        .join("");
      box.innerHTML = `<h4>表 4-10：Seed 11 非確認性敏感度分析（C-paper、C-fullpool、Bounds-[1%, 20%]）</h4>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>敏感度設定</th><th>n=78 AP</th><th>n=98 AP</th><th>單核心耗時</th><th>實證判讀</th></tr></thead><tbody>${sRows}</tbody></table></div>
        <h4>附錄 B：WPDP 輔助神經網路分類器層（n = 78，3 種子）</h4>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>策略</th><th>階梯 AP</th><th>梯形 PR</th><th>ROC-AUC</th><th>F1</th><th>R@20%LOC</th><th>單專案耗時</th></tr></thead><tbody>${nnRows}</tbody></table></div>`;
    } else if (tabId === "gates") {
      const g = DATA.gates;
      const gRows = [
        ["T0", g.T0.status, `${g.T0.workspace_sha256_ok} + ${g.T0.paper_v1_sha256_ok} + ${g.T0.thesis_final_sha256_ok} = 845 份唯讀檔 SHA-256 完整對齊`],
        ["T1", g.T1.status, `兩次 FreeTSA 時間戳驗證通過（Dev ${g.T1.dev.freetsa_utc}；Formal ${g.T1.formal.freetsa_utc}）`],
        ["T2", g.T2.status, `授權解鎖 ${g.T2.dev_guard_calls} (開發) + ${g.T2.formal_guard_calls} (正式) + ${g.T2.stress_passed} (洗牌壓測) = 4,898 次；未授權 ${g.T2.unauthorized_calls} 次；洗牌 ${g.T2.stress_passed}/${g.T2.stress_total}`],
        ["T3", g.T3.status, `${g.T3.parameters_audited}/${g.T3.parameters_audited} 項 AST 超參數零漂移`],
        ["T4", g.T4.status, `n=${g.T4.confirmatory_n} 確認性檢定 ${g.T4.section6_verdict}；5 專案反正規化最大誤差 ${g.T4.denorm_5_projects_max_err.toExponential(2)}`],
        ["T5", g.T5.status, `${g.T5.verified_references} 篇 HTTP-200 文獻、0 孤兒引用、${g.T5.traced_claims} 筆論斷溯源通過`],
        ["T6", g.T6.status, `${g.T6.ast_violations} AST 字面數違規、${g.T6.forbidden_hits} 禁詞違規`],
        ["T7", g.T7.status, `${g.T7.figures_verified} 張 300 DPI 圖、${g.T7.omml_equations_count} 條原生 Word OMML 公式、0 缺字`],
        ["T8", g.T8.status, `${g.T8.pdf_pages} 頁定稿 PDF、${g.T8.blank_pages} 空白頁、73/73 目錄／表目錄／圖目錄 100% 同步`],
        ["T9", g.T9.status, `6 本 Colab 驗證筆記本於封鎖 fitz/docx 隔離核心重跑全數通過（封包：verification_bundle.zip）`],
      ]
        .map(
          ([id, st, desc]) =>
            `<tr><td><strong>Gate ${id}</strong></td><td class="num-pos">${esc(st)}</td><td>${esc(desc)}</td></tr>`
        )
        .join("");
      box.innerHTML = `<p>附錄 F：Gate T0–T9 自動化可重現性稽核狀態（來源：<code>STATUS_FINAL.json</code>，rev2.6）。</p>
        <div class="tbl-scroll"><table class="data-tbl"><thead><tr><th>閘門</th><th>狀態</th><th>實測驗證摘要</th></tr></thead><tbody>${gRows}</tbody></table></div>`;
    }
  }

  // =========================================================================
  // Section 6: 11 Smells & Glossary
  // =========================================================================
  function renderGlossary() {
    const el = document.getElementById("sec-glossary");
    const smellRows = CONTENT.smells
      .map(
        (s, i) => `<tr><td>${i + 1}</td><td><strong>${esc(s.name)}</strong></td><td><code>${esc(s.norm)}</code></td><td>${esc(s.analogy)}</td></tr>`
      )
      .join("");
    const termRows = CONTENT.glossary
      .map(
        (g) => `<tr><td><span class="tag-pill">${esc(g.cat)}</span></td><td><strong>${esc(g.term)}</strong></td><td>${esc(g.def)}</td></tr>`
      )
      .join("");

    el.innerHTML = `
      <div class="section-hdr"><h2>6. 11 項程式碼氣味與白話名詞字典</h2></div>
      ${card(
        "card-smells",
        "附錄 A：十一項程式碼氣味與十五項正規化門檻（T0–T14）",
        ["零基礎入門", "架構與隔離"],
        `
        <div class="tbl-scroll">
          <table class="data-tbl">
            <thead><tr><th>#</th><th>程式碼氣味</th><th>正規化判定式</th><th>白話說明與 rev2.6 稽核註記</th></tr></thead>
            <tbody>${smellRows}</tbody>
          </table>
        </div>
        `
      )}
      ${card(
        "card-terms",
        "關鍵術語白話辭典",
        ["零基礎入門"],
        `
        <div class="tbl-scroll">
          <table class="data-tbl">
            <thead><tr><th>分類</th><th>術語</th><th>白話解釋</th></tr></thead>
            <tbody>${termRows}</tbody>
          </table>
        </div>
        `
      )}
    `;
  }

  // =========================================================================
  // Section 7: Defense Q&A
  // =========================================================================
  function renderQA() {
    const el = document.getElementById("sec-qa");
    const items = CONTENT.qa
      .map(
        (item, idx) => `<details class="acc"${idx === 0 ? " open" : ""}>
          <summary>${esc(item.q)}</summary>
          <div class="acc-body">${esc(item.a)}</div>
        </details>`
      )
      .join("");
    el.innerHTML = `
      <div class="section-hdr"><h2>7. 指導教授與口試委員防禦 Q&A（誠實邊界版）</h2></div>
      ${card("card-qa", "七大高頻尖銳提問與 rev2.6 標準回應", ["口試防禦QA"], items)}
    `;
  }

  // =========================================================================
  // Interactive Simulators
  // =========================================================================
  function bindSimulators() {
    // Simulator A: AP vs Trapz inflation
    const kInput = document.getElementById("simK");
    const kVal = document.getElementById("simKVal");
    const prOut = document.getElementById("simPrOut");
    function updatePR() {
      const k = Number(kInput.value);
      kVal.textContent = k;
      // Synthetic imbalanced PR curve: base prevalence 0.12, top precision decays as recall rises
      const prev = 0.12;
      let ap = 0;
      let trapz = 0;
      let prevR = 0;
      let prevP = 1.0;
      for (let i = 1; i <= k; i++) {
        const r = i / k;
        const p = prev + (0.38 - prev) * Math.pow(1 - r, 1.8);
        ap += (r - prevR) * p;
        trapz += (r - prevR) * ((p + prevP) / 2);
        prevR = r;
        prevP = p;
      }
      const gap = trapz - ap;
      prOut.innerHTML = `當模型僅輸出 <strong>${k}</strong> 個不重複機率階梯時：無插值階梯式 AP = <strong>${ap.toFixed(4)}</strong>、梯形面積 AUC-PRC = <strong>${trapz.toFixed(4)}</strong>，梯形樂觀膨脹落差 Δ = <strong class="${gap > 0.08 ? "num-neg" : "num-pos"}">+${gap.toFixed(4)}</strong>。${k <= 4 ? "（極少階梯造成嚴重斜線插值膨脹，正如 S-E1 在無剪枝 CART 上所見！）" : "（隨著不重複機率增加，梯形與階梯式 AP 逐漸收斂。）"}`;
    }
    kInput.addEventListener("input", updatePR);
    updatePR();

    // Simulator B: Constraint J(t)
    const apIn = document.getElementById("simAp");
    const rIn = document.getElementById("simR");
    const lamIn = document.getElementById("simLam");
    const regOut = document.getElementById("simRegOut");
    function updateReg() {
      const ap = Number(apIn.value);
      const rPct = Number(rIn.value);
      const r = rPct / 100;
      const lam = Number(lamIn.value);
      document.getElementById("simApVal").textContent = ap.toFixed(3);
      document.getElementById("simRVal").textContent = rPct.toFixed(0) + "%";
      const viol = Math.max(0, 0.005 - r, r - 0.30);
      const pen = lam * viol;
      const J = ap - pen;
      regOut.innerHTML = `觸發率違規量 = <strong>${(viol * 100).toFixed(1)}%</strong> ｜ 懲罰項 λ·viol = <strong>${pen.toFixed(4)}</strong> ｜ 最終目標值 <strong>J(t) = ${J.toFixed(4)}</strong>。${viol > 0 && lam > 0 ? "（超出 [0.5%, 30%] 區間被扣分，迫使 TPE 放棄常駐觸發的退化門檻！）" : viol === 0 ? "（落於 [0.5%, 30%] 合理區間內，懲罰為 0！）" : "（λ = 0 無約束，TPE 可任意讓 Lazy Class 退化而不受罰！）"}`;
    }
    apIn.addEventListener("input", updateReg);
    rIn.addEventListener("input", updateReg);
    lamIn.addEventListener("change", updateReg);
    updateReg();

    // Simulator C: Denormalization viewer for 5 projects
    const projSel = document.getElementById("denormProjSel");
    const projMeta = document.getElementById("denormProjMeta");
    const wrap = document.getElementById("denormTableWrap");
    function updateDenorm() {
      const proj = projSel.value;
      const rows = DATA.denorm_5_projects.filter((r) => r.project === proj);
      if (!rows.length) return;
      const v5 = rows[0].v5_rows;
      const grp = rows[0].size_group;
      const maxErr = Math.max(...rows.map((r) => Number(r.recon_max_err || 0)));
      projMeta.innerHTML = `v5 類別數：<strong>${Number(v5).toLocaleString()}</strong>（${esc(grp)}）｜ 最大反演誤差：<code>${maxErr.toExponential(2)}</code>`;
      const trs = rows
        .map(
          (r) => `<tr>
            <td><code>T${r.threshold_idx} (${esc(r.op)})</code></td>
            <td>${esc(r.smell)}</td>
            <td><code>${esc(r.raw_col)}</code></td>
            <td>${f3(r.wpdp_ours_norm)} / ${f3(r.cpdp_ours_norm)}</td>
            <td><strong>${f2(r.wpdp_ours_raw)} / ${f2(r.cpdp_ours_raw)}</strong></td>
            <td><code>${Number(r.recon_max_err).toExponential(2)}</code></td>
          </tr>`
        )
        .join("");
      wrap.innerHTML = `<table class="data-tbl"><thead><tr><th>門檻</th><th>對應氣味</th><th>實體度量</th><th>正規化 (WPDP / CPDP)</th><th>反正規化實體值 (WPDP / CPDP)</th><th>重建誤差</th></tr></thead><tbody>${trs}</tbody></table>`;
    }
    projSel.addEventListener("change", updateDenorm);
    updateDenorm();
  }

  // =========================================================================
  // UI Controls: Filter Chips, Search, Font Size, Tour, Lightbox, Mobile Menu
  // =========================================================================
  function bindUI() {
    // Table tabs
    const tabBar = document.getElementById("tableTabBar");
    tabBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      tabBar.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTableTab(btn.dataset.tab);
    });
    renderTableTab("t41");

    // Tag filter chips
    const chipBox = document.getElementById("filterChips");
    const allCards = () => Array.from(document.querySelectorAll("article.card"));
    CONTENT.tags.forEach((tag, idx) => {
      const count =
        tag === "全部"
          ? allCards().length
          : allCards().filter((c) => (c.dataset.tags || "").split(",").includes(tag)).length;
      const btn = document.createElement("button");
      btn.className = "chip" + (idx === 0 ? " active" : "");
      btn.innerHTML = `${esc(tag)}<span class="chip-count">${count}</span>`;
      btn.addEventListener("click", () => {
        chipBox.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        allCards().forEach((c) => {
          const ok = tag === "全部" || (c.dataset.tags || "").split(",").includes(tag);
          c.classList.toggle("hidden-by-filter", !ok);
        });
      });
      chipBox.appendChild(btn);
    });

    // Global Search
    const searchInput = document.getElementById("globalSearch");
    const searchPanel = document.getElementById("searchPanel");
    const searchSummary = document.getElementById("searchSummary");
    const searchList = document.getElementById("searchResultsList");
    const closeSearchBtn = document.getElementById("closeSearchBtn");
    const searchClear = document.getElementById("searchClear");
    const clearHighlightBtn = document.getElementById("clearHighlightBtn");

    function runSearch() {
      const raw = searchInput.value.trim();
      if (!raw) {
        searchPanel.classList.remove("open");
        return;
      }
      const lower = raw.toLowerCase();
      const terms = [lower];
      Object.entries(CONTENT.aliases).forEach(([k, arr]) => {
        if (lower.includes(k.toLowerCase())) arr.forEach((a) => terms.push(a.toLowerCase()));
      });
      const hits = [];
      allCards().forEach((c) => {
        const text = c.innerText || "";
        const low = text.toLowerCase();
        const matched = terms.find((t) => low.includes(t));
        if (matched) {
          const idx = low.indexOf(matched);
          const start = Math.max(0, idx - 35);
          const snip = text.slice(start, idx + 85).replace(/\s+/g, " ");
          hits.push({ id: c.id, title: c.dataset.title || c.id, snip });
        }
      });
      searchSummary.textContent = `「${raw}」共找到 ${hits.length} 張相關卡片`;
      searchList.innerHTML = hits.length
        ? hits
            .map(
              (h) => `<div class="search-hit" data-target="${esc(h.id)}">
                <div class="search-hit-title">${esc(h.title)}</div>
                <div class="search-hit-snip">…${esc(h.snip)}…</div>
              </div>`
            )
            .join("")
        : `<div style="color:var(--text-muted);font-size:14px;">查無符合項目，可嘗試搜尋「Con-TPE」「Lazy」「H1」「梯形」「jclouds」「FreeTSA」。</div>`;
      searchPanel.classList.add("open");
    }

    searchInput.addEventListener("input", runSearch);
    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      searchPanel.classList.remove("open");
    });
    closeSearchBtn.addEventListener("click", () => searchPanel.classList.remove("open"));
    clearHighlightBtn.addEventListener("click", () => searchPanel.classList.remove("open"));
    searchList.addEventListener("click", (e) => {
      const hit = e.target.closest(".search-hit");
      if (!hit) return;
      const target = document.getElementById(hit.dataset.target);
      if (target) {
        target.classList.remove("hidden-by-filter");
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === "Escape") {
        searchPanel.classList.remove("open");
        document.getElementById("lightbox").classList.remove("open");
      }
    });

    // Font size controls
    document.querySelectorAll(".font-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".font-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const sz = btn.dataset.font;
        if (sz === "md") document.documentElement.removeAttribute("data-font");
        else document.documentElement.setAttribute("data-font", sz);
      });
    });

    // Beginner tour steps
    const tourText = document.getElementById("tourProgressText");
    document.querySelectorAll(".tour-step").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tour-step").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        tourText.textContent = `進度 ${btn.dataset.step} / 5`;
        const t = document.getElementById(btn.dataset.target);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Lightbox for 8 figures
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCap");
    document.querySelectorAll(".fig-img-wrap").forEach((w) => {
      w.addEventListener("click", () => {
        lbImg.src = w.dataset.src;
        lbCap.textContent = w.dataset.cap;
        lb.classList.add("open");
      });
    });
    document.getElementById("lightboxClose").addEventListener("click", () => lb.classList.remove("open"));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) lb.classList.remove("open");
    });

    // Mobile sidebar toggle
    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");
    menuBtn.addEventListener("click", () => sidebar.classList.toggle("mobile-open"));
    sidebar.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => sidebar.classList.remove("mobile-open"))
    );
  }

  function init() {
    renderIntro();
    renderMethod();
    renderFormulas();
    renderFigures();
    renderTables();
    renderGlossary();
    renderQA();
    bindSimulators();
    bindUI();

    if (window.renderMathInElement) {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
