import pandas as pd
import numpy as np
from typing import List, Optional, Union

def clean_column(df: pd.DataFrame, columns: Union[str, List[str]], method: str = "zero", fill_value: Optional[float] = None) -> pd.DataFrame:
    """
    Clean column [X] by replacing NaN with [Y].
    X is a list of columns (or 'all', or 'numerical') and Y is the type of cleaning (0, mean, median, or custom value).
    """
    df_clean = df.copy()
    
    # Determine target columns
    if isinstance(columns, str):
        if columns.lower() == "all":
            target_cols = df_clean.columns.tolist()
        elif columns.lower() == "numerical" or columns.lower() == "numeric":
            target_cols = df_clean.select_dtypes(include=[np.number]).columns.tolist()
        else:
            target_cols = [columns]
    else:
        target_cols = columns

    for col in target_cols:
        if col not in df_clean.columns:
            continue
        
        # Ensure numerical columns can handle numeric filling if applicable
        if method == "zero":
            df_clean[col] = df_clean[col].fillna(0)
        elif method == "mean":
            if pd.api.types.is_numeric_dtype(df_clean[col]):
                val = df_clean[col].mean()
                df_clean[col] = df_clean[col].fillna(val)
        elif method == "median":
            if pd.api.types.is_numeric_dtype(df_clean[col]):
                val = df_clean[col].median()
                df_clean[col] = df_clean[col].fillna(val)
        elif method == "custom" and fill_value is not None:
            df_clean[col] = df_clean[col].fillna(fill_value)
        else:
            # Default fallback for NaN replacement if method matches a direct value or zero
            try:
                numeric_val = float(method)
                df_clean[col] = df_clean[col].fillna(numeric_val)
            except ValueError:
                df_clean[col] = df_clean[col].fillna(0)
                
    return df_clean

def transform_column(df: pd.DataFrame, columns: Optional[Union[str, List[str]]] = None) -> pd.DataFrame:
    """
    Transform column [X] using log2: np.log2(df + 1).
    X is also the columns list (or 'all' / numeric columns).
    """
    df_trans = df.copy()
    
    if columns is None or (isinstance(columns, str) and columns.lower() == "all"):
        target_cols = df_trans.select_dtypes(include=[np.number]).columns.tolist()
    elif isinstance(columns, str):
        if columns.lower() == "numerical" or columns.lower() == "numeric":
            target_cols = df_trans.select_dtypes(include=[np.number]).columns.tolist()
        else:
            target_cols = [columns]
    else:
        target_cols = columns

    for col in target_cols:
        if col in df_trans.columns and pd.api.types.is_numeric_dtype(df_trans[col]):
            df_trans[col] = np.log2(df_trans[col] + 1)
            
    return df_trans

def filter_genes(df: pd.DataFrame, x_min_expr: float, y_min_samples: int) -> pd.DataFrame:
    """
    Filter genes by [X] and [Y].
    X is the minimum expression value (counts) a gene needs to have.
    Y is the minimum number of samples that must have this value.
    Uses df = df[(df >= X).sum(axis=1) >= Y] to remove noise.
    """
    if df.empty:
        return df

    df_filtered = df.copy()
    
    # Select numeric columns for the expression check
    numeric_df = df_filtered.select_dtypes(include=[np.number])
    
    if numeric_df.empty:
        return df_filtered

    mask = (numeric_df >= x_min_expr).sum(axis=1) >= y_min_samples
    
    return df_filtered[mask]
