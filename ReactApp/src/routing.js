console.log("Program started");

export function dijkstra(graph, start, end)
{
    const distances = {}; //stores shortest distance from start to each node
    const previous = {}; //stores previous node in the shortest path
    const visited = new Set(); //stores visited nodes
    const queue = [start]; //stores nodes to be visited

    for(let node in graph)
    {
        distances[node] = Infinity; //initialize distances to infinity
        previous[node] = null; //initialize previous nodes to null
    }
    distances[start] = 0; //distance from start to itself is 0

    while(true)
    {
        let CurrentNode = null;
        for(let node in distances)
        {
            if(!visited.has(node) && (CurrentNode === null || distances[node] < distances[CurrentNode]))
            {
                CurrentNode = node;
            }
        }

        if(CurrentNode === null || distances[CurrentNode] === Infinity) break; //all nodes visited or remaining nodes are inaccessible

        visited.add(CurrentNode);

        let neighbours = graph[CurrentNode];

        for(let neighbour in neighbours)
        {
            let distance = neighbours[neighbour];

            if(distances[CurrentNode] + distance < distances[neighbour])
            {
                distances[neighbour] = distances[CurrentNode] + distance;
                previous[neighbour] = CurrentNode;
            }
        }
    }

    const path = [];

    let current = end; // reconstructing the path from end to start using the final node and previous nodes

    while (current !== null)
    {
        path.unshift(current);
        current = previous[current];
    }

    return {
        distance: distances[end],
        path: path
    };
}

// KCT Main Block — 3rd Floor
// Nodes:
//   Main Elevator — entry point (center bottom)
//   Stairs        — left of elevator
//   Waiting Area  — right of elevator (lab wing entry)
//   Lab 1         — below waiting area
//   Lab 2         — below Lab 1
//   Shola         — directly ahead of elevator (3 steps)
//   Veranda       — above Shola (5 steps, walk around)
//   Long Corridor — horizontal corridor at the top
//   Munch Box     — left end of corridor
//   KCLAS         — right end of corridor

const graph =
{
    "Main Elevator": { "Shola": 3, "Stairs": 2, "Waiting Area": 6 },
    "Stairs":        { "Main Elevator": 2 },
    "Waiting Area":  { "Main Elevator": 6, "Lab 1": 5, "KCLAS": 12 },
    "Lab 1":         { "Waiting Area": 5, "Lab 2": 4 },
    "Lab 2":         { "Lab 1": 4 },
    "Shola":         { "Main Elevator": 3, "Veranda": 5 },
    "Veranda":       { "Shola": 5, "Long Corridor": 8 },
    "Long Corridor": { "Veranda": 8, "Munch Box": 10, "KCLAS": 10, "Waiting Area": 12 },
    "Munch Box":     { "Long Corridor": 10 },
    "KCLAS":         { "Long Corridor": 10, "Waiting Area": 12 }
};


const sensoryCost =
{
    "Main Elevator": { "Shola": 0,  "Stairs": 0,  "Waiting Area": 3 },
    "Stairs":        { "Main Elevator": 0 },
    "Waiting Area":  { "Main Elevator": 3, "Lab 1": 0, "KCLAS": 0 },
    "Lab 1":         { "Waiting Area": 0,  "Lab 2": 0 },
    "Lab 2":         { "Lab 1": 0 },
    "Shola":         { "Main Elevator": 0, "Veranda": 1 },
    "Veranda":       { "Shola": 1,  "Long Corridor": 0 },
    "Long Corridor": { "Veranda": 0, "Munch Box": 6, "KCLAS": 1, "Waiting Area": 0 },
    "Munch Box":     { "Long Corridor": 6 }, // noisy — canteen area
    "KCLAS":         { "Long Corridor": 1,  "Waiting Area": 0 }
};

const SENSORY_MULTIPLIER = 2;

function buildWeightedGraph(graph, sensoryCost, multiplier)
{
    const weightedGraph = {};

    for(let node in graph)
    {
        weightedGraph[node] = {};

        for(let neighbour in graph[node])
        {
            weightedGraph[node][neighbour] =
                graph[node][neighbour] +
                (sensoryCost[node][neighbour] * multiplier);
        }
    }

    return weightedGraph;
}

const weightedGraph = buildWeightedGraph(graph, sensoryCost, SENSORY_MULTIPLIER);
console.log("\n=== Test 1: Main Elevator → Munch Box ===");
const r1 = dijkstra(weightedGraph, "Main Elevator", "Munch Box");
console.log("Path: " + r1.path.join(" → "));
console.log("Total cost: " + r1.distance);

console.log("\n=== Test 2: Main Elevator → Lab 2 ===");
const r2 = dijkstra(weightedGraph, "Main Elevator", "Lab 2");
console.log("Path: " + r2.path.join(" → "));
console.log("Total cost: " + r2.distance);

console.log("\n=== Test 3: Main Elevator → KCLAS ===");
const r3 = dijkstra(weightedGraph, "Main Elevator", "KCLAS");
console.log("Path: " + r3.path.join(" → "));
console.log("Total cost: " + r3.distance);

console.log("\n=== Test 4: Lab 2 → Munch Box ===");
const r4 = dijkstra(weightedGraph, "Lab 2", "Munch Box");
console.log("Path: " + r4.path.join(" → "));
console.log("Total cost: " + r4.distance);

console.log("\n=== Test 5: KCLAS → Munch Box ===");
const r5 = dijkstra(weightedGraph, "KCLAS", "Munch Box");
console.log("Path: " + r5.path.join(" → "));
console.log("Total cost: " + r5.distance);