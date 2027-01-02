import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Vibration,
  ScrollView,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import CalmBreakButton from '../components/CalmBreakButton';
import { followScan } from '../floorplan';

// ─────────────────────────────────────────────
// DIRECTION MAP
// Every edge in the floor plan mapped to
// an arrow and a plain English instruction
// Format: DIRECTION_MAP["from"]["to"]
// ─────────────────────────────────────────────

const DIRECTION_MAP: Record<
  string,
  Record<string, { arrow: string; instruction: string }>
> = {
  'Main Elevator': {
    Shola: { arrow: '↑', instruction: 'Go straight to Shola' },
    'Waiting Area': {
      arrow: '→',
      instruction: 'Turn right to the Waiting Area',
    },
    Stairs: { arrow: '←', instruction: 'Turn left to the Stairs' },
  },
  Stairs: {
    'Main Elevator': {
      arrow: '→',
      instruction: 'Turn right to the Main Elevator',
    },
  },
  Shola: {
    'Main Elevator': {
      arrow: '↓',
      instruction: 'Walk back to the Main Elevator',
    },
    Veranda: { arrow: '↑', instruction: 'Walk around Shola to the Veranda' },
  },
  Veranda: {
    Shola: { arrow: '↓', instruction: 'Walk back to Shola' },
    'Long Corridor': {
      arrow: '↑',
      instruction: 'Walk around the Veranda to the corridor',
    },
  },
  'Long Corridor': {
    Veranda: { arrow: '↓', instruction: 'Walk back to the Veranda' },
    'Munch Box': { arrow: '←', instruction: 'Turn left down the corridor' },
    KCLAS: { arrow: '→', instruction: 'Turn right down the corridor' },
    'Waiting Area': {
      arrow: '→',
      instruction: 'Turn right to the Waiting Area',
    },
  },
  'Waiting Area': {
    'Main Elevator': {
      arrow: '←',
      instruction: 'Turn left to the Main Elevator',
    },
    'Lab 1': { arrow: '↓', instruction: 'Go straight to Lab 1' },
    KCLAS: { arrow: '↑', instruction: 'Go straight, then turn left to KCLAS' },
  },
  'Lab 1': {
    'Waiting Area': {
      arrow: '↑',
      instruction: 'Walk back to the Waiting Area',
    },
    'Lab 2': { arrow: '↓', instruction: 'Go straight to Lab 2' },
  },
  'Lab 2': {
    'Lab 1': { arrow: '↑', instruction: 'Walk back to Lab 1' },
  },
  'Munch Box': {
    'Long Corridor': {
      arrow: '→',
      instruction: 'Turn right onto the corridor',
    },
  },
  KCLAS: {
    'Long Corridor': { arrow: '←', instruction: 'Turn left onto the corridor' },
    'Waiting Area': {
      arrow: '→',
      instruction: 'Turn right to the Waiting Area',
    },
  },
};

// ─────────────────────────────────────────────
// LANDMARK HINTS
// What to look for on the way to the next place
// ─────────────────────────────────────────────

const LANDMARK_HINTS: Record<string, Record<string, string>> = {
  'Long Corridor': {
    'Munch Box': 'Look for the Ganesha statue. Munch Box is just to its right.',
  },
  Veranda: {
    'Long Corridor': 'Look for the open balcony.',
  },
  'Main Elevator': {
    Shola: 'Shola looks like an office. It is right in front of the elevator.',
  },
};

function getDirection(from: string, to: string) {
  return (
    DIRECTION_MAP[from]?.[to] ?? {
      arrow: '↑',
      instruction: `Walk to the ${to}`,
    }
  );
}

// ─────────────────────────────────────────────
// NAVIGATION SCREEN
// ─────────────────────────────────────────────

function NavigationScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { destination, startingPoint, scanned, scanId } = route.params;

  const [trip, setTrip] = useState<{
    path: string[];
    step: number;
    goBackTo: string | null;
  }>({ path: route.params.path, step: 0, goBackTo: null });

  const { path, step, goBackTo } = trip;
  const currentNode = path[step];
  const nextNode = path[step + 1] ?? null;
  const stepsLeft = path.length - 1 - step;
  const direction = nextNode ? getDirection(currentNode, nextNode) : null;
  const hint = nextNode ? LANDMARK_HINTS[currentNode]?.[nextNode] : null;
  const then = path[step + 2]
    ? getDirection(nextNode, path[step + 2]).instruction
    : `You are at ${destination}`;

  // A code scanned during the walk comes back as route params
  useEffect(() => {
    if (!scanned) return;
    setTrip(old => {
      const result = followScan(old.path, old.step, scanned);
      if (result.goBackTo) return result;
      // Keep the calm message until they are back where they left the route
      const stillGoingBack =
        old.goBackTo && result.path.indexOf(old.goBackTo) > result.step;
      return { ...result, goBackTo: stillGoingBack ? old.goBackTo : null };
    });
  }, [scanned, scanId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <CalmBreakButton
          onPress={() =>
            navigation.navigate('Panic', {
              at: currentNode,
              startingPoint,
              destination,
            })
          }
        />
      ),
    });
  }, [navigation, currentNode, startingPoint, destination]);

  function handleDone() {
    if (stepsLeft === 0) {
      navigation.navigate('Arrival', { destination });
      return;
    }
    Vibration.vibrate(100);
    setTrip({
      path,
      step: step + 1,
      goBackTo: path[step + 1] === goBackTo ? null : goBackTo,
    });
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.destination, { color: theme.subText }]}>
        Going to {destination}
      </Text>
      <Text style={[styles.stepsLeft, { color: theme.text }]}>
        {stepsLeft === 0
          ? 'You are here'
          : `${stepsLeft} ${stepsLeft === 1 ? 'step' : 'steps'} left`}
      </Text>

      {goBackTo && (
        <View
          style={[
            styles.box,
            styles.marked,
            {
              backgroundColor: theme.cardBackground,
              borderLeftColor: theme.primary,
            },
          ]}
        >
          <Text style={[styles.goBack, { color: theme.text }]}>
            That's okay. Let's go back to the {goBackTo}.
          </Text>
        </View>
      )}

      {direction && (
        <>
          <View
            style={[
              styles.box,
              styles.first,
              { backgroundColor: theme.cardBackground },
            ]}
          >
            <Text style={[styles.label, { color: theme.subText }]}>First</Text>
            <Text style={[styles.arrow, { color: theme.primary }]}>
              {direction.arrow}
            </Text>
            <Text style={[styles.instruction, { color: theme.text }]}>
              {direction.instruction}
            </Text>
            {hint && (
              <Text style={[styles.hint, { color: theme.subText }]}>
                {hint}
              </Text>
            )}
          </View>

          <View
            style={[
              styles.box,
              styles.then,
              { borderColor: theme.cardBackground },
            ]}
          >
            <Text style={[styles.label, { color: theme.subText }]}>Then</Text>
            <Text style={[styles.thenText, { color: theme.subText }]}>
              {then}
            </Text>
          </View>
        </>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={handleDone}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          {stepsLeft === 0 ? 'I have arrived' : `I am at the ${nextNode}`}
        </Text>
      </TouchableOpacity>

      {stepsLeft > 0 && (
        <TouchableOpacity
          style={[
            styles.button,
            styles.outline,
            { borderColor: theme.primary },
          ]}
          onPress={() => navigation.navigate('Scan', { forNavigation: true })}
        >
          <Text style={[styles.buttonText, { color: theme.text }]}>
            Scan a code
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    paddingBottom: 40,
  },
  destination: {
    fontSize: 16,
    marginBottom: 4,
  },
  stepsLeft: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  box: {
    width: '100%',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  marked: {
    borderLeftWidth: 5,
  },
  goBack: {
    fontSize: 18,
    lineHeight: 26,
  },
  first: {
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  arrow: {
    fontSize: 90,
  },
  instruction: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  hint: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },
  then: {
    borderWidth: 2,
  },
  thenText: {
    fontSize: 16,
  },
  button: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  outline: {
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default NavigationScreen;
