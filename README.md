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
