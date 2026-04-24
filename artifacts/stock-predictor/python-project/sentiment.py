"""
sentiment.py - Sentiment analysis on financial news headlines using TextBlob
"""

from textblob import TextBlob


# Sample financial news headlines for demonstration
# In a real project, these would be fetched from a news API (e.g., NewsAPI, Alpha Vantage)
SAMPLE_HEADLINES = [
    "Company reports record quarterly earnings, beating analyst estimates",
    "Stock surges after positive analyst upgrade from major investment bank",
    "Market uncertainty weighs heavily on the technology sector",
    "New product launch receives mixed reviews from early consumers",
    "Federal Reserve signals potential interest rate hike ahead",
    "Company expands operations into lucrative new international markets",
    "Regulatory concerns cloud the near-term growth outlook for the firm",
    "Strong consumer demand drives revenue growth above forecast targets",
    "Supply chain disruptions continue to impact production costs and margins",
    "AI partnership announcement boosts investor confidence significantly",
]


def analyze_headline(headline: str) -> dict:
    """
    Analyze the sentiment of a single headline using TextBlob.
    
    TextBlob returns:
    - polarity: -1.0 (very negative) to +1.0 (very positive)
    - subjectivity: 0.0 (objective) to 1.0 (subjective/opinion)
    
    Args:
        headline: A news headline string
    
    Returns:
        Dict with headline, polarity, subjectivity, score, and label
    """
    blob = TextBlob(headline)
    polarity = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity
    
    # Determine sentiment label based on polarity threshold
    if polarity > 0.15:
        label = "POSITIVE"
    elif polarity < -0.15:
        label = "NEGATIVE"
    else:
        label = "NEUTRAL"
    
    return {
        "headline": headline,
        "polarity": round(polarity, 3),
        "subjectivity": round(subjectivity, 3),
        "score": round(polarity, 3),   # alias for polarity
        "label": label,
    }


def analyze_all_headlines(headlines: list = None) -> dict:
    """
    Run sentiment analysis on a list of financial headlines.
    
    Args:
        headlines: List of headline strings. Uses default sample if None.
    
    Returns:
        Dict with scored headlines and aggregate statistics
    """
    if headlines is None:
        headlines = SAMPLE_HEADLINES
    
    results = [analyze_headline(h) for h in headlines]
    
    # Aggregate statistics
    avg_score = sum(r["polarity"] for r in results) / len(results)
    positive_count = sum(1 for r in results if r["label"] == "POSITIVE")
    negative_count = sum(1 for r in results if r["label"] == "NEGATIVE")
    neutral_count = sum(1 for r in results if r["label"] == "NEUTRAL")
    
    return {
        "headlines": results,
        "average_score": round(avg_score, 4),
        "positive_count": positive_count,
        "negative_count": negative_count,
        "neutral_count": neutral_count,
    }


def get_sentiment_adjustment(sentiment_score: float) -> float:
    """
    Convert a sentiment score into a price adjustment multiplier.
    
    A sentiment score of +1.0 means prices are adjusted up by 2%.
    A sentiment score of -1.0 means prices are adjusted down by 2%.
    
    Args:
        sentiment_score: Float between -1.0 and +1.0
    
    Returns:
        Multiplier (e.g., 1.02 for +2% adjustment)
    """
    return 1 + (sentiment_score * 0.02)


if __name__ == "__main__":
    # Quick demo — run this file directly to see sentiment output
    print("=== Sentiment Analysis Demo ===\n")
    results = analyze_all_headlines()
    
    for item in results["headlines"]:
        emoji = "+" if item["label"] == "POSITIVE" else ("-" if item["label"] == "NEGATIVE" else "~")
        print(f"[{emoji}] [{item['label']:8s}] Score: {item['polarity']:+.3f} | {item['headline'][:60]}...")
    
    print(f"\nAverage Sentiment Score: {results['average_score']:+.4f}")
    print(f"Positive: {results['positive_count']} | Negative: {results['negative_count']} | Neutral: {results['neutral_count']}")
    
    adj = get_sentiment_adjustment(results["average_score"])
    print(f"Price Adjustment Multiplier: {adj:.4f} ({(adj - 1) * 100:+.2f}%)")
