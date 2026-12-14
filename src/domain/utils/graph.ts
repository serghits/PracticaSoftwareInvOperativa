import type { NetworkEdge } from '../types/network.types';

export function extractNodes(edges: readonly NetworkEdge[]): string[] {
  const seen = new Set<string>();
  for (const e of edges) {
    if (e.from.trim()) seen.add(e.from.trim());
    if (e.to.trim()) seen.add(e.to.trim());
  }
  return Array.from(seen);
}

export class UnionFind {
  private readonly parent: Record<string, string> = {};

  constructor(nodes: readonly string[]) {
    for (const n of nodes) {
      this.parent[n] = n;
    }
  }

  find(x: string): string {
    const p = this.parent[x];
    if (!p || p === x) return x;
    const root = this.find(p);
    this.parent[x] = root;
    return root;
  }

  union(a: string, b: string): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    this.parent[ra] = rb;
    return true;
  }
}

export function bfsPath(
  nodes: readonly string[],
  adj: Record<string, Array<{ to: string; cap: number }>>,
  source: string,
  sink: string
): string[] | null {
  if (!nodes.includes(source) || !nodes.includes(sink)) return null;
  const queue: string[] = [source];
  const parent: Record<string, string | null> = { [source]: null };

  while (queue.length > 0) {
    const u = queue.shift();
    if (!u) break;
    if (u === sink) break;
    for (const edge of adj[u] ?? []) {
      if (!(edge.to in parent) && edge.cap > 1e-7) {
        parent[edge.to] = u;
        queue.push(edge.to);
      }
    }
  }

  if (!(sink in parent)) return null;
  const path: string[] = [];
  let cur: string | null = sink;
  while (cur) {
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }
  return path;
}
