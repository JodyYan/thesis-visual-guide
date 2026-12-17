#!/usr/bin/env python3
"""Read-only data generator for thesis-visual-guide static website (rev2.6).
Reads ONLY from /home/antigravity/JodyYan/exp_supervised_tpe_ext/litesoft_tpe_v1/
(zero writes to the thesis repo) and generates ./data/site_data.js + copies
all 8 official rev2.6 300 DPI PNG figures into ./assets/figures/.
"""
import csv
import json
import shutil
from pathlib import Path

THESIS_ROOT = Path("/home/antigravity/JodyYan/exp_supervised_tpe_ext/litesoft_tpe_v1")
SITE_ROOT = Path(__file__).resolve().parent
DATA_OUT = SITE_ROOT / "data" / "site_data.js"
FIG_OUT = SITE_ROOT / "assets" / "figures"


def read_csv_rows(path: Path) -> list:
    with path.open("r", encoding="utf-8") as f:
        rows = []
        for row in csv.DictReader(f):
            parsed = {}
            for k, v in row.items():
                if v is None or v == "":
                    parsed[k] = None
                else:
                    try:
                        if "." in v or "e" in v.lower():
                            parsed[k] = float(v)
                        else:
                            parsed[k] = int(v)
                    except ValueError:
                        parsed[k] = v
            rows.append(parsed)
        return rows


