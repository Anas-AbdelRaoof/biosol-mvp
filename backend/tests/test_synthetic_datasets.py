import pytest
import pandas as pd
import os
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

SYNTHETIC_FILES = [
    "data/synthetic_rnaseq_mouse.csv",
    "data/synthetic_microarray_human.csv",
    "data/synthetic_singlecell_subset.csv"
]

@pytest.mark.parametrize("filepath", SYNTHETIC_FILES)
def test_full_pipeline_on_synthetic_data(filepath):
    """
    Tests the complete BioSol analytical pipeline on each synthetic dataset:
    1. Upload CSV
    2. File Info & File ND (Overview)
    3. Cleaning (NaN replacement with mean/zero)
    4. Gene Filtering
    5. Log2 Transformation
    6. Visualizations (Box plot, Correlation heatmap, PCA plot)
    7. Differential Expression Analysis (DEG)
    8. Volcano Plot
    """
    assert os.path.exists(filepath), f"Synthetic file {filepath} does not exist."

    with open(filepath, "rb") as f:
        file_bytes = f.read()

    filename = os.path.basename(filepath)

    # 1. Upload
    response = client.post(
        "/api/upload",
        files={"file": (filename, file_bytes, "text/csv")}
    )
    assert response.status_code == 200, f"Upload failed for {filename}: {response.text}"
    upload_data = response.json()
    assert upload_data["filename"] == filename
    assert upload_data["rows"] > 0
    assert upload_data["columns"] > 0

    # 2. Overview: File info and ND
    res_info = client.get("/api/overview/info")
    assert res_info.status_code == 200
    assert "entries" in res_info.json()["info"]

    res_nd = client.get("/api/overview/nd")
    assert res_nd.status_code == 200
    assert "Average" in res_nd.json()["nd"]

    # 3. Cleaning (Testing NaN handling)
    res_clean = client.post("/api/cleaning/clean", json={"columns": "numerical", "method": "mean"})
    assert res_clean.status_code == 200
    assert res_clean.json()["rows"] == upload_data["rows"]

    # 4. Filter genes
    res_filter = client.post("/api/cleaning/filter", json={"x_min_expr": 1.0, "y_min_samples": 1})
    assert res_filter.status_code == 200
    assert "rows" in res_filter.json()

    # 5. Transform (Log2)
    res_trans = client.post("/api/cleaning/transform", json={"columns": "numerical"})
    assert res_trans.status_code == 200
    assert "rows" in res_trans.json()

    # 6. Visualizations
    res_box = client.get("/api/viz/boxplot")
    assert res_box.status_code == 200
    assert "data" in res_box.json()

    res_heat = client.post("/api/viz/heatmap", json={"method": "pearson"})
    assert res_heat.status_code == 200
    assert "data" in res_heat.json()

    # Determine numeric columns for PCA and DEG groups
    df_current = pd.read_csv(filepath)
    numeric_cols = df_current.select_dtypes(include=[object]).columns.tolist() # wait, numeric columns
    numeric_cols = [c for c in df_current.columns if c != df_current.columns[0]]
    
    half = len(numeric_cols) // 2
    control_cols = numeric_cols[:half]
    treatment_cols = numeric_cols[half:]

    group_mapping = {col: "Control" for col in control_cols}
    group_mapping.update({col: "Treatment" for col in treatment_cols})

    res_pca = client.post("/api/viz/pca", json={"group_mapping": group_mapping})
    assert res_pca.status_code == 200
    assert "data" in res_pca.json()

    # 7. Differential Expression Analysis (DEG)
    res_deg = client.post("/api/analysis/deg", json={
        "control_cols": control_cols,
        "treatment_cols": treatment_cols
    })
    assert res_deg.status_code == 200
    deg_results = res_deg.json()["deg_results"]
    assert isinstance(deg_results, list)
    assert len(deg_results) > 0

    # 8. Volcano Plot
    res_volcano = client.post("/api/analysis/volcano", json={
        "deg_results": deg_results,
        "p_threshold": 0.05,
        "fc_threshold": 0.5
    })
    assert res_volcano.status_code == 200
    assert "data" in res_volcano.json()
