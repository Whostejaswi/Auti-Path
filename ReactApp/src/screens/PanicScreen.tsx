import React, { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { EXIT, quietRoute } from '../floorplan';

export const ADULT_PHONE_KEY = 'autipath_adult_phone';

// The calm break screen. No sound, no vibration, no animation.
function PanicScreen({ route, navigation }) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const { at, startingPoint, destination } = route.params ?? {};
  const [phone, setPhone] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ADULT_PHONE_KEY)
      .then(setPhone)
      .catch(e => console.log('Phone load error:', e));
  }, [isFocused]);

  function walkTo(place: string) {
    const result = quietRoute(at, place);
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Home' },
        {
          name: 'Navigation',
          params: {
            path: result.path,
            destination: place,
            startingPoint: at,
          },
        },
      ],
    });
  }

  const primaryButton = [styles.button, { backgroundColor: theme.primary }];
  const outlineButton = [
    styles.button,
    styles.outline,
    { borderColor: theme.primary },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.primary }]}>
        It's okay to stop
      </Text>
      <Text style={[styles.message, { color: theme.subText }]}>
        You can wait here for a moment.{'\n'}
        There is no rush.
      </Text>

      <TouchableOpacity
        style={primaryButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          {destination ? `Keep going to ${destination}` : 'I am ready'}
        </Text>
      </TouchableOpacity>

      {at && at !== EXIT && (
        <TouchableOpacity style={outlineButton} onPress={() => walkTo(EXIT)}>
          <Text style={[styles.buttonText, { color: theme.text }]}>
            Quiet way out ({EXIT})
          </Text>
        </TouchableOpacity>
      )}

      {at &&
        startingPoint &&
        startingPoint !== at &&
        startingPoint !== EXIT && (
          <TouchableOpacity
            style={outlineButton}
            onPress={() => walkTo(startingPoint)}
          >
            <Text style={[styles.buttonText, { color: theme.text }]}>
              Quiet way back to {startingPoint}
            </Text>
          </TouchableOpacity>
        )}

      {phone ? (
        <TouchableOpacity
          style={outlineButton}
          onPress={() => Linking.openURL(`tel:${phone}`)}
        >
          <Text style={[styles.buttonText, { color: theme.text }]}>
            Call my grown-up
          </Text>
        </TouchableOpacity>
      ) : (
        <Text style={[styles.hint, { color: theme.subText }]}>
          A grown-up can add their phone number in Settings.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 32,
  },
  button: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 14,
  },
  outline: {
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default PanicScreen;
