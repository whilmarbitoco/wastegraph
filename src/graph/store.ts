import { Node, Edge, NodeType } from '../types/schema';

class GraphStore {
  private nodes: Map<string, Node> = new Map();
  private edges: Edge[] = [];

  addNode(node: Node): void {
    this.nodes.set(node.id, node);
  }

  addEdge(edge: Edge): void {
    this.edges.push(edge);
  }

  getNode(id: string): Node | undefined {
    return this.nodes.get(id);
  }

  getNodesByType(type: NodeType): Node[] {
    return Array.from(this.nodes.values()).filter(n => n.type === type);
  }

  getOutgoingEdges(nodeId: string): Edge[] {
    return this.edges.filter(e => e.source === nodeId);
  }

  getIncomingEdges(nodeId: string): Edge[] {
    return this.edges.filter(e => e.target === nodeId);
  }

  searchNodes(query: string): Node[] {
    const q = query.toLowerCase();
    return Array.from(this.nodes.values()).filter(
      n => n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)
    );
  }

  getAllNodes(): Node[] {
    return Array.from(this.nodes.values());
  }

  getAllEdges(): Edge[] {
    return this.edges;
  }

  clear(): void {
    this.nodes.clear();
    this.edges = [];
  }

  load(nodes: Node[], edges: Edge[]): void {
    this.clear();
    for (const node of nodes) {
      this.addNode(node);
    }
    for (const edge of edges) {
      this.addEdge(edge);
    }
  }
}

export const graphStore = new GraphStore();
