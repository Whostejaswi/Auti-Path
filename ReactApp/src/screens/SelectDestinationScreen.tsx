import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { quietRoute } from '../floorplan';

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

function SelectDestinationScreen({ route, navigation }) {
  // Receive starting point passed from StartingPointScreen
  // This replaces the old hardcoded CURRENT_POSITION constant
  const { startingPoint } = route.params;

  function handleSelect(destination) {
    // Don't allow selecting same location as start
    if (destination === startingPoint) {
      return;
    }

    const result = quietRoute(startingPoint, destination);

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
      <Text style={styles.subtitle}>Starting from: {startingPoint}</Text>
      <ScrollView style={styles.list}>
        {locations.map(location => (
          <TouchableOpacity
            key={location}
            style={[
              styles.locationCard,
              // Grey out the starting point so it can't be selected
              location === startingPoint && styles.locationCardDisabled,
            ]}
            onPress={() => handleSelect(location)}
            disabled={location === startingPoint}
          >
            <Text
              style={[
                styles.locationText,
                location === startingPoint && styles.locationTextDisabled,
              ]}
            >
              {location}
            </Text>
            {location === startingPoint ? (
              <Text style={styles.currentTag}>current</Text>
            ) : (
              <Text style={styles.arrow}>→</Text>
            )}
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
