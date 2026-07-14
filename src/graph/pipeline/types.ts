export interface Node {
  id: string;
  name: string;
  type: 'waste' | 'process' | 'product' | 'buyer';
  description?: string;
  value?: number;
  unit?: string;
}

export interface Edge {
  source: string;
  target: string;
  type: 'processed_into' | 'converted_to' | 'sold_to' | 'bought_by';
}

export interface Chain {
  nodes: Node[];
  edges: Edge[];
  score: number;
}

export interface TraceEntry {
  stage: string;
  output: Record<string, unknown>;
  durationMs: number;
}

export interface Intent {
  wasteIds: string[];
  focus: 'value' | 'buyer' | 'process';
}

export interface StageInput {
  question: string;
  graph: {
    searchNodes(query: string): Node[];
    getNode(id: string): Node | undefined;
    getOutgoingEdges(nodeId: string): Edge[];
    getAllNodes(): Node[];
  };
  intent: Intent;
  chains: Chain[];
  trace: TraceEntry[];
}

export interface StageOutput {
  chains: Chain[];
  explanation?: string;
  intent?: Intent;
  valid?: boolean;
}
