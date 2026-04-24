import { useTicker } from "@/contexts/TickerContext";
import { 
  useGetModelMetrics, 
  useGetSentiment,
  getGetModelMetricsQueryKey,
  getGetSentimentQueryKey
} from "@workspace/api-client-react";
import { LoadingPulse } from "@/components/shared/LoadingPulse";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

export default function Analysis() {
  const { ticker } = useTicker();
  
  const { data: metrics, isPending: metricsPending } = useGetModelMetrics(
    { ticker },
    { query: { enabled: !!ticker, queryKey: getGetModelMetricsQueryKey({ ticker }) } }
  );

  const { data: sentiment, isPending: sentimentPending } = useGetSentiment(
    { ticker },
    { query: { enabled: !!ticker, queryKey: getGetSentimentQueryKey({ ticker }) } }
  );

  if (metricsPending || sentimentPending) {
    return <LoadingPulse text={`Loading deep analysis for ${ticker}...`} />;
  }

  if (!metrics || !sentiment) {
    return <div className="text-center p-10 text-muted-foreground">Analysis data unavailable.</div>;
  }

  const lossData = metrics.trainingLoss?.map((loss, i) => ({
    epoch: i + 1,
    trainingLoss: loss,
    validationLoss: metrics.validationLoss[i]
  })) || [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono">{ticker} Analysis</h1>
        <p className="text-muted-foreground mt-1">Model Evaluation & Sentiment Breakdown</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle>Model Metrics</CardTitle>
            <CardDescription>LSTM Performance Statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">MSE</p>
                <p className="text-xl font-mono">{metrics.mse?.toFixed(6)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">RMSE</p>
                <p className="text-xl font-mono">{metrics.rmse?.toFixed(6)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">MAE</p>
                <p className="text-xl font-mono">{metrics.mae?.toFixed(6)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">R² Score</p>
                <p className="text-xl font-mono">{metrics.r2?.toFixed(4)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Epochs</p>
                <p className="text-xl font-mono">{metrics.epochs}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Samples (Train/Test)</p>
                <p className="text-xl font-mono">{metrics.trainingSamples} / {metrics.testSamples}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle>Training History</CardTitle>
            <CardDescription>Loss reduction over epochs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lossData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" vertical={false} />
                  <XAxis dataKey="epoch" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="trainingLoss" name="Train Loss" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="validationLoss" name="Val Loss" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Sentiment Analysis</CardTitle>
              <CardDescription>Recent headlines and NLP sentiment scoring</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-primary border-primary">Pos: {sentiment.positiveCount}</Badge>
              <Badge variant="outline" className="text-destructive border-destructive">Neg: {sentiment.negativeCount}</Badge>
              <Badge variant="outline" className="text-muted-foreground border-muted-foreground">Neu: {sentiment.neutralCount}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-[50%]">Headline</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Polarity</TableHead>
                <TableHead className="text-right">Label</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sentiment.headlines?.map((h, i) => (
                <TableRow key={i} className="border-border">
                  <TableCell className="font-medium">{h.headline}</TableCell>
                  <TableCell className="font-mono">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden relative">
                        <div 
                          className={`absolute top-0 bottom-0 left-1/2 w-1/2 origin-left transition-all ${
                            h.label === "POSITIVE" ? "bg-primary" : h.label === "NEGATIVE" ? "bg-destructive rotate-180" : "bg-muted-foreground"
                          }`}
                          style={{ transform: `scaleX(${Math.abs(h.score)}) ${h.label === "NEGATIVE" ? "rotate(180deg)" : ""}` }}
                        />
                      </div>
                      <span>{h.score.toFixed(3)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">{h.polarity.toFixed(3)}</TableCell>
                  <TableCell className="text-right">
                    <Badge className={
                      h.label === "POSITIVE" ? "bg-primary/20 text-primary hover:bg-primary/30" :
                      h.label === "NEGATIVE" ? "bg-destructive/20 text-destructive hover:bg-destructive/30" :
                      "bg-muted text-muted-foreground hover:bg-muted/80"
                    } variant="secondary">
                      {h.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {(!sentiment.headlines || sentiment.headlines.length === 0) && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No headlines available for sentiment analysis.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
