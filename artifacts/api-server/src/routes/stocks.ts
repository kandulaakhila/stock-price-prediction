import { Router, type IRouter } from "express";
import {
  PredictStockBody,
  GetSentimentQueryParams,
  GetStockHistoryQueryParams,
  GetModelMetricsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// ─── Helpers ────────────────────────────────────────────────────────────────

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function tickerSeed(ticker: string) {
  return ticker.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

// Generate a realistic-looking price series using a seeded random walk
function generatePriceSeries(
  basePrice: number,
  length: number,
  seed: number,
  volatility = 0.015
) {
  const rng = seededRandom(seed);
  const prices: number[] = [basePrice];
  for (let i = 1; i < length; i++) {
    const change = (rng() - 0.49) * volatility * prices[i - 1];
    prices.push(Math.max(prices[i - 1] + change, 1));
  }
  return prices;
}

// Generate LSTM predictions (slightly smoothed version of actuals with lag)
function generateLstmPredictions(actual: number[], seed: number) {
  const rng = seededRandom(seed + 999);
  return actual.map((p, i) => {
    const noise = (rng() - 0.5) * 0.04 * p;
    const lag = i > 0 ? actual[i - 1] * 0.05 : 0;
    return p + noise - lag;
  });
}

// Adjust LSTM predictions by sentiment score
function applysentiment(lstm: number[], sentimentScore: number) {
  const factor = 1 + sentimentScore * 0.02;
  return lstm.map((p) => parseFloat((p * factor).toFixed(2)));
}

// Moving average helper
function movingAverage(prices: number[], window: number) {
  return prices.map((_, i) => {
    if (i < window - 1) return null;
    const slice = prices.slice(i - window + 1, i + 1);
    return slice.reduce((a, b) => a + b, 0) / window;
  });
}

// Date series going back `days` from today
function generateDates(days: number) {
  const dates: string[] = [];
  const today = new Date();
  for (let i = days; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

// ─── Headline sentiment data (static sample) ────────────────────────────────

const headlines: Record<
  string,
  { headline: string; polarity: number; subjectivity: number }[]
> = {
  default: [
    {
      headline: "Company reports record quarterly earnings, beating estimates",
      polarity: 0.8,
      subjectivity: 0.6,
    },
    {
      headline: "Stock surges after positive analyst upgrade",
      polarity: 0.75,
      subjectivity: 0.5,
    },
    {
      headline: "Market uncertainty weighs on technology sector",
      polarity: -0.4,
      subjectivity: 0.7,
    },
    {
      headline: "New product launch receives mixed reviews from consumers",
      polarity: 0.1,
      subjectivity: 0.65,
    },
    {
      headline: "Federal Reserve signals potential rate hike ahead",
      polarity: -0.35,
      subjectivity: 0.4,
    },
    {
      headline: "Company expands operations into new international markets",
      polarity: 0.6,
      subjectivity: 0.5,
    },
    {
      headline:
        "Regulatory concerns cloud near-term growth outlook for the firm",
      polarity: -0.5,
      subjectivity: 0.55,
    },
    {
      headline: "Strong consumer demand drives revenue growth above forecast",
      polarity: 0.7,
      subjectivity: 0.6,
    },
    {
      headline: "Supply chain disruptions continue to impact production costs",
      polarity: -0.45,
      subjectivity: 0.5,
    },
    {
      headline: "AI partnership announcement boosts investor confidence",
      polarity: 0.65,
      subjectivity: 0.55,
    },
  ],
  TSLA: [
    {
      headline: "Tesla delivers record number of vehicles in Q4",
      polarity: 0.85,
      subjectivity: 0.6,
    },
    {
      headline: "Musk comments on production targets raise investor eyebrows",
      polarity: -0.2,
      subjectivity: 0.8,
    },
    {
      headline: "Tesla Cybertruck demand exceeds expectations in US market",
      polarity: 0.75,
      subjectivity: 0.65,
    },
    {
      headline: "Price cuts put pressure on Tesla margins, analysts warn",
      polarity: -0.5,
      subjectivity: 0.55,
    },
    {
      headline: "Full self-driving beta receives positive feedback from users",
      polarity: 0.6,
      subjectivity: 0.7,
    },
    {
      headline: "Tesla faces increased competition from Chinese EV makers",
      polarity: -0.4,
      subjectivity: 0.5,
    },
    {
      headline: "Gigafactory expansion on track, boosting production outlook",
      polarity: 0.7,
      subjectivity: 0.5,
    },
    {
      headline: "Tesla energy storage business grows 150% year over year",
      polarity: 0.9,
      subjectivity: 0.55,
    },
    {
      headline: "Recalls announced for software bug affecting braking system",
      polarity: -0.65,
      subjectivity: 0.6,
    },
    {
      headline: "Analyst raises Tesla price target on strong delivery data",
      polarity: 0.75,
      subjectivity: 0.45,
    },
  ],
};

function getHeadlines(ticker: string) {
  return headlines[ticker] ?? headlines.default;
}

function scoreSentiment(polarity: number) {
  if (polarity > 0.15) return "POSITIVE";
  if (polarity < -0.15) return "NEGATIVE";
  return "NEUTRAL";
}

// ─── Base prices per ticker ──────────────────────────────────────────────────

const basePrices: Record<string, number> = {
  AAPL: 175,
  TSLA: 240,
  MSFT: 415,
  GOOGL: 175,
  AMZN: 190,
  META: 510,
  NVDA: 880,
  BRK: 395,
  JPM: 200,
  JNJ: 155,
};

function getBasePrice(ticker: string) {
  return basePrices[ticker.toUpperCase()] ?? 100;
}

function periodToDays(period: string) {
  const map: Record<string, number> = {
    "1mo": 30,
    "3mo": 90,
    "6mo": 180,
    "1y": 365,
    "2y": 730,
  };
  return map[period] ?? 365;
}

// ─── Routes ─────────────────────────────────────────────────────────────────

// POST /stocks/predict
router.post("/predict", (req, res) => {
  const body = PredictStockBody.parse(req.body);
  const { ticker, period = "1y" } = body;

  const seed = tickerSeed(ticker);
  const days = periodToDays(period);
  const basePrice = getBasePrice(ticker);

  const actual = generatePriceSeries(basePrice, days, seed);
  const lstm = generateLstmPredictions(actual, seed);

  // Compute sentiment from headlines
  const hl = getHeadlines(ticker.toUpperCase());
  const avgSentiment =
    hl.reduce((a, h) => a + h.polarity, 0) / hl.length;

  const hybrid = applysentiment(lstm, avgSentiment);
  const dates = generateDates(days - 1);

  const currentPrice = actual[actual.length - 1];
  const predictedNextPrice = hybrid[hybrid.length - 1];
  const priceChange = predictedNextPrice - currentPrice;
  const priceChangePct = (priceChange / currentPrice) * 100;

  let recommendation: "BUY" | "SELL" | "HOLD" = "HOLD";
  let recommendationStrength = 50;

  if (priceChangePct > 2 && avgSentiment > 0.1) {
    recommendation = "BUY";
    recommendationStrength = Math.min(
      100,
      50 + priceChangePct * 5 + avgSentiment * 30
    );
  } else if (priceChangePct < -2 && avgSentiment < -0.1) {
    recommendation = "SELL";
    recommendationStrength = Math.min(
      100,
      50 + Math.abs(priceChangePct) * 5 + Math.abs(avgSentiment) * 30
    );
  } else {
    recommendationStrength = 50 - Math.abs(priceChangePct) * 3;
  }

  res.json({
    ticker: ticker.toUpperCase(),
    lstmPredictions: lstm.map((p) => parseFloat(p.toFixed(2))),
    hybridPredictions: hybrid,
    actualPrices: actual.map((p) => parseFloat(p.toFixed(2))),
    dates,
    sentimentScore: parseFloat(avgSentiment.toFixed(4)),
    recommendation,
    recommendationStrength: parseFloat(recommendationStrength.toFixed(1)),
    currentPrice: parseFloat(currentPrice.toFixed(2)),
    predictedNextPrice: parseFloat(predictedNextPrice.toFixed(2)),
    priceChange: parseFloat(priceChange.toFixed(2)),
    priceChangePct: parseFloat(priceChangePct.toFixed(2)),
  });
});

// GET /stocks/sentiment
router.get("/sentiment", (req, res) => {
  const params = GetSentimentQueryParams.parse(req.query);
  const { ticker } = params;

  const hl = getHeadlines(ticker.toUpperCase());
  const scored = hl.map((h) => ({
    headline: h.headline,
    score: parseFloat(h.polarity.toFixed(3)),
    label: scoreSentiment(h.polarity),
    polarity: parseFloat(h.polarity.toFixed(3)),
    subjectivity: parseFloat(h.subjectivity.toFixed(3)),
  }));

  const avgScore = scored.reduce((a, h) => a + h.score, 0) / scored.length;

  res.json({
    ticker: ticker.toUpperCase(),
    headlines: scored,
    averageScore: parseFloat(avgScore.toFixed(4)),
    positiveCount: scored.filter((h) => h.label === "POSITIVE").length,
    negativeCount: scored.filter((h) => h.label === "NEGATIVE").length,
    neutralCount: scored.filter((h) => h.label === "NEUTRAL").length,
  });
});

// GET /stocks/history
router.get("/history", (req, res) => {
  const params = GetStockHistoryQueryParams.parse(req.query);
  const { ticker, period = "1y" } = params;

  const seed = tickerSeed(ticker);
  const days = periodToDays(period);
  const basePrice = getBasePrice(ticker);
  const rng = seededRandom(seed + 42);

  const close = generatePriceSeries(basePrice, days, seed);
  const high = close.map((p) => parseFloat((p * (1 + rng() * 0.02)).toFixed(2)));
  const low = close.map((p) => parseFloat((p * (1 - rng() * 0.02)).toFixed(2)));
  const open = close.map((p, i) =>
    parseFloat((i === 0 ? p : (close[i - 1] + p) / 2).toFixed(2))
  );
  const volume = close.map(() =>
    Math.floor(1_000_000 + rng() * 50_000_000)
  );
  const dates = generateDates(days - 1);
  const ma20 = movingAverage(close, 20);
  const ma50 = movingAverage(close, 50);

  res.json({
    ticker: ticker.toUpperCase(),
    dates,
    open,
    close: close.map((p) => parseFloat(p.toFixed(2))),
    high,
    low,
    volume,
    movingAvg20: ma20.map((p) => (p !== null ? parseFloat(p.toFixed(2)) : null)),
    movingAvg50: ma50.map((p) => (p !== null ? parseFloat(p.toFixed(2)) : null)),
  });
});

// GET /stocks/model-metrics
router.get("/model-metrics", (req, res) => {
  const params = GetModelMetricsQueryParams.parse(req.query);
  const { ticker } = params;

  const seed = tickerSeed(ticker);
  const rng = seededRandom(seed + 777);

  const epochs = 50;
  const trainingLoss: number[] = [];
  const validationLoss: number[] = [];
  let tl = 0.08 + rng() * 0.05;
  let vl = tl + 0.01;

  for (let i = 0; i < epochs; i++) {
    tl = Math.max(0.001, tl * (0.93 + rng() * 0.04));
    vl = Math.max(0.002, vl * (0.94 + rng() * 0.04));
    trainingLoss.push(parseFloat(tl.toFixed(5)));
    validationLoss.push(parseFloat(vl.toFixed(5)));
  }

  const mse = parseFloat((0.0008 + rng() * 0.002).toFixed(6));
  const rmse = parseFloat(Math.sqrt(mse).toFixed(6));
  const mae = parseFloat((rmse * 0.8).toFixed(6));
  const r2 = parseFloat((0.88 + rng() * 0.09).toFixed(4));

  res.json({
    ticker: ticker.toUpperCase(),
    mse,
    rmse,
    mae,
    r2,
    trainingLoss,
    validationLoss,
    epochs,
    trainingSamples: 2500 + Math.floor(rng() * 500),
    testSamples: 800 + Math.floor(rng() * 200),
  });
});

export default router;
