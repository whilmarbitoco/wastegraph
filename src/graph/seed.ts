import { graphStore } from './store';
import { Node, Edge } from '../types/schema';
import seedData from '../data/seed.json';

export function loadSeedData(): void {
  const nodes = (seedData.nodes as Node[]).map((n) => ({ ...n }));
  const edges = (seedData.edges as Edge[]).map((e) => ({ ...e }));
  graphStore.load(nodes, edges);

  (global as any).__WASTEGRAPH_NODES__ = nodes;
  (global as any).__WASTEGRAPH_EDGES__ = edges;
}
