# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Stock Price Predictor (stock-predictor)
- **Path**: `artifacts/stock-predictor/`
- **Preview**: `/`
- **Purpose**: Interactive dashboard for LSTM + Sentiment hybrid stock price prediction
- **Pages**: Dashboard (predictions chart + buy/sell signal), Analysis (model metrics + sentiment breakdown), Code (Python file explorer)
- **Python Project Files**: `artifacts/stock-predictor/python-project/` — includes main.py, model.py, sentiment.py, utils.py, requirements.txt for running locally in VS Code

### API Server (api-server)
- **Path**: `artifacts/api-server/`
- **Preview**: `/api`
- **Routes**:
  - `POST /api/stocks/predict` — LSTM + sentiment hybrid prediction
  - `GET /api/stocks/sentiment?ticker=` — sentiment analysis on financial headlines
  - `GET /api/stocks/history?ticker=` — historical price data with moving averages
  - `GET /api/stocks/model-metrics?ticker=` — MSE, RMSE, R2, training loss curves
