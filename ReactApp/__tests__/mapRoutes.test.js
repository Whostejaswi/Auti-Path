import { buildGraph } from '../src/backend/autipath-backend';
import { isCompleteMap } from '../src/map/isCompleteMap';
import { dijkstra } from '../src/routing';
import { quietRoute } from '../src/floorplan';
import data from './fixtures/floor_kct_3.json';

// buildGraph needs no network, so Firebase itself is left out
jest.mock('firebase/firestore', () => ({}));
jest.mock('firebase/auth', () => ({}));

const map = { floor: data.floors[0], nodes: data.nodes, edges: data.edges };
const label = id => map.nodes.find(node => node.id === id).label;

test('the Firebase map gives the same 90 routes as the app', () => {
  const graph = buildGraph(map);
  let checked = 0;
  for (const from of map.nodes) {
    for (const to of map.nodes) {
      if (from === to) continue;
      const route = dijkstra(graph, from.id, to.id).path.map(label);
      expect(route).toEqual(quietRoute(from.label, to.label).path);
      checked += 1;
    }
  }
  expect(checked).toBe(90);
});

test('only a complete map is accepted', () => {
  expect(isCompleteMap(map)).toBe(true);
  expect(isCompleteMap({ ...map, edges: map.edges.slice(1) })).toBe(false);
  expect(isCompleteMap({ ...map, nodes: [] })).toBe(false);
  expect(isCompleteMap(null)).toBe(false);
});
