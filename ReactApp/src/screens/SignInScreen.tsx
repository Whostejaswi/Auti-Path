import React, { useEffect, useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { backend } from '../backend';

const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Please check the email address.',
  'auth/invalid-credential': 'The email or password does not match.',
  'auth/email-already-in-use': 'This email already has an account.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/network-request-failed': 'No internet. Please try again later.',
};

function SignInScreen({ navigation }: any) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // Move on as soon as someone is signed in
  useEffect(
    () =>
      backend.onUser((user: unknown) => {
        if (user) navigation.replace('Children');
      }),
    [navigation],
  );

  function run(action: () => Promise<unknown>, done = '') {
    setMessage('Please wait…');
    action()
      .then(() => setMessage(done))
      .catch(e =>
        setMessage(MESSAGES[e.code] ?? 'That did not work. Please try again.'),
      );
  }

  const input = [
    styles.input,
    { borderColor: theme.primary, color: theme.text },
  ];
  const outline = [
    styles.button,
    styles.outline,
    { borderColor: theme.primary },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <TextInput
        style={input}
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        placeholderTextColor={theme.subText}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={input}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={theme.subText}
        secureTextEntry
        autoCapitalize="none"
      />

      {!!message && (
        <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={() => run(() => backend.signIn(email.trim(), password))}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          Sign in
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={outline}
        onPress={() => run(() => backend.signUp(email.trim(), password))}
      >
        <Text style={[styles.buttonText, { color: theme.text }]}>
          Create account
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          run(
            () => backend.resetPassword(email.trim()),
            'If that account exists, an email is on its way.',
          )
        }
      >
        <Text style={{ color: theme.text }}>Forgot password</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    marginBottom: 16,
  },
  message: { fontSize: 16, textAlign: 'center', marginBottom: 16 },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  outline: { borderWidth: 2 },
  buttonText: { fontSize: 18, fontWeight: '600' },
});

export default SignInScreen;
