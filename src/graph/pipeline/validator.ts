import { Chain, StageInput, StageOutput } from './types';
import { execute } from './executor';

export function validate(input: StageInput, output: StageOutput): StageOutput {
  const hasChains = output.chains.length > 0;
  const allHaveBuyer = output.chains.every((c) => c.nodes[c.nodes.length - 1]?.type === 'buyer');

  if (!hasChains || !allHaveBuyer) {
    const retry = execute(input);
    return {
      chains: retry.chains,
      valid: retry.chains.length > 0,
    };
  }

  return { ...output, valid: true };
}
