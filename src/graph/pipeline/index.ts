import { StageInput, StageOutput, TraceEntry, Intent, Chain, Edge } from './types';
import { interpret } from './interpreter';
import { execute } from './executor';
import { rerank } from './reranker';
import { answer } from './answerer';
import { validate } from './validator';
import { Node } from '../../types/schema';
import { graphStore } from '../store';

const record = (trace: TraceEntry[], stage: string, output: Record<string, unknown>, durationMs: number) => {
  trace.push({ stage, output, durationMs });
};

export function runPipeline(question: string): { chains: Chain[]; explanation: string; trace: TraceEntry[] } {
  const trace: TraceEntry[] = [];

  const graphApi = {
    searchNodes: (q: string) => graphStore.searchNodes(q),
    getNode: (id: string) => graphStore.getNode(id),
    getOutgoingEdges: (nodeId: string) => graphStore.getOutgoingEdges(nodeId),
    getAllNodes: () => graphStore.getAllNodes(),
  };

  const t0Interpreter = Date.now();
  const intent: Intent = interpret(question);
  record(trace, 'interpreter', { intent }, Date.now() - t0Interpreter);

  const t0Planner = Date.now();
  record(trace, 'planner', { strategy: 'graph_bfs', maxDepth: 4 }, Date.now() - t0Planner);

  const t0Executor = Date.now();
  let executed = execute({ question, graph: graphApi, intent, chains: [], trace } as any);
  record(trace, 'executor', { chains_found: executed.chains.length }, Date.now() - t0Executor);

  const t0Reranker = Date.now();
  let reranked = rerank({ question, graph: graphApi, intent, chains: executed.chains, trace } as any);
  record(trace, 'reranker', { reranked: true, top_score: reranked.chains[0]?.score ?? 0 }, Date.now() - t0Reranker);

  const t0Validator = Date.now();
  let validated = validate({ question, graph: graphApi, intent, chains: reranked.chains, trace } as any, reranked);
  record(trace, 'validator', { valid: validated.valid, chains_after: validated.chains.length }, Date.now() - t0Validator);

  const t0Answerer = Date.now();
  let answered = answer({ question, graph: graphApi, intent, chains: validated.chains, trace } as any, validated);
  record(trace, 'answerer', { explanation: (answered.explanation || '').slice(0, 80) }, Date.now() - t0Answerer);

  return {
    chains: answered.chains,
    explanation: answered.explanation || '',
    trace,
  };
}
