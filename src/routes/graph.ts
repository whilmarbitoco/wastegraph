import { Router, Request, Response } from 'express';
import { query as runQuery } from '../graph/query.js';
import { graphStore } from '../graph/store.js';
import { QuerySchema } from '../types/schema.js';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

router.get('/nodes', (_req: Request, res: Response) => {
  const nodes = graphStore.getAllNodes().map(n => ({
    id: n.id,
    name: n.name,
    type: n.type,
  }));
  res.json(nodes);
});

router.post('/query', (req: Request, res: Response) => {
  const parsed = QuerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const chains = runQuery(parsed.data.question);
  res.json({ chains });
});

router.get('/seed', (_req: Request, res: Response) => {
  res.json({
    nodes: graphStore.getAllNodes(),
    edges: graphStore.getAllEdges(),
  });
});

export default router;
