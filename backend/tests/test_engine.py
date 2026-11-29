import pandas as pd
import numpy as np
import pytest
from app.engine.overview import get_file_info, get_file_nd
from app.engine.cleaning import clean_column, transform_column, filter_genes

def test_get_file_info():
    data = {
        'GeneID': ['G1', 'G2', 'G3'],
        'Sample1': [10, 20, 30],
        'Sample2': [15, 25, 35]
    }
    df = pd.DataFrame(data)
    info = get_file_info(df)
    assert "GeneID" in info
    assert "Sample1" in info
    assert "3 entries" in info

def test_get_file_nd():
    data = {
        'GeneID': ['G1', 'G2', 'G3'],
        'Sample1': [10.0, 20.0, 30.0],
        'Sample2': [15.0, 25.0, 35.0]
    }
    df = pd.DataFrame(data)
    nd = get_file_nd(df)
    
    assert "Average" in nd
    assert "Median" in nd
    assert "Total Count" in nd
    assert "Maximum" in nd
    assert "Sample1" in nd
    assert "Sample2" in nd

def test_get_file_nd_empty():
    df = pd.DataFrame()
    nd = get_file_nd(df)
    assert "empty" in nd.lower()

def test_clean_column():
    data = {
        'GeneID': ['G1', 'G2', 'G3'],
        'Sample1': [10.0, None, 30.0],
        'Sample2': [None, 25.0, 35.0]
    }
    df = pd.DataFrame(data)
    
    # Test cleaning with zero
    cleaned_zero = clean_column(df, columns=['Sample1'], method='zero')
    assert cleaned_zero.loc[1, 'Sample1'] == 0.0

    # Test cleaning with mean
    cleaned_mean = clean_column(df, columns=['Sample1'], method='mean')
    assert cleaned_mean.loc[1, 'Sample1'] == 20.0  # mean of 10 and 30 is 20

def test_transform_column():
    data = {
        'GeneID': ['G1', 'G2'],
        'Sample1': [1.0, 3.0]
    }
    df = pd.DataFrame(data)
    transformed = transform_column(df, columns=['Sample1'])
    # np.log2(1 + 1) = log2(2) = 1.0; np.log2(3 + 1) = log2(4) = 2.0
    assert transformed.loc[0, 'Sample1'] == 1.0
    assert transformed.loc[1, 'Sample1'] == 2.0

def test_filter_genes():
    data = {
        'GeneID': ['G1', 'G2', 'G3'],
        'Sample1': [10, 0, 5],
        'Sample2': [20, 0, 5],
        'Sample3': [15, 1, 5]
    }
    df = pd.DataFrame(data)
    # X = 10, Y = 2 (minimum expression 10 in at least 2 samples)
    # G1: Sample1(10), Sample2(20), Sample3(15) -> 3 samples >= 10. Pass.
    # G2: 0, 0, 1 -> 0 samples >= 10. Fail.
    # G3: 5, 5, 5 -> 0 samples >= 10. Fail.
    filtered = filter_genes(df, x_min_expr=10.0, y_min_samples=2)
    assert len(filtered) == 1
    assert filtered.iloc[0]['GeneID'] == 'G1'
