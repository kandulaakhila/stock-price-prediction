import numpy as np
import matplotlib.pyplot as plt

from utils import fetch_stock_data, preprocess_data
from model import build_model, train_model, evaluate_model, generate_predictions
from sentiment import analyze_all_headlines, get_sentiment_adjustment, SAMPLE_HEADLINES


def make_recommendation(price_change_pct, sentiment_score):
    if price_change_pct > 2 and sentiment_score > 0:
        return "BUY"
    elif price_change_pct < -2 and sentiment_score < 0:
        return "SELL"
    else:
        return "HOLD"


def main():
    print("\nStock Price Prediction (Simple Model)\n")

    # Step 1: Get data
    df = fetch_stock_data("RELIANCE.NS", period="1y")

    # Step 2: Preprocess
    X_train, y_train, X_test, y_test, scaler = preprocess_data(df, 60)

    # Step 3: Train model
    model = build_model()
    model = train_model(model, X_train, y_train)

    # Step 4: Evaluate
    mse, r2, preds, actual = evaluate_model(model, X_test, y_test, scaler)

    # Step 5: Sentiment
    sentiment_results = analyze_all_headlines(SAMPLE_HEADLINES)
    sentiment_score = sentiment_results["average_score"]

    print("\nSentiment Score:", sentiment_score)

    # Step 6: Hybrid prediction
    adjustment = get_sentiment_adjustment(sentiment_score)
    hybrid_preds = preds * adjustment

    # Step 7: Recommendation
    current_price = actual[-1]
    predicted_price = hybrid_preds[-1]

    change_pct = ((predicted_price - current_price) / current_price) * 100

    recommendation = make_recommendation(change_pct, sentiment_score)

    print("\nFinal Prediction:", predicted_price)
    print("Price Change %:", change_pct)
    print("Recommendation:", recommendation)

    # Step 8: Plot
    plt.plot(actual, label="Actual")
    plt.plot(preds, label="Predicted")
    plt.plot(hybrid_preds, label="Hybrid")
    plt.legend()
    plt.title("Stock Prediction")
    plt.show()


if __name__ == "__main__":
    main()