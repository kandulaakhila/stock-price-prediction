# 📈 Stock Sentinel — Stock Price Prediction using LSTM + Sentiment Analysis

## 🚀 Overview

**Stock Sentinel** is an end-to-end Machine Learning project that predicts stock prices using historical market data and enhances predictions using news sentiment analysis. It combines a **Deep Learning LSTM model** with **Natural Language Processing (NLP)** to generate a hybrid forecasting system and provide actionable trading recommendations.

This project simulates a real-world financial AI system used in fintech applications.

---

## 🎯 Key Features

- 📊 Fetch real-time and historical stock data using `yfinance`
- 🧠 LSTM-based deep learning model for time-series prediction
- 📉 Traditional ML fallback (Linear Regression)
- 📰 Sentiment analysis of financial news using `TextBlob`
- 🔗 Hybrid prediction (Market trend + Sentiment adjustment)
- 📈 Visualization of predictions vs actual prices
- 🎯 Automated trading recommendation system:
  - BUY
  - SELL
  - HOLD
- 📊 Model evaluation using:
  - MSE
  - RMSE
  - MAE
  - R² Score

---

## 🧠 Tech Stack

- Python 🐍
- TensorFlow / Keras
- Scikit-learn
- Pandas & NumPy
- Matplotlib
- yFinance API
- TextBlob (NLP)
- LSTM (Deep Learning)

---

## 📁 Project Structure
Stock-Sentinel/
│
├── main.py              # Entry point of the application
├── model.py             # LSTM model definition, training & evaluation
├── sentiment.py         # News sentiment analysis module
├── utils.py             # Data fetching, preprocessing & scaling
├── requirements.txt     # Project dependencies
├── README.md            # Project documentation

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/kandulaakhila/stock-price-prediction.git
cd stock-price-prediction
```

---

### 2. Create virtual environment

```bash
python -m venv venv
venv\Scripts\activate   # Windows
```

---

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

## ▶️ How to Run

```bash
python main.py --ticker TSLA --period 1y
```

---

## 📊 Output Includes

- 📈 Actual vs Predicted stock price graph  
- 📉 Training vs validation loss graph  
- 📰 Sentiment analysis summary  
- 🎯 Final recommendation:
  - 🟢 BUY  
  - 🔴 SELL  
  - 🟡 HOLD  

---

## 🧠 Model Architecture

```
Input Sequence (60 days)
        ↓
LSTM Layer (64 units)
        ↓
Dropout (0.2)
        ↓
LSTM Layer (32 units)
        ↓
Dense Layer (1 output)
        ↓
Predicted Stock Price
```

---

## 📈 Evaluation Metrics

- Mean Squared Error (MSE)
- Root Mean Squared Error (RMSE)
- Mean Absolute Error (MAE)
- R² Score

---

## 📊 Results

### 📉 Stock Prediction Graph

![Stock Prediction Graph](https://github.com/user-attachments/assets/3133ebf3-5017-494c-b9d6-a137ac030f49)

---