def main():
    FIG_OUT.mkdir(parents=True, exist_ok=True)
    DATA_OUT.parent.mkdir(parents=True, exist_ok=True)
    (SITE_ROOT / ".nojekyll").write_text("", encoding="utf-8")

    # 1. Replace old figures with all 8 official rev2.6 300 DPI PNG figures
    for old_png in FIG_OUT.glob("*.png"):
        old_png.unlink()

    fig_files = sorted((THESIS_ROOT / "figures").glob("*.png"))
    assert len(fig_files) == 8, f"Expected 8 rev2.6 figures, found {len(fig_files)}"
    for fp in fig_files:
        shutil.copy2(fp, FIG_OUT / fp.name)

    # 2. Load canonical rev2.6 facts & status
    facts = json.loads((THESIS_ROOT / "results" / "facts_final.json").read_text(encoding="utf-8"))
    status = json.loads((THESIS_ROOT / "deliverables" / "STATUS_FINAL.json").read_text(encoding="utf-8"))

    # Table 4-1: Dev stage 12 candidates sorted by combined_dev_ap desc
    dev_rows = sorted(
        facts["dev_stage_summary"],
        key=lambda r: r["combined_dev_ap"],
        reverse=True,
    )

    # Table 4-2: Confirmatory H1-H4 with matched-pairs r
    matched_r = facts["surgical_rev"]["p1_1_matched_r"]
    h1_h4_rows = []
    for hid in ["H1", "H2", "H3", "H4"]:
        row = dict(facts["confirmatory_h1_h4"][hid])
        row["matched_rank_biserial_r"] = matched_r[hid]["matched_rank_biserial_r"]
        row["win_rate"] = matched_r[hid]["win_rate"]
        h1_h4_rows.append(row)

    # Tables 4-3 & 4-4: WPDP-DT & CPDP 0% (n=78, 9 strategies)
    strat_order = ["A", "B", "B-AP", "B-R", "S-E1", "S-BR", "Ours", "Ours-150", "C"]
    strat_labels = {
        "A": "固定基線 A",
        "B": "硬 TPE B",
        "B-AP": "B-AP (+O)",
        "B-R": "B-R (+O+R)",
        "S-E1": "S-E1 (僅軟)",
        "S-BR": "S-BR (軟+O+R)",
        "Ours": "★ Con-TPE (Ours, R+O+E)",
        "Ours-150": "Ours-150 (對等算力)",
        "C": "神經網路 C",
    }

    rt_wpdp = facts["runtime_wpdp"]
    rt_cpdp = facts["runtime_cpdp"]

    wpdp_n78 = []
    for s in strat_order:
        m = facts["wpdp_summary"][f"n78_test|DT|{s}"]
        rt = rt_wpdp[f"DT|{s}"]
        wpdp_n78.append({
            "strategy": s,
            "label": strat_labels[s],
            "ap": m["average_precision_mean"],
            "trapz": m["auc_prc_trapz_mean"],
            "roc": m["roc_auc_mean"],
            "f1": m["f1_mean"],
            "recall20": m["recall_at_20pct_loc_mean"],
            "sec": rt["mean_total_sec"],
            "speedup_vs_c": rt["speedup_vs_C"],
        })

    cpdp_n78 = []
    for s in strat_order:
        m = facts["cpdp_summary"][f"n78_test|{s}"]
        rt = rt_cpdp[s]
        cpdp_n78.append({
            "strategy": s,
            "label": strat_labels[s],
            "ap": m["average_precision_mean"],
            "trapz": m["auc_prc_trapz_mean"],
            "roc": m["roc_auc_mean"],
            "f1": m["f1_mean"],
            "recall20": m["recall_at_20pct_loc_mean"],
            "sec": rt["mean_total_amortized_sec"],
            "fold_search_sec": rt["mean_fold_search_sec"],
            "speedup_vs_c": rt["amortized_speedup_vs_C"],
        })

    # Appendix B: WPDP-NN (n=78)
    wpdp_nn_n78 = []
    for s, lbl in [("A-NN", "A-NN（固定＋NN）"), ("B-NN", "B-NN（硬 TPE＋NN）"), ("Ours-NN", "★ Ours-NN（Con-TPE＋NN）"), ("C-NN", "C-NN（聯合神經）")]:
        m = facts["wpdp_summary"][f"n78_test|NN|{s}"]
        rt = rt_wpdp[f"NN|{s}"]
        wpdp_nn_n78.append({
            "strategy": s,
            "label": lbl,
            "ap": m["average_precision_mean"],
            "trapz": m["auc_prc_trapz_mean"],
            "roc": m["roc_auc_mean"],
            "f1": m["f1_mean"],
            "recall20": m["recall_at_20pct_loc_mean"],
            "sec": rt["mean_total_sec"],
        })

    # Table 4-5: Ablation ladder (12-pair & 13-pair Holm)
    t45_raw = facts["surgical_rev"]["r2_1_table45_holm13"]
    ablation_keys = [
        "B-AP_vs_B",
        "B-R_vs_B-AP",
        "S-BR_vs_B-R",
        "Ours_vs_B-R",
        "Ours_vs_Ours-150",
        "Ours_vs_B",
        "Ours_vs_B-AP",
    ]
    ablation_rows = []
    for k in ablation_keys:
        w = t45_raw["wpdp"][k]
        c = t45_raw["cpdp"][k]
        ablation_rows.append({
            "key": k,
            "label": w["label"],
            "wpdp_diff": w["mean_diff"],
            "wpdp_ci_lo": w["boot_ci95_low"],
            "wpdp_ci_hi": w["boot_ci95_high"],
            "wpdp_p12": w.get("p_holm_12"),
            "wpdp_p13": w.get("p_holm_13"),
            "cpdp_diff": c["mean_diff"],
            "cpdp_ci_lo": c["boot_ci95_low"],
            "cpdp_ci_hi": c["boot_ci95_high"],
            "cpdp_p12": c.get("p_holm_12"),
            "cpdp_p13": c.get("p_holm_13"),
        })

    # Table 4-6: Trigger rates v5 (CSV + prior unconstrained ref)
    trig_rows = read_csv_rows(THESIS_ROOT / "results" / "diag" / "trigger_rates_v5.csv")
    prior_ref = facts["trigger_rates_v5"].get("Prior-Unconstrained-CPDP-B")
    if prior_ref:
        trig_rows.append({
            "strategy": "前期無約束基準（跨專案硬 TPE，歷史參照）",
            "lazy_class": prior_ref["lazy_class_rate"],
            "large_class": None,
            "god_class": None,
            "zero_vector_rate_all": prior_ref["zero_vector_rate_all"],
            "zero_vector_rate_excl_lazy": prior_ref["zero_vector_rate_excl_lazy"],
        })

    # Table 4-7: Threshold stability & ICC(1)
    icc_order = [
        ("WPDP_B", "WPDP-B (單一 50 次)"),
        ("WPDP_C", "WPDP-C (動態均檻)"),
        ("WPDP_Ours", "★ WPDP-Ours (K=3 集成)"),
        ("WPDP_Ours150", "WPDP-Ours-150 (單一 150 次)"),
        ("CPDP_B", "CPDP-B (單一 50 次)"),
        ("CPDP_C", "CPDP-C (來源均檻)"),
        ("CPDP_Ours", "★ CPDP-Ours (K=3 集成)"),
        ("CPDP_Ours150", "CPDP-Ours-150 (單一 150 次)"),
    ]
    icc_rows = []
    for k, lbl in icc_order:
        v = facts["threshold_stability_icc"][k]
        icc_rows.append({
            "key": k,
            "label": lbl,
            "cross_seed_sd": v.get("mean_pct_sd_cross_seed"),
            "cross_fold_sd": v.get("mean_pct_sd_cross_fold"),
            "mean_icc1": v.get("mean_icc1_pct"),
            "median_icc1": v.get("median_icc1_pct"),
            "n_pos": v.get("n_positive_icc1"),
        })

    # Table 4-8: PR discreteness
    pr_rows = read_csv_rows(THESIS_ROOT / "results" / "diag" / "pr_discreteness.csv")
    pr_spearman = {
        "wpdp": facts["pr_discreteness"]["wpdp_spearman"],
        "cpdp": facts["pr_discreteness"]["cpdp_spearman"],
    }

    # Table 4-9 & Appendix E: Denormalized rules for 5 projects (75 rows)
    denorm_rows = read_csv_rows(THESIS_ROOT / "results" / "diag" / "denormalized_rules_5_projects.csv")

    # Table 4-10: Seed 11 sensitivity
    s11 = facts["sensitivity_seed11"]
    sens_rows = [
        {"setting": "WPDP-DT: Con-TPE (Ours, 基準 [0.5%, 30%])", "n78_ap": s11["Ours_WPDP_DT_s11"]["n78_ap_mean"], "n98_ap": s11["Ours_WPDP_DT_s11"]["n98_ap_mean"], "sec": f"{rt_wpdp['DT|Ours']['mean_total_sec']:.2f} s (3種子均)", "note": "主對照基準"},
        {"setting": "WPDP-DT: 基線 C (2-1-1 層, bs=256)", "n78_ap": s11["C_baseline_WPDP_DT_s11"]["n78_ap_mean"], "n98_ap": s11["C_baseline_WPDP_DT_s11"]["n98_ap_mean"], "sec": f"{rt_wpdp['DT|C']['mean_total_sec']:.2f} s (3種子均)", "note": "主神經基線"},
        {"setting": "WPDP-DT: C-paper (2-2-2 層, bs=8192)", "n78_ap": s11["C_paper_WPDP_DT_s11"]["n78_ap_mean"], "n98_ap": s11["C_paper_WPDP_DT_s11"]["n98_ap_mean"], "sec": f"{s11['C_paper_WPDP_DT_s11']['mean_sec']:.2f} s", "note": "較基線 C 更弱且更慢"},
        {"setting": "WPDP-DT: Bounds-[1%, 20%]", "n78_ap": s11["Bounds_1_20_WPDP_s11"]["n78_ap_mean"], "n98_ap": s11["Bounds_1_20_WPDP_s11"]["n98_ap_mean"], "sec": f"{s11['Bounds_1_20_WPDP_s11']['mean_sec']:.2f} s", "note": "仍優於 C，略低於預設"},
        {"setting": "CPDP 0%: Con-TPE (Ours, 基準 [0.5%, 30%])", "n78_ap": s11["Ours_CPDP_s11"]["n78_ap_mean"], "n98_ap": s11["Ours_CPDP_s11"]["n98_ap_mean"], "sec": f"{rt_cpdp['Ours']['mean_fold_search_sec']:.2f} s/折 (3種子均)", "note": "主對照基準"},
        {"setting": "CPDP 0%: 基線 C (5k 池, 2-1-1 層)", "n78_ap": s11["C_baseline_CPDP_s11"]["n78_ap_mean"], "n98_ap": s11["C_baseline_CPDP_s11"]["n98_ap_mean"], "sec": f"{rt_cpdp['C']['mean_fold_search_sec']:.2f} s/折 (3種子均)", "note": "主神經基線"},
        {"setting": "CPDP 0%: C-paper (5k 池, 2-2-2 層, bs=8192)", "n78_ap": s11["C_paper_CPDP_s11"]["n78_ap_mean"], "n98_ap": s11["C_paper_CPDP_s11"]["n98_ap_mean"], "sec": f"{s11['C_paper_CPDP_s11']['mean_fold_search_sec']:.2f} s/折", "note": "大幅落後基線 C 與 Con-TPE"},
        {"setting": "CPDP 0%: C-fullpool (全量來源池)", "n78_ap": s11["C_fullpool_CPDP_s11"]["n78_ap_mean"], "n98_ap": s11["C_fullpool_CPDP_s11"]["n98_ap_mean"], "sec": f"{s11['C_fullpool_CPDP_s11']['mean_fold_search_sec']:.2f} s/折", "note": "僅微增 +0.0020，仍輸 Con-TPE"},
        {"setting": "CPDP 0%: Bounds-[1%, 20%]", "n78_ap": s11["Bounds_1_20_CPDP_s11"]["n78_ap_mean"], "n98_ap": s11["Bounds_1_20_CPDP_s11"]["n98_ap_mean"], "sec": f"{s11['Bounds_1_20_CPDP_s11']['mean_fold_search_sec']:.2f} s/折", "note": "約束過緊折損跨專案遷移"},
    ]

    payload = {
        "meta": {
            "version": status["version"],
            "generated_utc": status["generated_utc"],
            "pdf_pages": status["gates"]["T8"]["pdf_pages"],
            "blank_pages": status["gates"]["T8"]["blank_pages"],
            "n_figures": len(fig_files),
            "n_data_tables": 21,
            "verified_refs": status["gates"]["T5"]["verified_references"],
            "ast_violations": status["gates"]["T6"]["ast_violations"],
            "overall_status": status["overall_status"],
            "dev_freetsa_utc": status["gates"]["T1"]["dev"]["freetsa_utc"],
            "formal_freetsa_utc": status["gates"]["T1"]["formal"]["freetsa_utc"],
            "guard_dev": status["gates"]["T2"]["dev_guard_calls"],
            "guard_formal": status["gates"]["T2"]["formal_guard_calls"],
            "guard_stress": status["gates"]["T2"]["stress_passed"],
            "guard_total": status["gates"]["T2"]["dev_guard_calls"] + status["gates"]["T2"]["formal_guard_calls"] + status["gates"]["T2"]["stress_passed"],
            "denorm_max_err": status["gates"]["T4"]["denorm_5_projects_max_err"],
        },
        "dev_stage": dev_rows,
        "confirmatory_h1_h4": h1_h4_rows,
        "wpdp_n78": wpdp_n78,
        "cpdp_n78": cpdp_n78,
        "wpdp_nn_n78": wpdp_nn_n78,
        "ablation_t45": ablation_rows,
        "trigger_rates_v5": trig_rows,
        "icc_t47": icc_rows,
        "pr_discreteness": pr_rows,
        "pr_spearman": pr_spearman,
        "denorm_5_projects": denorm_rows,
        "sensitivity_s11": sens_rows,
        "gates": status["gates"],
    }

    DATA_OUT.write_text(
        "// Auto-generated read-only from litesoft_tpe_v1 (rev2.6)\nwindow.SITE_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"Generated {DATA_OUT} ({DATA_OUT.stat().st_size:,} bytes) and copied {len(fig_files)} rev2.6 figures.")


if __name__ == "__main__":
    main()
