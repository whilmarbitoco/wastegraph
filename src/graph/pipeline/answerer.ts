import { Chain, StageInput, StageOutput } from './types';

function formatChain(chain: Chain): string {
  const first = chain.nodes[0];
  const steps = chain.nodes.slice(1).map((node) => node.name).join(' → ');
  const values = chain.nodes.filter((n) => typeof n.value === 'number').map((n) => `${n.value}${n.unit || ''}`);
  const parts = [`${first.name} → ${steps}`];
  if (values.length) parts.push(`value: ${values.join(', ')}`);
  return parts.join(' | ');
}

export function answer(_input: StageInput, output: StageOutput): StageOutput {
  if (!output.chains.length) {
    return {
      ...output,
      explanation: 'No matching waste-to-value chain found. Try broader terms or another waste type.',
    };
  }

  const lines = output.chains.map((chain, idx) => `${idx + 1}. ${formatChain(chain)}`);
  const explanation = lines.join('\n');

  return { ...output, explanation };
}
