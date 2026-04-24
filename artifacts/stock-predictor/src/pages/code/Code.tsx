import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FILES = [
  {
    name: "main.py",
    description: "API entry point and orchestration",
    code: `from fastapi import FastAPI
from model import StockPredictor
from sentiment import SentimentAnalyzer

app = FastAPI()
predictor = StockPredictor()
analyzer = SentimentAnalyzer()

@app.post("/api/stocks/predict")
async def predict_stock(request: PredictRequest):
    # 1. Fetch historical data
    history = await get_history(request.ticker)
    
    # 2. Get base LSTM prediction
    lstm_pred = predictor.predict(history)
    
    # 3. Adjust with sentiment if requested
    if request.use_sentiment:
        sentiment = analyzer.analyze_ticker(request.ticker)
        hybrid_pred = predictor.apply_sentiment_weights(lstm_pred, sentiment.score)
        return hybrid_pred
        
    return lstm_pred`
  },
  {
    name: "model.py",
    description: "LSTM Neural Network implementation",
    code: `import torch
import torch.nn as nn

class LSTMModel(nn.Module):
    def __init__(self, input_dim=1, hidden_dim=50, num_layers=2, output_dim=1):
        super(LSTMModel, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_dim, output_dim)

    def forward(self, x):
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_dim).requires_grad_()
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_dim).requires_grad_()
        
        out, (hn, cn) = self.lstm(x, (h0.detach(), c0.detach()))
        out = self.fc(out[:, -1, :]) 
        return out`
  },
  {
    name: "sentiment.py",
    description: "NLP sentiment analysis logic",
    code: `from transformers import pipeline
import requests

class SentimentAnalyzer:
    def __init__(self):
        # Load FinBERT for financial sentiment analysis
        self.nlp = pipeline("sentiment-analysis", model="ProsusAI/finbert")
        
    def analyze_ticker(self, ticker: str):
        headlines = self.fetch_news(ticker)
        results = []
        
        for text in headlines:
            pred = self.nlp(text)[0]
            # Convert label to -1 to 1 scale
            score = pred['score'] if pred['label'] == 'positive' else -pred['score'] if pred['label'] == 'negative' else 0
            results.append({"text": text, "score": score, "label": pred['label'].upper()})
            
        avg_score = sum(r['score'] for r in results) / len(results) if results else 0
        return SentimentResult(score=avg_score, headlines=results)`
  },
  {
    name: "utils.py",
    description: "Data processing and normalization utilities",
    code: `import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

def prepare_sequence_data(df: pd.DataFrame, sequence_length: int = 60):
    """
    Prepares time series data for LSTM input.
    Returns X (sequences) and y (targets).
    """
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_data = scaler.fit_transform(df['Close'].values.reshape(-1, 1))
    
    X, y = [], []
    for i in range(sequence_length, len(scaled_data)):
        X.append(scaled_data[i-sequence_length:i, 0])
        y.append(scaled_data[i, 0])
        
    return np.array(X), np.array(y), scaler

def inverse_transform(scaler, data):
    """Reverts scaled data back to original price domain."""
    return scaler.inverse_transform(np.array(data).reshape(-1, 1))`
  },
  {
    name: "requirements.txt",
    description: "Python dependencies",
    code: `fastapi==0.104.1
uvicorn==0.24.0.post1
torch==2.1.2
transformers==4.35.2
pandas==2.1.3
numpy==1.26.2
scikit-learn==1.3.2
requests==2.31.0
pydantic==2.5.2`
  }
];

export default function CodeExplorer() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">Code Explorer</h1>
        <p className="text-muted-foreground mt-1">Explore the Python ML backend implementation</p>
      </div>

      <Tabs defaultValue={FILES[0].name} className="w-full">
        <TabsList className="bg-muted border border-border flex-wrap h-auto">
          {FILES.map(file => (
            <TabsTrigger key={file.name} value={file.name} className="font-mono">
              {file.name}
            </TabsTrigger>
          ))}
        </TabsList>
        
        {FILES.map(file => (
          <TabsContent key={file.name} value={file.name} className="mt-4">
            <Card className="bg-card/50 border-border">
              <CardHeader>
                <CardTitle className="font-mono text-primary">{file.name}</CardTitle>
                <CardDescription>{file.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md bg-black/60 p-4 border border-border overflow-x-auto">
                  <pre className="font-mono text-sm leading-relaxed text-blue-300">
                    <code>{file.code}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
