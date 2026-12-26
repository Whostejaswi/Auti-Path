import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

// All navigable locations on the 3rd floor
// Same list as destinations — child can be anywhere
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

function StartingPointScreen({ navigation }) {

    function handleSelect(startingPoint) {
        // Do NOT call dijkstra here
        // Just store the selected starting point and move forward
        navigation.navigate('SelectDestination', {
            startingPoint: startingPoint,
        });
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Where are you now?</Text>
            <Text style={styles.subtitle}>
                Select your current location
            </Text>
            <ScrollView style={styles.list}>
                {locations.map((location) => (
                    <TouchableOpacity
                        key={location}
                        style={styles.locationCard}
                        onPress={() => handleSelect(location)}
                    >
                        <Text style={styles.locationText}>{location}</Text>
                        <Text style={styles.arrow}>→</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Note for caregiver */}
            <View style={styles.noteBox}>
                <Text style={styles.noteText}>
                    📍 Select where the child is standing right now
                </Text>
            </View>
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
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1A73E8',
        marginBottom: 6,
        marginTop: 16,
    },
    subtitle: {
        fontSize: 15,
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
    locationText: {
        fontSize: 18,
        color: '#333333',
        fontWeight: '500',
    },
    arrow: {
        fontSize: 20,
        color: '#1A73E8',
    },
    noteBox: {
        backgroundColor: '#FFF8E1',
        borderRadius: 10,
        padding: 14,
        marginTop: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#FFC107',
    },
    noteText: {
        fontSize: 13,
        color: '#795548',
    },
});

export default StartingPointScreen;