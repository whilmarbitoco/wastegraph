import { Chain, StageInput, StageOutput } from './types';

function sumChainValue(chain: Chain): number {
  return chain.nodes.reduce((sum, node) => sum + (node.value || 0), 0);
}

function buyerDensity(chain: Chain): number {
  return chain.nodes.filter((n) => n.type === 'buyer').length;
}

function lengthPenalty(chain: Chain): number {
  const len = chain.nodes.length;
  if (len <= 4) return 0;
  return (len - 4) * 5;
}

export function rerank(input: StageInput): StageOutput {
  const { chains, intent } = input;

  const rescored = chains.map((chain) => {
    let bonus = 0;

    if (intent.focus === 'value') {
      bonus += sumChainValue(chain) / 10;
    }
    if (intent.focus === 'buyer') {
      bonus += buyerDensity(chain) * 15;
    }

    const penalty = lengthPenalty(chain);
    const finalScore = chain.score + bonus - penalty;

    return { ...chain, score: finalScore };
  });

  rescored.sort((a, b) => b.score - a.score);
  return { chains: rescored.slice(0, 3) };
}
