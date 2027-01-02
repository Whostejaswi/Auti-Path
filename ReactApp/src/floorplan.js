// KCT Main Block, 3rd floor. The one floor plan the app routes on.
import { dijkstra } from './routing';

export const EXIT = 'Main Elevator';

const graph = {
  'Main Elevator': { Shola: 3, Stairs: 2, 'Waiting Area': 4 },
  Stairs: { 'Main Elevator': 2 },
  'Waiting Area': { 'Main Elevator': 4, 'Lab 1': 5, KCLAS: 12 },
  'Lab 1': { 'Waiting Area': 5, 'Lab 2': 4 },
  'Lab 2': { 'Lab 1': 4 },
  Shola: { 'Main Elevator': 3, Veranda: 5 },
  Veranda: { Shola: 5, 'Long Corridor': 8 },
  'Long Corridor': {
    Veranda: 8,
    'Munch Box': 10,
    KCLAS: 10,
    'Waiting Area': 12,
  },
  'Munch Box': { 'Long Corridor': 10 },
  KCLAS: { 'Long Corridor': 10, 'Waiting Area': 12 },
};

// Extra cost for noisy or busy stretches (anything not listed is 0)
const sensoryCost = {
  Shola: { Veranda: 1 },
  Veranda: { Shola: 1 },
  'Long Corridor': { 'Munch Box': 6, KCLAS: 1 },
  'Munch Box': { 'Long Corridor': 6 },
  KCLAS: { 'Long Corridor': 1 },
};

const SENSORY_MULTIPLIER = 2;

const weightedGraph = {};
for (const from in graph) {
  weightedGraph[from] = {};
  for (const to in graph[from]) {
    weightedGraph[from][to] =
      graph[from][to] + (sensoryCost[from]?.[to] ?? 0) * SENSORY_MULTIPLIER;
  }
}

export function quietRoute(from, to) {
  return dijkstra(weightedGraph, from, to);
}

// What a scanned code means for someone on step `step` of `path`.
// On the route (here or further on): move to that step.
// Anywhere else: lead back to the last confirmed place, then carry on.
export function followScan(path, step, scanned) {
  const ahead = path.indexOf(scanned, step);
  if (ahead !== -1) {
    return { path, step: ahead, goBackTo: null };
  }
  const lastPlace = path[step];
  const wayBack = quietRoute(scanned, lastPlace).path;
  return {
    path: [...wayBack, ...path.slice(step + 1)],
    step: 0,
    goBackTo: lastPlace,
  };
}
