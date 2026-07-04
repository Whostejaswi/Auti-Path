console.log("Program started");

function dijkstra(graph, start, end)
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

const graph =
{
    "Admin Entrance": {"Munch Box" :5, "Library": 3, "Gnana Sabha": 1, "KCLAS": 4},
    "Gnana Sabha": {"Munch Box": 6, "Admin Entrance": 1, "KCLAS": 3, "SKT": 6},
    "Library": {"Admin Entrance": 3, "Gnana Sabha": 4, "KCLAS": 5, "SKT": 4},
    "KCLAS": {"Admin Entrance": 4, "Gnana Sabha": 3, "Library": 5},
    "Munch Box": {"Admin Entrance": 5, "Gnana Sabha": 6},
    "SKT": {"Gnana Sabha": 6, "Library": 4}
};

//Sensory cost represents the noisy paths in the graph. Higher the cost, more noisy is the path
const sensoryCost =
{
    "Admin Entrance": {"Munch Box":0, "Library":0, "Gnana Sabha":1, "KCLAS":0},
    "Gnana Sabha": {"Munch Box":5, "Admin Entrance":1, "KCLAS":2, "SKT":8},
    "Library": {"Admin Entrance":0, "Gnana Sabha":3, "KCLAS":1, "SKT":0},
    "KCLAS": {"Admin Entrance":0, "Gnana Sabha":2, "Library":1},
    "Munch Box": {"Admin Entrance":0, "Gnana Sabha":5},
    "SKT": {"Gnana Sabha":8, "Library":0}
};

// Sensory multiplier is a constant that penalizes the weighted graph based on the sensory cost. Higher the multiplier, more the penalty for noisy paths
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

const result = dijkstra(weightedGraph, "Admin Entrance", "SKT");

console.log(result);