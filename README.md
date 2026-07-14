# WasteGraph

Node/TS Knowledge Graph API for Davao/Tagum waste-to-value chains. Maps 50+ waste streams through processes to products and buyers.

## Setup

```
npm install
npm run dev
```

## API

```
GET  /health
GET  /nodes
GET  /seed
POST /query   { "question": "What can I make from banana stems?" }
```

## Example

```bash
curl -s http://localhost:3001/query \
  -H "Content-Type: application/json" \
  -d '{"question":"What can I make from coconut shells?"}' | jq .
```

## Import graph into Next.js

The `src/graph/` module has zero Express/HTTP dependencies — pure TypeScript. Copy `src/graph/`, `src/types/`, and `src/data/` into any Next.js project:

```ts
import { graphStore } from '@/graph/store';
import { loadSeedData } from '@/graph/seed';
import { query } from '@/graph/query';

loadSeedData();
const result = query('What can I make from banana stems?');
```

## LLM-swappable pipeline

The query pipeline is designed to run deterministically without an LLM, but you can plug in an OpenAI-compatible provider for intent interpretation, execution, and reranking. All LLM calls fail gracefully to the heuristic implementation.

### 1. Choose a provider

- `NoOpLLMProvider` — default; no network calls, deterministic only.
- `OpenAICompatProvider` — works with OpenAI, OpenRouter, or any OpenAI-compatible API.

### 2. Wire it into `runPipeline`

```ts
import { runPipeline } from '@/graph/pipeline';
import { OpenAICompatProvider } from '@/graph/pipeline/llm/openai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { question } = await req.json();
  const llm = new OpenAICompatProvider({
    baseUrl: process.env.LLM_BASE_URL || 'https://openrouter.ai/api/v1',
    apiKey: process.env.LLM_API_KEY || '',
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
  });

  const result = await runPipeline(question, llm);
  return Response.json(result);
}
```

### 3. Environment variables

```bash
LLM_BASE_URL=https://openrouter.ai/api/v1
LLM_API_KEY=sk-or-...
LLM_MODEL=meta-llama/llama-4-maverick
```

### 4. Stage behavior

| Stage | Heuristic fallback | LLM behavior |
|---|---|---|
| `interpreter` | keyword match + node search | JSON intent extraction |
| `planner` | fixed graph BFS plan | unchanged |
| `executor` | DFS chain enumeration | optional LLM rescoring only |
| `reranker` | value/buyer-aware scoring | optional LLM rerank with fallback |
| `validator` | requires buyer terminal | unchanged |
| `answerer` | deterministic formatting | unchanged |

### 5. Notes

- The LLM API is **not required**. Leave `llm` unset to use the default `NoOpLLMProvider`.
- LLM failures are caught per-stage and silently fall back to the heuristic. The `trace` records `"llm_error"` failures.
- The pipeline remains pure TypeScript. There are no LLM SDK dependencies in the graph module itself.
