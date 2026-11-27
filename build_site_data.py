#!/usr/bin/env python3
"""Read-only data generator for thesis-visual-guide static website.
Reads ONLY from /Users/jodyyan/Desktop/thesis/ (zero writes to thesis repo)
and generates ./data/site_data.js + copies ./assets/figures/*.png + .nojekyll.
"""
import hashlib
import json
import shutil
from pathlib import Path
import pandas as pd

THESIS_ROOT = Path("/Users/jodyyan/Desktop/thesis")
SITE_ROOT = Path(__file__).resolve().parent
DATA_OUT = SITE_ROOT / "data" / "site_data.js"
FIG_OUT = SITE_ROOT / "assets" / "figures"

TAB = THESIS_ROOT / "results" / "tables"


def clean_records(df: pd.DataFrame) -> list:
    recs = df.to_dict(orient="records")
    out = []
    for r in recs:
        clean = {}
        for k, v in r.items():
            if pd.isna(v):
                clean[k] = None
            elif hasattr(v, "item"):
                clean[k] = v.item()
            else:
                clean[k] = v
        out.append(clean)
    return out


def main():
    FIG_OUT.mkdir(parents=True, exist_ok=True)
    DATA_OUT.parent.mkdir(parents=True, exist_ok=True)
    (SITE_ROOT / ".nojekyll").write_text("", encoding="utf-8")

    # 1. Copy all 8 original 300 dpi figures read-only
    fig_files = sorted((THESIS_ROOT / "results" / "figures").glob("*.png"))
    assert len(fig_files) == 8, f"Expected 8 figures, found {len(fig_files)}"
    for fp in fig_files:
        shutil.copy2(fp, FIG_OUT / fp.name)

    # 2. Load canonical facts & CSVs
    facts = json.loads((THESIS_ROOT / "results" / "facts.json").read_text(encoding="utf-8"))
    data_facts = json.loads((THESIS_ROOT / "data" / "data_facts.json").read_text(encoding="utf-8"))
    pf_meta = json.loads((THESIS_ROOT / "plan_freeze" / "plan_freeze.json").read_text(encoding="utf-8"))
    pf_chk = json.loads((THESIS_ROOT / "plan_freeze" / "check_plan_freeze_poststart.json").read_text(encoding="utf-8"))
    pf_sha = hashlib.sha256((THESIS_ROOT / "plan_freeze" / "plan_freeze.json").read_bytes()).hexdigest()

    # Merge 98 Apache per-project results + train/test counts (Tables C-1, C-2, I-1)
    pp_df = pd.read_csv(TAB / "per_project_results.csv").sort_values("Project")
    tr_p1 = pd.read_csv(THESIS_ROOT / "data" / "p1" / "per_project_train.csv")
    te_p1 = pd.read_csv(THESIS_ROOT / "data" / "p1" / "per_project_test.csv")
    pp_merged = pp_df.merge(
        tr_p1.rename(columns={"rows": "train_rows", "defects": "train_defects", "prevalence": "train_prev"}),
        on="Project", how="left"
    ).merge(
        te_p1.rename(columns={"rows": "test_rows", "defects": "test_defects", "prevalence": "test_prev"}),
        on="Project", how="left"
    )

    # External 33 Ferenc projects (Table E-1)
    ext_pp = pd.read_csv(TAB / "external_ferenc_per_project.csv")
    ext_meta = pd.read_csv(THESIS_ROOT / "results" / "external" / "external_projects_meta.csv")
    ext_33 = ext_pp[ext_pp["mode"] == "same_name_excluded"].merge(
        ext_meta[["project", "n_classes", "prevalence"]], on="project", how="left"
    ).sort_values(["track", "project"])

    # External summary (Table 4-5 deduplicated)
    ext_sum = pd.read_csv(TAB / "external_ferenc_summary.csv")
    ext_sum = ext_sum[~((ext_sum["mode"] == "unexcluded_control") & (ext_sum["track"] == "track2_non_overlap"))]

    # Label perturbation sorted (Table F-2)
    lp_df = pd.read_csv(TAB / "label_perturbation_table.csv")
    lp_order = ["perturb_5pct", "perturb_10pct", "perturb_20pct", "random_shuffle", "oracle_positive_control"]
    lp_sorted = pd.concat([lp_df[lp_df["mode"] == m] for m in lp_order if m in set(lp_df["mode"])], ignore_index=True)

    # Family summary (Table F-5)
    fam_df = pd.read_csv(TAB / "family_members.csv")
    fam_grp = fam_df.groupby("family", as_index=False).agg(
        n_proj=("Project", "count"), mean_A=("A", "mean"), mean_B=("B", "mean"), mean_TG=("TG_B_minus_A", "mean")
    )
    multi_fam = fam_grp[fam_grp["n_proj"] > 1].sort_values(["n_proj", "family"], ascending=[False, True])
    single_fams = fam_df[fam_df["family"].isin(fam_grp[fam_grp["n_proj"] == 1]["family"])]
    fam_rows = clean_records(multi_fam)
    fam_rows.append({
        "family": "單一專案家族（73 族）",
        "n_proj": 73,
        "mean_A": float(single_fams["A"].mean()),
        "mean_B": float(single_fams["B"].mean()),
        "mean_TG": float(single_fams["TG_B_minus_A"].mean()),
    })

    # Legacy comparison top 10 discrepancies (Table F-6)
    leg_df = pd.read_csv(THESIS_ROOT / "legacy_comparison.csv")
    leg_df["abs_delta"] = leg_df["delta_new_minus_legacy"].abs()
    leg_top10 = leg_df.sort_values("abs_delta", ascending=False).head(10).drop(columns=["abs_delta"])

    # Hypotheses split by metric (Tables 4-3A, 4-3B)
    hyp_df = pd.read_csv(TAB / "hypothesis_tests.csv")

    payload = {
        "meta": {
            "version": "v20 (good-011)",
            "generated_from": "results/facts.json & results/tables/*.csv",
            "pdf_pages": 58,
            "n_figures": len(fig_files),
            "n_tables": 28,
        },
        "facts": facts,
        "data_stats": data_facts["project_stats_test"],
        "plan_freeze": {
            "freeze_tag": pf_meta["freeze_tag"],
            "git_commit": pf_meta["git_commit"],
            "freeze_time": pf_meta["freeze_time"],
            "tsa_name": pf_meta["tsa_name"],
            "tsa_url": pf_meta["tsa_url"],
            "tsa_time": str(pf_chk["info"]["tsa_time"]),
            "first_shard_time": str(pf_chk["info"]["first_shard_created_at"]),
            "sha256": pf_sha,
        },
        "strategy_performance": clean_records(pd.read_csv(TAB / "strategy_performance.csv")),
        "mashiach_2x2": clean_records(pd.read_csv(TAB / "mashiach_2x2_table.csv")),
        "hypotheses_trapz": clean_records(hyp_df[hyp_df["metric"] == "auc_prc_trapz"]),
        "hypotheses_ap": clean_records(hyp_df[hyp_df["metric"] == "average_precision"]),
        "arch_7": clean_records(pd.read_csv(TAB / "arch_7_table.csv")),
        "external_summary": clean_records(ext_sum),
        "thresholds": clean_records(pd.read_csv(TAB / "thresholds_and_trigger_rates.csv")),
        "stratification": clean_records(pd.read_csv(TAB / "stratification_table.csv")),
        "extreme_projects": clean_records(pd.read_csv(TAB / "extreme_projects.csv")),
        "per_project": clean_records(pp_merged),
        "external_projects": clean_records(ext_33),
        "pool_k": clean_records(pd.read_csv(TAB / "pool_k_table.csv")),
        "label_perturbation": clean_records(lp_sorted),
        "tpe_trials": clean_records(pd.read_csv(TAB / "tpe_trials_table.csv")),
        "knn_tie": clean_records(pd.read_csv(TAB / "knn_tie_table.csv")),
        "family_summary": fam_rows,
        "legacy_top10": clean_records(leg_top10),
        "params_in_code": clean_records(pd.read_csv(THESIS_ROOT / "config" / "params_in_code.csv", keep_default_na=False)),
    }

    js_txt = "// Auto-generated by build_site_data.py from results/facts.json & results/tables/*.csv (zero manual edits)\n"
    js_txt += "window.SITE_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    DATA_OUT.write_text(js_txt, encoding="utf-8")
    print(f"Wrote {DATA_OUT} ({DATA_OUT.stat().st_size/1024:.1f} KB) and copied {len(fig_files)} figures to {FIG_OUT}")


if __name__ == "__main__":
    main()
