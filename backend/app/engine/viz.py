import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import plotly.utils
import json
from sklearn.decomposition import PCA
from typing import List, Optional, Dict, Any

def generate_box_plot(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Creates a boxplot for each numeric column to compare/show each other.
    Returns a Plotly figure dictionary (JSON-serializable).
    """
    if df.empty:
        raise ValueError("DataFrame is empty")

    numeric_df = df.select_dtypes(include=[np.number])
    if numeric_df.empty:
        raise ValueError("No numeric columns available for box plot")

    fig = px.box(
        data_frame=numeric_df,
        title="Gene Expression Distribution Box Plot",
        labels={"variable": "Samples / Columns", "value": "Expression Value"}
    )
    fig.update_layout(
        template="plotly_white",
        xaxis_title="Samples / Columns",
        yaxis_title="Expression Value",
        font=dict(family="Arial", size=12)
    )
    return json.loads(json.dumps(fig.to_dict(), cls=plotly.utils.PlotlyJSONEncoder))

def generate_correlation_heatmap(df: pd.DataFrame, method: str = "pearson") -> Dict[str, Any]:
    """
    Calculates correlation heatmap using method X (Pearson, Spearman, etc.).
    Uses df.corr(method=X) and generates a colored interactive heatmap using Plotly.
    """
    if df.empty:
        raise ValueError("DataFrame is empty")

    numeric_df = df.select_dtypes(include=[np.number])
    if numeric_df.empty:
        raise ValueError("No numeric columns available for correlation heatmap")

    corr_matrix = numeric_df.corr(method=method)

    fig = px.imshow(
        corr_matrix,
        text_auto=True,
        aspect="auto",
        color_continuous_scale="RdBu_r",
        title=f"Sample Correlation Heatmap ({method.capitalize()})"
    )
    fig.update_layout(
        template="plotly_white",
        font=dict(family="Arial", size=12)
    )
    return json.loads(json.dumps(fig.to_dict(), cls=plotly.utils.PlotlyJSONEncoder))

def generate_pca_plot(df: pd.DataFrame, group_mapping: Optional[Dict[str, str]] = None, sample_group_column: Optional[str] = None) -> Dict[str, Any]:
    """
    PCA plot grouped by [X].
    X is the list of sample groups or conditions (like Control vs Treatment) assigned to color dots.
    Uses sklearn.decomposition.PCA to compress thousands of genes into two dimensions.
    """
    if df.empty:
        raise ValueError("DataFrame is empty")

    numeric_df = df.select_dtypes(include=[np.number])
    if numeric_df.empty:
        raise ValueError("No numeric columns available for PCA")

    # Transpose so samples are rows and genes are features (columns)
    X_data = numeric_df.T

    if X_data.shape[0] < 2:
        raise ValueError("At least 2 samples are required to perform PCA")

    pca = PCA(n_components=2)
    principal_components = pca.fit_transform(X_data)
    explained_variance = pca.explained_variance_ratio_

    pca_df = pd.DataFrame(
        data=principal_components,
        index=X_data.index,
        columns=["PC1", "PC2"]
    )

    groups = []
    if group_mapping:
        pca_df["Group"] = pca_df.index.map(str).map(group_mapping).fillna("Unknown")
    else:
        groups = [name.split('_')[0] if isinstance(name, str) and '_' in str(name) else "Sample" for name in pca_df.index]
        pca_df["Group"] = groups

    pca_df["Sample"] = pca_df.index.astype(str)

    fig = px.scatter(
        pca_df,
        x="PC1",
        y="PC2",
        color="Group",
        text="Sample",
        title="PCA Plot of Samples",
        labels={
            "PC1": f"PC1 ({explained_variance[0]*100:.1f}% Variance)",
            "PC2": f"PC2 ({explained_variance[1]*100:.1f}% Variance)"
        }
    )
    fig.update_traces(textposition='top center', marker=dict(size=12))
    fig.update_layout(
        template="plotly_white",
        font=dict(family="Arial", size=12)
    )
    return json.loads(json.dumps(fig.to_dict(), cls=plotly.utils.PlotlyJSONEncoder))
