"""
utils.py - Utility functions for stock data fetching and preprocessing
"""

import yfinance as yf
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler


def fetch_stock_data(ticker: str, period: str = "1y") -> pd.DataFrame:
    """
    Fetch historical stock data using yfinance.
    
    Args:
        ticker: Stock symbol (e.g., 'AAPL', 'TSLA')
        period: Time period to download ('1mo', '3mo', '6mo', '1y', '2y')
    
    Returns:
        DataFrame with columns: Open, High, Low, Close, Volume
    """
    print(f"Fetching stock data for {ticker}...")
    stock = yf.Ticker(ticker)
    df = stock.history(period=period)
    
    if df.empty:
        raise ValueError(f"No data found for ticker: {ticker}")
    
    # Reset index to make Date a column
    df = df.reset_index()
    df["Date"] = pd.to_datetime(df["Date"]).dt.strftime("%Y-%m-%d")
    
    # Add moving averages (technical indicators)
    df["MA20"] = df["Close"].rolling(window=20).mean()
    df["MA50"] = df["Close"].rolling(window=50).mean()
    
    print(f"Downloaded {len(df)} rows of data for {ticker}")
    return df


def preprocess_data(df: pd.DataFrame, sequence_length: int = 60):
    """
    Preprocess stock data for LSTM model:
    1. Extract closing prices
    2. Normalize using MinMaxScaler (scales to 0-1 range)
    3. Create sliding window sequences for LSTM input
    
    Args:
        df: DataFrame with stock data
        sequence_length: Number of past days LSTM looks at (lookback window)
    
    Returns:
        X_train, y_train, X_test, y_test, scaler
    """
    # Use only the 'Close' price for prediction
    close_prices = df["Close"].values.reshape(-1, 1)
    
    # Normalize prices to [0, 1] range — LSTM trains better on normalized data
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_prices = scaler.fit_transform(close_prices)
    
    # Create sequences: for each point, use the last `sequence_length` prices to predict the next
    X, y = [], []
    for i in range(sequence_length, len(scaled_prices)):
        X.append(scaled_prices[i - sequence_length:i, 0])  # Input: past 60 days
        y.append(scaled_prices[i, 0])                       # Label: next day's price
    
    X = np.array(X)
    y = np.array(y)
    
    # Reshape X for LSTM: (samples, timesteps, features)
    X = X.reshape((X.shape[0], X.shape[1], 1))
    
    # 80/20 train-test split
    split = int(0.8 * len(X))
    X_train, X_test = X[:split], X[split:]
    y_train, y_test = y[:split], y[split:]
    
    print(f"Training samples: {len(X_train)} | Test samples: {len(X_test)}")
    return X_train, y_train, X_test, y_test, scaler


def inverse_transform(scaler: MinMaxScaler, predictions: np.ndarray) -> np.ndarray:
    """Convert scaled predictions back to original price scale."""
    return scaler.inverse_transform(predictions.reshape(-1, 1)).flatten()


def calculate_moving_average(prices: list, window: int) -> list:
    """Calculate simple moving average over a given window size."""
    ma = []
    for i in range(len(prices)):
        if i < window - 1:
            ma.append(None)  # Not enough data yet
        else:
            ma.append(np.mean(prices[i - window + 1:i + 1]))
    return ma
