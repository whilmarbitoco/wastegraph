import { Node, Intent } from './types';
import { graphStore } from '../store';

const VALUE_HINTS = [
  'cheapest', 'expensive', 'profit', 'value', 'revenue', 'price', 'sell',
  'cost', 'cheap', 'affordable', 'gain', 'income',
];
const BUYER_HINTS = ['buyer', 'who buys', 'where to sell', 'market', 'sold to', 'shop'];
const PROCESS_HINTS = ['process', 'how to make', 'equipment', 'machine', 'method'];

export function interpret(question: string): Intent {
  const q = question.toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);

  const matchNodes = new Set<string>();
  for (const token of tokens) {
    if (token.length < 2) continue;
    for (const node of graphStore.searchNodes(token)) {
      matchNodes.add(node.id);
    }
  }

  const wasteIds = Array.from(matchNodes).filter((id) => {
    const n = graphStore.getNode(id);
    return n?.type === 'waste';
  });

  let focus: Intent['focus'] = 'value';
  if (BUYER_HINTS.some((h) => q.includes(h))) focus = 'buyer';
  else if (PROCESS_HINTS.some((h) => q.includes(h))) focus = 'process';

  return { wasteIds, focus };
}
