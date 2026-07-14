import { StageInput } from '../types';
import { execute as heuristicExecute } from '../executor';
import { rerank as heuristicRerank } from '../reranker';
import { interpret as heuristicInterpret } from '../interpreter';
import { Intent } from '../types';
import { LLMProvider } from './types';

const JSON_PROMPT_INTENT = (question: string) =>
  `You extract search intent from a waste-to-value question. Respond only as JSON. Schema: {"wasteIds":[],"focus":"value|buyer|process"}. Question: ${question}`;

export async function interpret(question: string, llm: LLMProvider): Promise<Intent> {
  try {
    const raw = await llm.complete(JSON_PROMPT_INTENT(question));
    const firstBrace = raw.indexOf('{');
    const lastBrace = raw.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      const parsed = JSON.parse(raw.slice(firstBrace, lastBrace + 1)) as Intent;
      if (parsed?.wasteIds?.length) return parsed;
    }
  } catch {
    // fallback
  }
  return heuristicInterpret(question);
}

const JSON_PROMPT = (input: StageInput) =>
  `Rescore these waste-to-value chains given the question. Return JSON with an array "chains" sorted best-first, preserving full objects unchanged except "score". Question: ${input.question}. Chains: ${JSON.stringify(input.chains.map(c => ({ id: c.nodes[0]?.id, score: c.score })))}`;

export async function executeStage(input: StageInput, llm: LLMProvider): Promise<{ chains: typeof input.chains }> {
  try {
    return await llm.completeJson(JSON_PROMPT(input));
  } catch {
    return { chains: heuristicExecute(input).chains };
  }
}

export async function rerankStage(input: StageInput, llm: LLMProvider): Promise<{ chains: typeof input.chains }> {
  try {
    return await llm.completeJson(JSON_PROMPT(input));
  } catch {
    return { chains: heuristicRerank(input).chains };
  }
}
