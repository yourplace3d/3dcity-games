export interface Declaration {
  id: string;
  file: string;
  kind: string;
  line: number;
  endLine: number;
  exported: boolean;
  signature: string;
  doc: string;
}

export interface Edge {
  from: string;
  to: string;
  kind: 'call' | 'write' | 'read' | 'type' | 'import' | 'extends' | 'implements';
  line: number;
  names?: string[];
}

export interface Graph {
  nodes: Declaration[];
  edges: Edge[];
  unseen: { file: string; line: number; expression: string; key: string | null; receiver?: string; target?: string }[];
  buildMs: number;
  hit: boolean;
}

export interface Options {
  all?: boolean;
  like?: boolean;
  depth?: number;
  match?: string;
  diff?: string;
}

export function query(graph: Graph, command: string, target?: string, options?: Options): {
  status: number;
  rows: { text: string; node?: Declaration; [field: string]: unknown }[];
};
