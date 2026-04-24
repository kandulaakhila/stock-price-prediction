import { Link, useLocation } from "wouter";
import { useTicker } from "@/contexts/TickerContext";
import { Search, Activity, Code2, LineChart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const { ticker, setTicker } = useTicker();
  const [searchInput, setSearchInput] = useState(ticker);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setTicker(searchInput.trim().toUpperCase());
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center gap-6 px-4 md:px-8 mx-auto">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary mr-6">
          <Activity className="h-5 w-5" />
          <span className="hidden md:inline-block">StockSage</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className={`transition-colors hover:text-foreground/80 ${
              location === "/" ? "text-foreground" : "text-foreground/60"
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/analysis"
            className={`transition-colors hover:text-foreground/80 ${
              location === "/analysis" ? "text-foreground" : "text-foreground/60"
            }`}
          >
            Analysis
          </Link>
          <Link
            href="/code"
            className={`flex items-center gap-1 transition-colors hover:text-foreground/80 ${
              location === "/code" ? "text-foreground" : "text-foreground/60"
            }`}
          >
            <Code2 className="h-4 w-4" />
            Code
          </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end">
          <form onSubmit={handleSearch} className="flex w-full max-w-sm items-center space-x-2">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search ticker..."
                className="w-full bg-muted pl-8 md:w-[300px] font-mono uppercase"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">
              Predict
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
