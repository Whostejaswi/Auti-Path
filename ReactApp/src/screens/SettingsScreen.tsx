import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, THEMES, ThemeKey } from '../theme/ThemeContext';
import { ADULT_PHONE_KEY } from './PanicScreen';

function SettingsScreen({ navigation }) {
  const { theme, setTheme } = useTheme();
  const [phone, setPhone] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(ADULT_PHONE_KEY)
      .then(saved => setPhone(saved ?? ''))
      .catch(e => console.log('Phone load error:', e));
  }, []);

  function savePhone(value: string) {
    setPhone(value);
    AsyncStorage.setItem(ADULT_PHONE_KEY, value.trim()).catch(e =>
      console.log('Phone save error:', e),
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <Text style={[styles.title, { color: theme.primary }]}>
        Choose Colour Theme
      </Text>
      <Text style={[styles.subtitle, { color: theme.subText }]}>
        Select the theme that works best for the child
      </Text>

      {Object.values(THEMES).map(t => (
        <TouchableOpacity
          key={t.key}
          style={[
            styles.themeCard,
            {
              backgroundColor: t.background,
              borderColor: theme.key === t.key ? theme.primary : '#DDDDDD',
              borderWidth: theme.key === t.key ? 3 : 1,
            },
          ]}
          onPress={() => setTheme(t.key as ThemeKey)}
        >
          {/* Color preview dots */}
          <View style={styles.colorRow}>
            <View style={[styles.colorDot, { backgroundColor: t.primary }]} />
            <View style={[styles.colorDot, { backgroundColor: t.accent }]} />
            <View
              style={[styles.colorDot, { backgroundColor: t.cardBackground }]}
            />
          </View>

          <Text style={[styles.themeName, { color: t.text }]}>
            {t.name}
            {theme.key === t.key ? '  ✓ Active' : ''}
          </Text>
          <Text style={[styles.themeDesc, { color: t.text, opacity: 0.7 }]}>
            {t.description}
          </Text>
        </TouchableOpacity>
      ))}

      {/* Used by the "Call my grown-up" button on the calm break screen */}
      <Text style={[styles.themeName, { color: theme.text }]}>
        Grown-up's phone number
      </Text>
      <TextInput
        style={[
          styles.input,
          { borderColor: theme.primary, color: theme.text },
        ]}
        value={phone}
        onChangeText={savePhone}
        keyboardType="phone-pad"
        placeholder="Phone number"
        placeholderTextColor={theme.subText}
      />

      <TouchableOpacity
        style={[
          styles.button,
          styles.caregiver,
          { borderColor: theme.primary },
        ]}
        onPress={() => navigation.navigate('SignIn')}
      >
        <Text style={[styles.buttonText, { color: theme.text }]}>
          Caregiver account
        </Text>
      </TouchableOpacity>

      {/* Firebase note for caregivers */}
      <View style={[styles.noteBox, { borderLeftColor: theme.accent }]}>
        <Text style={[styles.noteText, { color: theme.subText }]}>
          💡 This setting will soon be available from the caregiver dashboard so
          you can update it without opening the app
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={() => navigation.goBack()}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          Save and Go Back
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 24,
  },
  themeCard: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },
  colorRow: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 8,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#00000015',
  },
  themeName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  themeDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    marginTop: 8,
    marginBottom: 24,
  },
  caregiver: {
    borderWidth: 2,
    marginBottom: 24,
  },
  noteBox: {
    borderLeftWidth: 4,
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
    padding: 14,
    marginBottom: 24,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 20,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
