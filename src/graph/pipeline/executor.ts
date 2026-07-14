import { Chain, StageInput, StageOutput, Edge } from './types';
import { graphStore } from '../store';

function dfs(
  nodeId: string,
  pathIds: string[],
  pathEdges: Edge[],
  depth: number,
  maxDepth: number,
  visited: Set<string>,
  chains: Chain[],
): void {
  if (depth > maxDepth) return;

  const node = graphStore.getNode(nodeId);
  if (!node) return;

  const newPathIds = [...pathIds, node.id];

  if (node.type === 'buyer' && pathEdges.length >= 2) {
    const nodes = newPathIds.map((id) => graphStore.getNode(id)).filter((n): n is NonNullable<ReturnType<typeof graphStore.getNode>> => Boolean(n));
    chains.push({
      nodes,
      edges: pathEdges,
      score: scoreChain(nodes),
    });
  }

  visited.add(nodeId);
  const outgoing = graphStore.getOutgoingEdges(nodeId);

  for (const edge of outgoing) {
    if (!visited.has(edge.target)) {
      dfs(edge.target, newPathIds, [...pathEdges, edge], depth + 1, maxDepth, visited, chains);
    }
  }

  visited.delete(nodeId);
}

function scoreChain(nodes: NonNullable<ReturnType<typeof graphStore.getNode>>[]): number {
  let score = nodes.length * 10;
  if (nodes[nodes.length - 1]?.type === 'buyer') score += 20;
  if (nodes.length >= 3 && nodes.length <= 5) score += 15;
  if (nodes.some((n) => typeof n.value === 'number')) score += 10;
  return score;
}

export function execute(input: StageInput): StageOutput {
  const keywords = input.question.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const allMatches: string[] = [];
  const seen = new Set<string>();

  for (const kw of keywords) {
    if (kw.length < 2) continue;
    const matches = graphStore.searchNodes(kw);
    for (const m of matches) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        allMatches.push(m.id);
      }
    }
  }

  const wasteMatches = allMatches.filter((id) => graphStore.getNode(id)?.type === 'waste');
  const startIds = wasteMatches.length > 0 ? wasteMatches : allMatches;

  const allChains: Chain[] = [];

  for (const startId of startIds) {
    const chains: Chain[] = [];
    dfs(startId, [], [], 0, 4, new Set<string>(), chains);
    allChains.push(...chains);
  }

  allChains.sort((a, b) => b.score - a.score);
  return { chains: allChains.slice(0, 5) };
}
