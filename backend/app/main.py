from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
import pandas as pd
import io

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
    "filename": None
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
    
    return {
        "filename": file.filename,
        "size": len(contents),
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": list(df.columns),
        "message": "File uploaded successfully and ready for analysis."
    }
