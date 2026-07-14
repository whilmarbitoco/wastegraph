import { z } from 'zod';

export const NodeType = z.enum(['waste', 'process', 'product', 'buyer']);
export type NodeType = z.infer<typeof NodeType>;

export const EdgeType = z.enum(['processed_into', 'converted_to', 'sold_to', 'bought_by']);
export type EdgeType = z.infer<typeof EdgeType>;

export const NodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: NodeType,
  description: z.string().optional(),
  value: z.number().optional(),
  unit: z.string().optional(),
});

export type Node = z.infer<typeof NodeSchema>;

export const EdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  type: EdgeType,
  metadata: z.record(z.unknown()).optional(),
});

export type Edge = z.infer<typeof EdgeSchema>;

export const QuerySchema = z.object({
  question: z.string().min(1),
});

export type Query = z.infer<typeof QuerySchema>;

export interface Chain {
  nodes: Node[];
  edges: Edge[];
  score: number;
}
