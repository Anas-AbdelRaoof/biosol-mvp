import pytest
from fastapi.testclient import TestClient
from app.main import app
import io

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to Biosol API"}

def test_upload_csv_success():
    csv_content = b"gene_id,sample1,sample2\nBRCA1,10.5,12.0\nTP53,5.0,4.5"
    file = io.BytesIO(csv_content)
    response = client.post(
        "/api/upload",
        files={"file": ("test.csv", file, "text/csv")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["filename"] == "test.csv"
    assert data["rows"] == 2
    assert data["columns"] == 3

def test_upload_non_csv_failure():
    txt_content = b"some text"
    file = io.BytesIO(txt_content)
    response = client.post(
        "/api/upload",
        files={"file": ("test.txt", file, "text/plain")}
    )
    assert response.status_code == 400
    assert "Only CSV file type is supported" in response.json()["detail"]

def test_get_synthetic_files():
    response = client.get("/api/synthetic-files")
    assert response.status_code == 200
    data = response.json()
    assert "files" in data
    assert len(data["files"]) >= 3

def test_load_synthetic_file():
    response = client.post(
        "/api/load-synthetic",
        json={"filename": "synthetic_rnaseq_mouse.csv"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["filename"] == "synthetic_rnaseq_mouse.csv"
    assert data["rows"] > 0
    assert data["columns"] > 0

