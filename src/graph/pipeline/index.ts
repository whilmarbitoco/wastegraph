import { interpret as heuristicInterpret } from './interpreter';
import { execute as heuristicExecute } from './executor';
import { rerank as heuristicRerank } from './reranker';
import { answer } from './answerer';
import { validate } from './validator';
import { StageInput, StageOutput, TraceEntry, Chain } from './types';
import { graphStore } from '../store';
import { LLMProvider } from './llm/types';
import { interpret as llmInterpret, executeStage as llmExecute, rerankStage as llmRerank } from './llm/orchestrator';

const record = (trace: TraceEntry[], stage: string, output: Record<string, unknown>, durationMs: number) => {
  trace.push({ stage, output, durationMs });
};

export async function runPipeline(question: string, llm: LLMProvider = new (require('./llm/noop').NoOpLLMProvider)()): Promise<{ chains: Chain[]; explanation: string; trace: TraceEntry[] }> {
  const trace: TraceEntry[] = [];

  const graphApi = {
    searchNodes: (q: string) => graphStore.searchNodes(q),
    getNode: (id: string) => graphStore.getNode(id),
    getOutgoingEdges: (nodeId: string) => graphStore.getOutgoingEdges(nodeId),
    getAllNodes: () => graphStore.getAllNodes(),
  };

  const t0Interpreter = Date.now();
  const intent = await llmInterpret(question, llm);
  record(trace, 'interpreter', { intent }, Date.now() - t0Interpreter);

  const t0Planner = Date.now();
  record(trace, 'planner', { strategy: 'graph_bfs', maxDepth: 4 }, Date.now() - t0Planner);

  const t0Executor = Date.now();
  const executedResult = await llmExecute({ question, graph: graphApi, intent, chains: [], trace } as any, llm);
  const executedChains = Array.isArray(executedResult?.chains) ? executedResult.chains : heuristicExecute({ question, graph: graphApi, intent, chains: [], trace }).chains;
  record(trace, 'executor', { chains_found: executedChains.length }, Date.now() - t0Executor);

  const t0Reranker = Date.now();
  const rerankedResult = await llmRerank({ question, graph: graphApi, intent, chains: executedChains, trace } as any, llm);
  const rerankedChains = Array.isArray(rerankedResult?.chains) ? rerankedResult.chains : heuristicRerank({ question, graph: graphApi, intent, chains: executedChains, trace }).chains;
  record(trace, 'reranker', { reranked: true, top_score: rerankedChains[0]?.score ?? 0 }, Date.now() - t0Reranker);

  const reranked = { chains: rerankedChains } as StageOutput;
  const validated = validate({ question, graph: graphApi, intent, chains: reranked.chains, trace } as any, reranked);
  record(trace, 'validator', { valid: validated.valid, chains_after: validated.chains.length }, 0);

  const answered = answer({ question, graph: graphApi, intent, chains: validated.chains, trace } as any, validated);
  record(trace, 'answerer', { explanation: (answered.explanation || '').slice(0, 80) }, 0);

  return {
    chains: answered.chains,
    explanation: answered.explanation || '',
    trace,
  };
}
