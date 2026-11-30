import { MinHeap } from "./heap.ts";

export interface ParentNode<T> {
  readonly state: T;
  readonly prevKey: string | undefined;
}

export function reconstructPath<T>(
  parents: ReadonlyMap<string, ParentNode<T>>,
  goalKey: string,
): T[] {
  const path: T[] = [];
  let cursor: string | undefined = goalKey;
  while (cursor !== undefined) {
    const node = parents.get(cursor);
    if (!node) break;
    path.push(node.state);
    cursor = node.prevKey;
  }
  path.reverse();
  return path;
}

export interface BfsOptions<T> {
  readonly start: T;
  readonly key: (state: T) => string;
  readonly neighbors: (state: T) => Iterable<T>;
  readonly isGoal?: (state: T) => boolean;
}

export interface SearchResult<T> {
  readonly found?: T;
  readonly foundKey?: string;
  readonly distance?: number;
  readonly distances: Map<string, number>;
  readonly path: () => T[];
}

export function bfs<T>(options: BfsOptions<T>): SearchResult<T> {
  const { start, key, neighbors, isGoal } = options;
  const startKey = key(start);
  const distances = new Map<string, number>([[startKey, 0]]);
  const parents = new Map<string, ParentNode<T>>([
    [startKey, { state: start, prevKey: undefined }],
  ]);

  const queue: T[] = [start];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++]!;
    const currentKey = key(current);
    const currentDist = distances.get(currentKey)!;

    if (isGoal?.(current)) {
      return {
        found: current,
        foundKey: currentKey,
        distance: currentDist,
        distances,
        path: () => reconstructPath(parents, currentKey),
      };
    }

    for (const next of neighbors(current)) {
      const nextKey = key(next);
      if (distances.has(nextKey)) continue;
      distances.set(nextKey, currentDist + 1);
      parents.set(nextKey, { state: next, prevKey: currentKey });
      queue.push(next);
    }
  }

  return {
    distances,
    path: () => [],
  };
}

export interface WeightedEdge<T> {
  readonly state: T;
  readonly cost: number;
}

export interface DijkstraOptions<T> {
  readonly start: T;
  readonly key: (state: T) => string;
  readonly neighbors: (state: T) => Iterable<WeightedEdge<T>>;
  readonly isGoal?: (state: T) => boolean;
}

export function dijkstra<T>(options: DijkstraOptions<T>): SearchResult<T> {
  const { start, key, neighbors, isGoal } = options;
  const startKey = key(start);
  const distances = new Map<string, number>([[startKey, 0]]);
  const parents = new Map<string, ParentNode<T>>([
    [startKey, { state: start, prevKey: undefined }],
  ]);

  const heap = new MinHeap<{ state: T; key: string; dist: number }>(
    (a, b) => a.dist - b.dist,
  );
  heap.push({ state: start, key: startKey, dist: 0 });

  while (!heap.isEmpty) {
    const current = heap.pop()!;
    const bestKnown = distances.get(current.key);
    if (bestKnown !== undefined && current.dist > bestKnown) continue;

    if (isGoal?.(current.state)) {
      return {
        found: current.state,
        foundKey: current.key,
        distance: current.dist,
        distances,
        path: () => reconstructPath(parents, current.key),
      };
    }

    for (const edge of neighbors(current.state)) {
      const nextKey = key(edge.state);
      const nextDist = current.dist + edge.cost;
      const prevBest = distances.get(nextKey);
      if (prevBest === undefined || nextDist < prevBest) {
        distances.set(nextKey, nextDist);
        parents.set(nextKey, { state: edge.state, prevKey: current.key });
        heap.push({ state: edge.state, key: nextKey, dist: nextDist });
      }
    }
  }

  return {
    distances,
    path: () => [],
  };
}

export interface AStarOptions<T> {
  readonly start: T;
  readonly key: (state: T) => string;
  readonly neighbors: (state: T) => Iterable<WeightedEdge<T>>;
  readonly heuristic: (state: T) => number;
  readonly isGoal: (state: T) => boolean;
}

export interface AStarResult<T> {
  readonly found?: T;
  readonly cost?: number;
  readonly path: T[];
}

export function aStar<T>(options: AStarOptions<T>): AStarResult<T> {
  const { start, key, neighbors, heuristic, isGoal } = options;
  const startKey = key(start);
  const gScores = new Map<string, number>([[startKey, 0]]);
  const parents = new Map<string, ParentNode<T>>([
    [startKey, { state: start, prevKey: undefined }],
  ]);

  const heap = new MinHeap<{ state: T; key: string; g: number; f: number }>(
    (a, b) => a.f - b.f,
  );
  heap.push({ state: start, key: startKey, g: 0, f: heuristic(start) });

  while (!heap.isEmpty) {
    const current = heap.pop()!;
    const bestG = gScores.get(current.key);
    if (bestG !== undefined && current.g > bestG) continue;

    if (isGoal(current.state)) {
      return {
        found: current.state,
        cost: current.g,
        path: reconstructPath(parents, current.key),
      };
    }

    for (const edge of neighbors(current.state)) {
      const nextKey = key(edge.state);
      const tentativeG = current.g + edge.cost;
      const prevBest = gScores.get(nextKey);
      if (prevBest === undefined || tentativeG < prevBest) {
        gScores.set(nextKey, tentativeG);
        parents.set(nextKey, { state: edge.state, prevKey: current.key });
        heap.push({
          state: edge.state,
          key: nextKey,
          g: tentativeG,
          f: tentativeG + heuristic(edge.state),
        });
      }
    }
  }

  return { path: [] };
}

export interface FloodFillOptions<T> {
  readonly start: T;
  readonly key: (state: T) => string;
  readonly neighbors: (state: T) => Iterable<T>;
}

export function floodFill<T>(options: FloodFillOptions<T>): Map<string, T> {
  const { start, key, neighbors } = options;
  const visited = new Map<string, T>([[key(start), start]]);
  const queue: T[] = [start];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++]!;
    for (const next of neighbors(current)) {
      const nextKey = key(next);
      if (visited.has(nextKey)) continue;
      visited.set(nextKey, next);
      queue.push(next);
    }
  }

  return visited;
}
