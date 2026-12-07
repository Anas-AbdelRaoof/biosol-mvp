import pandas as pd
import numpy as np
from scipy import stats
import plotly.express as px
import plotly.graph_objects as go
import plotly.utils
import json
from typing import List, Dict, Any, Union

def differential_expression_analysis(
    df: pd.DataFrame, 
    control_cols: List[str], 
    treatment_cols: List[str]
) -> List[Dict[str, Any]]:
    """
    Differential expression (DEG) between [X] and [Y].
    X is the list of columns for the Control group and Y is the list of columns for the Treatment group.
    Uses scipy.stats.ttest_ind and fold-change calculations to compare the two groups.
    Returns a list of records/dictionary containing Gene ID, Fold Change, Log2 Fold Change, P-value, etc.,
    sorted by significance (p-value).
    """
    if df.empty:
        raise ValueError("DataFrame is empty")

    if not control_cols or not treatment_cols:
        raise ValueError("Control and Treatment columns must be provided")

    # Ensure all columns exist in df
    for col in control_cols + treatment_cols:
        if col not in df.columns:
            raise ValueError(f"Column '{col}' not found in DataFrame")

    gene_id_col = df.columns[0]
    results = []

    for idx, row in df.iterrows():
        gene_id = row[gene_id_col]
        
        control_vals = pd.to_numeric(row[control_cols], errors='coerce').values
        treatment_vals = pd.to_numeric(row[treatment_cols], errors='coerce').values

        # Drop NaNs if any
        control_vals = control_vals[~np.isnan(control_vals)]
        treatment_vals = treatment_vals[~np.isnan(treatment_vals)]

        if len(control_vals) < 1 or len(treatment_vals) < 1:
            continue

        # Calculate means
        mean_control = np.mean(control_vals)
        mean_treatment = np.mean(treatment_vals)

        # Fold change calculation (Treatment / Control)
        # Adding a small pseudocount to avoid division by zero
        fold_change = (mean_treatment + 1e-6) / (mean_control + 1e-6)
        log2_fc = np.log2(fold_change) if fold_change > 0 else 0.0

        # T-test if sufficient variance/samples
        if len(control_vals) > 1 and len(treatment_vals) > 1:
            try:
                stat_val, p_val = stats.ttest_ind(treatment_vals, control_vals, equal_var=False)
                if np.isnan(p_val):
                    p_val = 1.0
            except Exception:
                p_val = 1.0
        else:
            p_val = 1.0

        results.append({
            "Gene ID": str(gene_id),
            "Mean Control": float(mean_control),
            "Mean Treatment": float(mean_treatment),
            "Fold Change": float(fold_change),
            "Log2 Fold Change": float(log2_fc),
            "P-value": float(p_val),
            "-Log10 P-value": float(-np.log10(p_val)) if p_val > 0 else 0.0
        })

    # Convert to DataFrame to sort and return
    res_df = pd.DataFrame(results)
    if not res_df.empty:
        res_df = res_df.sort_values(by="P-value", ascending=True)
    
    return res_df.to_dict(orient="records")

def generate_volcano_plot(
    deg_results: List[Dict[str, Any]], 
    p_threshold: float = 0.05, 
    fc_threshold: float = 1.0
) -> Dict[str, Any]:
    """
    Volcano plot using [X] and [Y].
    X is the p-value threshold (e.g., 0.05) and Y is the fold-change threshold (e.g., 1.0 - Log2 FC threshold).
    Uses Plotly to generate an interactive scatter plot where x-axis is Log2 Fold Change and y-axis is -Log10 P-value.
    Upregulated genes = red dots, Downregulated genes = blue dots, Others = grey dots.
    """
    if not deg_results:
        raise ValueError("DEG results data is empty")

    deg_df = pd.DataFrame(deg_results)

    if "Log2 Fold Change" not in deg_df.columns or "P-value" not in deg_df.columns:
        raise ValueError("DEG results must contain 'Log2 Fold Change' and 'P-value' columns")

    # Categorize regulation
    def categorize(row):
        p = row["P-value"]
        log2fc = row["Log2 Fold Change"]
        if p < p_threshold and log2fc >= fc_threshold:
            return "Upregulated"
        elif p < p_threshold and log2fc <= -fc_threshold:
            return "Downregulated"
        else:
            return "Not Significant"

    deg_df["Regulation"] = deg_df.apply(categorize, axis=1)

    color_map = {
        "Upregulated": "#e74c3c",      # Red
        "Downregulated": "#3498db",    # Blue
        "Not Significant": "#95a5a6"   # Grey
    }

    fig = px.scatter(
        deg_df,
        x="Log2 Fold Change",
        y="-Log10 P-value",
        color="Regulation",
        color_discrete_map=color_map,
        hover_data=["Gene ID", "P-value", "Fold Change"],
        title=f"Volcano Plot (p < {p_threshold}, |Log2 FC| >= {fc_threshold})"
    )

    # Add threshold lines
    fig.add_hline(
        y=-np.log10(p_threshold), 
        line_dash="dash", 
        line_color="gray",
        annotation_text=f"P-value threshold ({p_threshold})"
    )
    fig.add_vline(
        x=fc_threshold, 
        line_dash="dash", 
        line_color="gray",
        annotation_text=f"Log2 FC (+{fc_threshold})"
    )
    fig.add_vline(
        x=-fc_threshold, 
        line_dash="dash", 
        line_color="gray",
        annotation_text=f"Log2 FC (-{fc_threshold})"
    )

    fig.update_layout(
        template="plotly_white",
        xaxis_title="Log2 Fold Change",
        yaxis_title="-Log10 P-value",
        font=dict(family="Arial", size=12)
    )

    return json.loads(json.dumps(fig.to_dict(), cls=plotly.utils.PlotlyJSONEncoder))
