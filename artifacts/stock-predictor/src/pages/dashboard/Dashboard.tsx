import { useEffect, useState } from "react";
import { useTicker } from "@/contexts/TickerContext";
import { usePredictStock } from "@workspace/api-client-react";
import { LoadingPulse } from "@/components/shared/LoadingPulse";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingDown, TrendingUp, Minus } from "lucide-react";

export default function Dashboard() {
  const { ticker } = useTicker();
  const predictMutation = usePredictStock();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    predictMutation.mutate(
      { data: { ticker, period: "1mo", useSentiment: true } },
      {
        onSuccess: (res) => {
          setData(res);
        },
      }
    );
  }, [ticker]);

  if (predictMutation.isPending) {
    return <LoadingPulse text={`Computing LSTM & Sentiment for ${ticker}...`} />;
  }

  if (predictMutation.isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-destructive space-y-4">
        <AlertCircle className="h-10 w-10" />
        <p>Failed to predict {ticker}. Try another ticker or check the console.</p>
      </div>
    );
  }

  const { recommendation, currentPrice, predictedNextPrice, priceChange, priceChangePct, recommendationStrength } = data;

  const chartData = data.dates.map((date: string, i: number) => ({
    date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    actual: data.actualPrices[i],
    lstm: data.lstmPredictions[i],
    hybrid: data.hybridPredictions[i],
  }));

  const isBuy = recommendation === "BUY";
  const isSell = recommendation === "SELL";

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-mono">{ticker}</h1>
          <p className="text-muted-foreground mt-1">Hybrid Model Prediction</p>
        </div>
        <div className="flex gap-4 items-center">
          <Badge 
            variant="outline" 
            className={`px-4 py-1.5 text-sm font-bold border-2 ${
              isBuy ? "border-primary text-primary" : 
              isSell ? "border-destructive text-destructive" : 
              "border-amber-500 text-amber-500"
            }`}
          >
            {recommendation} SIGNAL ({Math.round(recommendationStrength)}% Conf)
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <CardDescription>Current Price</CardDescription>
            <CardTitle className="text-2xl font-mono">${currentPrice?.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <CardDescription>Predicted Next Close</CardDescription>
            <CardTitle className="text-2xl font-mono">${predictedNextPrice?.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <CardDescription>Est. Change</CardDescription>
            <CardTitle className={`text-2xl font-mono flex items-center gap-1 ${
              priceChange > 0 ? "text-primary" : priceChange < 0 ? "text-destructive" : "text-amber-500"
            }`}>
              {priceChange > 0 ? <TrendingUp className="h-5 w-5" /> : priceChange < 0 ? <TrendingDown className="h-5 w-5" /> : <Minus className="h-5 w-5" />}
              {priceChange > 0 ? "+" : ""}{priceChange?.toFixed(2)} ({priceChangePct?.toFixed(2)}%)
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <CardDescription>Sentiment Score</CardDescription>
            <CardTitle className="text-2xl font-mono">
              {data.sentimentScore?.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle>Price Prediction Model vs Actual</CardTitle>
          <CardDescription>LSTM and Sentiment hybrid model predictions over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[450px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" vertical={false} />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickMargin={10} />
                <YAxis domain={['auto', 'auto']} stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem' }}
                  itemStyle={{ fontFamily: 'monospace' }}
                  labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="actual" name="Actual Price" stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="lstm" name="LSTM (Base)" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} strokeOpacity={0.6} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="hybrid" name="Hybrid (LSTM + Sentiment)" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} style={{ filter: 'drop-shadow(0px 0px 4px hsl(var(--primary)))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
