import { graphStore } from './store';
import { Node, Edge } from '../types/schema';
import seedData from '../data/seed.json';

export function loadSeedData(): void {
  graphStore.load(seedData.nodes as Node[], seedData.edges as Edge[]);
}
