import { graphStore } from './store';
import { Node, Edge, Chain } from '../types/schema';

function dfs(
  nodeId: string,
  path: Node[],
  edgePath: Edge[],
  depth: number,
  maxDepth: number,
  visited: Set<string>,
  chains: Chain[],
): void {
  if (depth > maxDepth) return;

  const node = graphStore.getNode(nodeId);
  if (!node) return;

  const newPath = [...path, node];

  if (node.type === 'buyer' && edgePath.length >= 2) {
    chains.push({
      nodes: newPath,
      edges: edgePath,
      score: scoreChain(newPath, edgePath),
    });
  }

  visited.add(nodeId);
  const outgoing = graphStore.getOutgoingEdges(nodeId);

  for (const edge of outgoing) {
    if (!visited.has(edge.target)) {
      dfs(edge.target, newPath, [...edgePath, edge], depth + 1, maxDepth, visited, chains);
    }
  }

  visited.delete(nodeId);
}

function scoreChain(nodes: Node[], _edges: Edge[]): number {
  let score = 0;
  score += nodes.length * 10;
  if (nodes[nodes.length - 1]?.type === 'buyer') {
    score += 20;
  }
  if (nodes.length >= 3 && nodes.length <= 5) {
    score += 15;
  }
  return score;
}

export function query(question: string): Chain[] {
  const keywords = question.toLowerCase().split(/\s+/);
  const allMatches: Node[] = [];
  const seen = new Set<string>();

  for (const kw of keywords) {
    if (kw.length < 2) continue;
    const matches = graphStore.searchNodes(kw);
    for (const m of matches) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        allMatches.push(m);
      }
    }
  }

  const wasteMatches = allMatches.filter(n => n.type === 'waste');
  const allChains: Chain[] = [];

  for (const waste of wasteMatches) {
    const chains: Chain[] = [];
    dfs(waste.id, [], [], 0, 4, new Set<string>(), chains);
    allChains.push(...chains);
  }

  allChains.sort((a, b) => b.score - a.score);
  return allChains.slice(0, 3);
}
