import { quietRoute, followScan } from '../src/floorplan';

const path = [
  'Main Elevator',
  'Shola',
  'Veranda',
  'Long Corridor',
  'Munch Box',
];

test('routes from the elevator to Munch Box', () => {
  expect(quietRoute('Main Elevator', 'Munch Box').path).toEqual(path);
});

test('scanning the next place moves forward', () => {
  expect(followScan(path, 0, 'Shola')).toEqual({
    path,
    step: 1,
    goBackTo: null,
  });
});

test('scanning further along the route skips ahead', () => {
  expect(followScan(path, 0, 'Long Corridor').step).toBe(3);
});

test('a wrong turn leads back to the last place, then carries on', () => {
  expect(followScan(path, 1, 'Stairs')).toEqual({
    path: [
      'Stairs',
      'Main Elevator',
      'Shola',
      'Veranda',
      'Long Corridor',
      'Munch Box',
    ],
    step: 0,
    goBackTo: 'Shola',
  });
});

test('every place can be reached from every other place', () => {
  const places = [
    'Main Elevator',
    'Stairs',
    'Waiting Area',
    'Lab 1',
    'Lab 2',
    'Shola',
    'Veranda',
    'Long Corridor',
    'Munch Box',
    'KCLAS',
  ];
  for (const from of places) {
    for (const to of places) {
      expect(quietRoute(from, to).path[0]).toBe(from);
    }
  }
});
