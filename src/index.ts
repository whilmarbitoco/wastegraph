import express from 'express';
import graphRouter from './routes/graph.js';
import { loadSeedData } from './graph/seed.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(graphRouter);

loadSeedData();

app.listen(PORT, () => {
  console.log(`WasteGraph API running on http://localhost:${PORT}`);
});
