import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { dijkstra } from '../routing';

const locations = [
    'Main Elevator',
    'Shola',
    'Veranda',
    'Munch Box',
    'KCLAS',
    'Waiting Area',
    'Lab 1',
    'Lab 2',
];

const graph = {
    "Main Elevator": { "Shola": 3, "Stairs": 2, "Waiting Area": 4 },
    "Stairs":        { "Main Elevator": 2 },
    "Waiting Area":  { "Main Elevator": 4, "Lab 1": 5, "KCLAS": 12 },
    "Lab 1":         { "Waiting Area": 5, "Lab 2": 4 },
    "Lab 2":         { "Lab 1": 4 },
    "Shola":         { "Main Elevator": 3, "Veranda": 5 },
    "Veranda":       { "Shola": 5, "Long Corridor": 8 },
    "Long Corridor": { "Veranda": 8, "Munch Box": 10, "KCLAS": 10, "Waiting Area": 12 },
    "Munch Box":     { "Long Corridor": 10 },
    "KCLAS":         { "Long Corridor": 10, "Waiting Area": 12 }
};

const sensoryCost = {
    "Main Elevator": { "Shola": 0,  "Stairs": 0,  "Waiting Area": 0 },
    "Stairs":        { "Main Elevator": 0 },
    "Waiting Area":  { "Main Elevator": 0, "Lab 1": 0, "KCLAS": 0 },
    "Lab 1":         { "Waiting Area": 0,  "Lab 2": 0 },
    "Lab 2":         { "Lab 1": 0 },
    "Shola":         { "Main Elevator": 0, "Veranda": 1 },
    "Veranda":       { "Shola": 1,  "Long Corridor": 0 },
    "Long Corridor": { "Veranda": 0, "Munch Box": 6, "KCLAS": 1, "Waiting Area": 0 },
    "Munch Box":     { "Long Corridor": 6 },
    "KCLAS":         { "Long Corridor": 1,  "Waiting Area": 0 }
};

const SENSORY_MULTIPLIER = 2;

function buildWeightedGraph(graph, sensoryCost, multiplier) {
    const weightedGraph = {};
    for (let node in graph) {
        weightedGraph[node] = {};
        for (let neighbour in graph[node]) {
            weightedGraph[node][neighbour] =
                graph[node][neighbour] +
                (sensoryCost[node][neighbour] * multiplier);
        }
    }
    return weightedGraph;
}

const weightedGraph = buildWeightedGraph(graph, sensoryCost, SENSORY_MULTIPLIER);

function SelectDestinationScreen({ route, navigation }) {

    // Receive starting point passed from StartingPointScreen
    // This replaces the old hardcoded CURRENT_POSITION constant
    const { startingPoint } = route.params;

    function handleSelect(destination) {

        // Don't allow selecting same location as start
        if (destination === startingPoint) {
            return;
        }

        const result = dijkstra(weightedGraph, startingPoint, destination);

        navigation.navigate('Navigation', {
            path: result.path,
            distance: result.distance,
            destination: destination,
            startingPoint: startingPoint,
        });
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Where do you want to go?</Text>
            <Text style={styles.subtitle}>
                Starting from: {startingPoint}
            </Text>
            <ScrollView style={styles.list}>
                {locations.map((location) => (
                    <TouchableOpacity
                        key={location}
                        style={[
                            styles.locationCard,
                            // Grey out the starting point so it can't be selected
                            location === startingPoint && styles.locationCardDisabled
                        ]}
                        onPress={() => handleSelect(location)}
                        disabled={location === startingPoint}
                    >
                        <Text style={[
                            styles.locationText,
                            location === startingPoint && styles.locationTextDisabled
                        ]}>
                            {location}
                        </Text>
                        {location === startingPoint
                            ? <Text style={styles.currentTag}>current</Text>
                            : <Text style={styles.arrow}>→</Text>
                        }
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1A73E8',
        marginBottom: 6,
        marginTop: 16,
    },
    subtitle: {
        fontSize: 14,
        color: '#999999',
        marginBottom: 24,
    },
    list: {
        flex: 1,
    },
    locationCard: {
        backgroundColor: '#F0F6FF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    locationCardDisabled: {
        backgroundColor: '#F5F5F5',
        borderColor: '#E0E0E0',
        borderWidth: 1,
    },
    locationText: {
        fontSize: 18,
        color: '#333333',
        fontWeight: '500',
    },
    locationTextDisabled: {
        color: '#BBBBBB',
    },
    arrow: {
        fontSize: 20,
        color: '#1A73E8',
    },
    currentTag: {
        fontSize: 12,
        color: '#BBBBBB',
        fontStyle: 'italic',
    },
});

export default SelectDestinationScreen;