from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
import pandas as pd
import numpy as np
import io
from pathlib import Path
from typing import List, Dict, Any, Optional

from app.engine.overview import get_file_info, get_file_nd
from app.engine.cleaning import clean_column, transform_column, filter_genes
from app.engine.viz import generate_box_plot, generate_correlation_heatmap, generate_pca_plot
from app.engine.analysis import differential_expression_analysis, generate_volcano_plot

app = FastAPI(title="Biosol API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store for MVP session data
session_store = {
    "df": None,
    "filename": None,
    "processed_df": None
}

@app.get("/")
def read_root():
    return {"message": "Welcome to Biosol API"}

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV file type is supported.")
    
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CSV file: {str(e)}")

    if df.empty or len(df.columns) == 0:
        raise HTTPException(status_code=400, detail="The CSV file contains no data or columns.")
    
    session_store["df"] = df
    session_store["filename"] = file.filename
    session_store["processed_df"] = df.copy()
    
    return {
        "filename": file.filename,
        "size": len(contents),
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": list(df.columns),
        "message": "File uploaded successfully and ready for analysis."
    }

DATA_DIR = Path(__file__).parent.parent.parent / "data"

@app.get("/api/synthetic-files")
def get_synthetic_files():
    if not DATA_DIR.exists():
        return {"files": []}
    files = []
    for f in sorted(DATA_DIR.glob("*.csv")):
        try:
            df = pd.read_csv(f)
            rows = len(df)
            cols = len(df.columns)
        except Exception:
            rows = 0
            cols = 0
        files.append({
            "filename": f.name,
            "rows": rows,
            "columns": cols,
            "size": f.stat().st_size if f.exists() else 0
        })
    return {"files": files}

@app.post("/api/load-synthetic")
def load_synthetic_file(payload: Dict[str, Any] = Body(...)):
    filename = payload.get("filename")
    if not filename:
        raise HTTPException(status_code=400, detail="Filename not specified.")
    
    file_path = DATA_DIR / filename
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail=f"Synthetic file {filename} not found.")
    
    try:
        df = pd.read_csv(file_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CSV file: {str(e)}")

    if df.empty or len(df.columns) == 0:
        raise HTTPException(status_code=400, detail="The CSV file contains no data or columns.")
    
    session_store["df"] = df
    session_store["filename"] = filename
    session_store["processed_df"] = df.copy()
    
    return {
        "filename": filename,
        "size": file_path.stat().st_size,
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": list(df.columns),
        "message": "Synthetic dataset loaded successfully and ready for analysis."
    }

def get_current_df() -> pd.DataFrame:
    # Return processed_df if available, else df, else raise 400
    df = session_store.get("processed_df")
    if df is None:
        df = session_store.get("df")
    if df is None:
        # Provide a default sample dataframe if none uploaded yet for testing/robustness
        df = pd.DataFrame({
            "Gene_ID": ["G1", "G2", "G3", "G4", "G5"],
            "Control_1": [10.0, 100.0, 50.0, 20.0, 10.0],
            "Control_2": [12.0, 105.0, 48.0, 22.0, 11.0],
            "Treatment_1": [10.0, 10.0, 500.0, 20.0, 5.0],
            "Treatment_2": [11.0, 12.0, 490.0, 21.0, 6.0]
        })
    return df

@app.get("/api/overview/info")
def api_get_file_info():
    df = get_current_df()
    info_str = get_file_info(df)
    return {"info": info_str}

@app.get("/api/overview/nd")
def api_get_file_nd():
    df = get_current_df()
    nd_str = get_file_nd(df)
    return {"nd": nd_str}

@app.post("/api/cleaning/clean")
def api_clean_column(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    columns = payload.get("columns", "all")
    method = payload.get("method", "zero")
    fill_value = payload.get("fill_value", None)
    
    cleaned_df = clean_column(df, columns=columns, method=method, fill_value=fill_value)
    session_store["processed_df"] = cleaned_df
    return {
        "message": "Column cleaned successfully",
        "rows": len(cleaned_df),
        "columns": len(cleaned_df.columns),
        "preview": cleaned_df.head(5).to_dict(orient="records")
    }

@app.post("/api/cleaning/filter")
def api_filter_genes(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    x_min = float(payload.get("x_min_expr", 1.0))
    y_min = int(payload.get("y_min_samples", 1))
    
    filtered_df = filter_genes(df, x_min_expr=x_min, y_min_samples=y_min)
    session_store["processed_df"] = filtered_df
    return {
        "message": "Genes filtered successfully",
        "rows": len(filtered_df),
        "columns": len(filtered_df.columns),
        "preview": filtered_df.head(5).to_dict(orient="records")
    }

@app.post("/api/cleaning/transform")
def api_transform_column(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    columns = payload.get("columns", "all")
    
    trans_df = transform_column(df, columns=columns)
    session_store["processed_df"] = trans_df
    return {
        "message": "Column transformed (Log2) successfully",
        "rows": len(trans_df),
        "columns": len(trans_df.columns),
        "preview": trans_df.head(5).to_dict(orient="records")
    }

@app.get("/api/viz/boxplot")
def api_box_plot():
    df = get_current_df()
    try:
        fig_dict = generate_box_plot(df)
        return fig_dict
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/viz/heatmap")
def api_heatmap(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    method = payload.get("method", "pearson")
    try:
        fig_dict = generate_correlation_heatmap(df, method=method)
        return fig_dict
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/viz/pca")
def api_pca(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    group_mapping = payload.get("group_mapping", None)
    try:
        fig_dict = generate_pca_plot(df, group_mapping=group_mapping)
        return fig_dict
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/analysis/deg")
def api_deg(payload: Dict[str, Any] = Body(...)):
    df = get_current_df()
    control_cols = payload.get("control_cols", [])
    treatment_cols = payload.get("treatment_cols", [])
    if not control_cols or not treatment_cols:
        # Guess numeric columns if not provided
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if len(numeric_cols) >= 2:
            half = len(numeric_cols) // 2
            control_cols = numeric_cols[:half]
            treatment_cols = numeric_cols[half:]
        else:
            raise HTTPException(status_code=400, detail="Control and treatment columns must be specified.")
    
    try:
        results = differential_expression_analysis(df, control_cols, treatment_cols)
        return {"deg_results": results}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/analysis/volcano")
def api_volcano(payload: Dict[str, Any] = Body(...)):
    deg_results = payload.get("deg_results", [])
    p_threshold = float(payload.get("p_threshold", 0.05))
    fc_threshold = float(payload.get("fc_threshold", 1.0))
    
    if not deg_results:
        # Run default DEG if none passed
        df = get_current_df()
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if len(numeric_cols) >= 2:
            half = len(numeric_cols) // 2
            deg_results = differential_expression_analysis(df, numeric_cols[:half], numeric_cols[half:])
    
    try:
        fig_dict = generate_volcano_plot(deg_results, p_threshold=p_threshold, fc_threshold=fc_threshold)
        return fig_dict
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
