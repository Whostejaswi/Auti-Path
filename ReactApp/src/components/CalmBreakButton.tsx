import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// Shown in the same place (top right) on every screen
function CalmBreakButton({ onPress }: { onPress: () => void }) {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.cardBackground }]}
      onPress={onPress}
    >
      <Text style={[styles.text, { color: theme.text }]}>Calm break</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default CalmBreakButton;
