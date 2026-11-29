import pandas as pd
import numpy as np
import pytest
from app.engine.overview import get_file_info, get_file_nd
from app.engine.cleaning import clean_column, transform_column, filter_genes
from app.engine.viz import generate_box_plot, generate_correlation_heatmap, generate_pca_plot

# TEST CASES FOR OVERVIEW FUNCTIONS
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

# TEST CASES FOR CLEANING FUNCTIONS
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
    filtered = filter_genes(df, x_min_expr=10.0, y_min_samples=2)
    assert len(filtered) == 1
    assert filtered.iloc[0]['GeneID'] == 'G1'

# TEST CASES FOR VISUALIZATION FUNCTIONS
def test_generate_box_plot():
    data = {
        'GeneID': ['G1', 'G2'],
        'Control_1': [10.0, 20.0],
        'Control_2': [12.0, 22.0]
    }
    df = pd.DataFrame(data)
    fig_dict = generate_box_plot(df)
    assert isinstance(fig_dict, dict)
    assert 'data' in fig_dict
    assert 'layout' in fig_dict

def test_generate_correlation_heatmap():
    data = {
        'GeneID': ['G1', 'G2', 'G3'],
        'Control_1': [10.0, 20.0, 30.0],
        'Control_2': [12.0, 21.0, 29.0],
        'Treatment_1': [5.0, 15.0, 25.0]
    }
    df = pd.DataFrame(data)
    fig_dict = generate_correlation_heatmap(df, method='pearson')
    assert isinstance(fig_dict, dict)
    assert 'data' in fig_dict
    assert 'layout' in fig_dict

def test_generate_pca_plot():
    data = {
        'GeneID': ['G1', 'G2', 'G3', 'G4', 'G5'],
        'Control_1': [10.0, 20.0, 30.0, 40.0, 50.0],
        'Control_2': [11.0, 19.0, 31.0, 39.0, 51.0],
        'Treatment_1': [100.0, 200.0, 300.0, 400.0, 500.0],
        'Treatment_2': [105.0, 195.0, 305.0, 395.0, 505.0]
    }
    df = pd.DataFrame(data)
    group_map = {
        'Control_1': 'Control',
        'Control_2': 'Control',
        'Treatment_1': 'Treatment',
        'Treatment_2': 'Treatment'
    }
    fig_dict = generate_pca_plot(df, group_mapping=group_map)
    assert isinstance(fig_dict, dict)
    assert 'data' in fig_dict
    assert 'layout' in fig_dict

# TEST CASES FOR ANALYSIS FUNCTIONS
def test_differential_expression_and_volcano():
    from app.engine.analysis import differential_expression_analysis, generate_volcano_plot
    data = {
        'GeneID': ['G1', 'G2', 'G3', 'G4', 'G5'],
        'Control_1': [10.0, 100.0, 50.0, 20.0, 10.0],
        'Control_2': [12.0, 105.0, 48.0, 22.0, 11.0],
        'Treatment_1': [10.0, 10.0, 500.0, 20.0, 5.0],
        'Treatment_2': [11.0, 12.0, 490.0, 21.0, 6.0]
    }
    df = pd.DataFrame(data)
    control_cols = ['Control_1', 'Control_2']
    treatment_cols = ['Treatment_1', 'Treatment_2']
    
    deg_results = differential_expression_analysis(df, control_cols, treatment_cols)
    assert isinstance(deg_results, list)
    assert len(deg_results) == 5
    assert "Gene ID" in deg_results[0]
    assert "Fold Change" in deg_results[0]
    assert "P-value" in deg_results[0]

    volcano_dict = generate_volcano_plot(deg_results, p_threshold=0.05, fc_threshold=1.0)
    assert isinstance(volcano_dict, dict)
    assert 'data' in volcano_dict
    assert 'layout' in volcano_dict
