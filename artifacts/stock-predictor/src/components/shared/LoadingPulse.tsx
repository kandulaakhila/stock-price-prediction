import { Activity } from "lucide-react";

export function LoadingPulse({ text = "Loading data..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-4">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-20"></span>
        <Activity className="relative inline-flex h-6 w-6 text-primary" />
      </div>
      <div className="text-sm font-mono text-muted-foreground animate-pulse">
        {text}
      </div>
    </div>
  );
}
