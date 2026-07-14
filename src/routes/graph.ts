import { Router, Request, Response } from 'express';
import { runPipeline } from '../graph/pipeline';
import { graphStore } from '../graph/store';
import { QuerySchema } from '../types/schema';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

router.get('/nodes', (_req: Request, res: Response) => {
  const nodes = graphStore.getAllNodes().map((n) => ({ id: n.id, name: n.name, type: n.type }));
  res.json(nodes);
});

router.post('/query', (req: Request, res: Response) => {
  const parsed = QuerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const result = runPipeline(parsed.data.question);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Pipeline execution failed', stack: error.stack });
  }
});

router.get('/seed', (_req: Request, res: Response) => {
  res.json({ nodes: graphStore.getAllNodes(), edges: graphStore.getAllEdges() });
});

export default router;
