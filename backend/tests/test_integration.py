import pytest
from fastapi.testclient import TestClient
import pandas as pd
import io
import sys
import os

# Ensure backend directory is in path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.main import app

client = TestClient(app)

def test_biologist_workflow_integration():
    """
    Pretend to be a biologist using the BioSol app end-to-end:
    1. Upload CSV file.
    2. Request File Info (overview).
    3. Request File ND (numerical description).
    4. Clean columns (replace NaN with zero).
    5. Filter genes (by counts and samples).
    6. Transform columns (Log2).
    7. Generate Box Plot.
    8. Generate Correlation Heatmap.
    9. Generate PCA Plot.
    10. Perform Differential Expression (DEG).
    11. Generate Volcano Plot.
    """
    # 1. Upload CSV file
    csv_data = "Gene_ID,Control_1,Control_2,Treatment_1,Treatment_2\n" \
               "BRCA1,10.5,12.0,45.2,48.1\n" \
               "TP53,100.0,105.0,12.0,14.5\n" \
               "EGFR,5.0,6.0,85.0,90.2\n" \
               "GAPDH,25.0,24.0,26.0,25.5\n"
    
    response = client.post(
        "/api/upload",
        files={"file": ("genetic_data.csv", io.BytesIO(csv_data.encode("utf-8")), "text/csv")}
    )
    assert response.status_code == 200
    upload_json = response.json()
    assert upload_json["filename"] == "genetic_data.csv"
    assert upload_json["rows"] == 4
    assert upload_json["columns"] == 5

    # 2. File Info overview
    res_info = client.get("/api/overview/info")
    assert res_info.status_code == 200
    assert "RangeIndex: 4 entries" in res_info.json()["info"]

    # 3. File ND overview
    res_nd = client.get("/api/overview/nd")
    assert res_nd.status_code == 200
    assert "Average" in res_nd.json()["nd"]

    # 4. Clean column
    res_clean = client.post("/api/cleaning/clean", json={"columns": "all", "method": "zero"})
    assert res_clean.status_code == 200
    assert res_clean.json()["rows"] == 4

    # 5. Filter genes
    res_filter = client.post("/api/cleaning/filter", json={"x_min_expr": 5.0, "y_min_samples": 2})
    assert res_filter.status_code == 200
    assert "rows" in res_filter.json()

    # 6. Transform column (Log2)
    res_trans = client.post("/api/cleaning/transform", json={"columns": "all"})
    assert res_trans.status_code == 200
    assert "rows" in res_trans.json()

    # 7. Box Plot
    res_box = client.get("/api/viz/boxplot")
    assert res_box.status_code == 200
    assert "data" in res_box.json()

    # 8. Correlation Heatmap
    res_heat = client.post("/api/viz/heatmap", json={"method": "pearson"})
    assert res_heat.status_code == 200
    assert "data" in res_heat.json()

    # 9. PCA Plot
    res_pca = client.post("/api/viz/pca", json={"group_mapping": {"Control_1": "Control", "Control_2": "Control", "Treatment_1": "Treatment", "Treatment_2": "Treatment"}})
    assert res_pca.status_code == 200
    assert "data" in res_pca.json()

    # 10. Differential Expression (DEG)
    res_deg = client.post("/api/analysis/deg", json={"control_cols": ["Control_1", "Control_2"], "treatment_cols": ["Treatment_1", "Treatment_2"]})
    assert res_deg.status_code == 200
    deg_results = res_deg.json()["deg_results"]
    assert len(deg_results) > 0
    assert "Gene ID" in deg_results[0]

    # 11. Volcano Plot
    res_volcano = client.post("/api/analysis/volcano", json={"deg_results": deg_results, "p_threshold": 0.05, "fc_threshold": 1.0})
    assert res_volcano.status_code == 200
    assert "data" in res_volcano.json()
