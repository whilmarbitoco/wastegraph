import { Chain, Intent } from './types';

export interface Plan {
  startFrom: 'waste' | 'product' | 'buyer';
  maxDepth: number;
  requireBuyer: boolean;
}

export function plan(intent: Intent): Plan {
  if (intent.wasteIds.length > 0) {
    return { startFrom: 'waste', maxDepth: 4, requireBuyer: true };
  }
  return { startFrom: 'product', maxDepth: 4, requireBuyer: true };
}
