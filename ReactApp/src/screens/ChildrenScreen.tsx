import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { backend } from '../backend';
import { getSelectedChild, setSelectedChild } from '../caregiver/selectedChild';

type Child = { id: string; nickname: string };

function ChildrenScreen({ navigation }: any) {
  const { theme } = useTheme();
  const [children, setChildren] = useState<Child[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getSelectedChild().then(setSelected).catch(console.warn);
    let stop: (() => void) | undefined;
    const stopUser = backend.onUser((user: unknown) => {
      stop?.();
      stop = user
        ? backend.watchChildren(setChildren, (e: Error) =>
            setMessage(e.message),
          )
        : undefined;
    });
    return () => {
      stop?.();
      stopUser();
    };
  }, []);

  function choose(id: string | null) {
    setSelected(id);
    setSelectedChild(id).catch(console.warn);
  }

  function add() {
    const name = nickname.trim();
    if (!name) return;
    setNickname('');
    // Not awaited: offline, the server answers only later
    backend.addChild(name).catch((e: Error) => setMessage(e.message));
  }

  function confirmDelete(child: Child) {
    Alert.alert(
      `Delete ${child.nickname}?`,
      'This also erases all their trips. It cannot be undone.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Delete',
          onPress: () => {
            if (selected === child.id) choose(null);
            backend
              .deleteChild(child.id)
              .catch((e: Error) => setMessage(e.message));
          },
        },
      ],
    );
  }

  function signOut() {
    choose(null);
    backend
      .signOut()
      .then(() => navigation.goBack())
      .catch((e: Error) => setMessage(e.message));
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.hint, { color: theme.subText }]}>
        Tap the child who is using this phone. Use a nickname only.
      </Text>

      {children.map(child => (
        <View key={child.id} style={styles.row}>
          <TouchableOpacity
            style={[
              styles.child,
              { backgroundColor: theme.cardBackground },
              selected === child.id && {
                borderColor: theme.primary,
                borderWidth: 3,
              },
            ]}
            onPress={() => choose(child.id)}
          >
            <Text style={[styles.name, { color: theme.text }]}>
              {child.nickname}
              {selected === child.id ? '  ✓' : ''}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.delete}
            onPress={() => confirmDelete(child)}
          >
            <Text style={{ color: theme.text }}>Delete</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TextInput
        style={[
          styles.input,
          { borderColor: theme.primary, color: theme.text },
        ]}
        value={nickname}
        onChangeText={setNickname}
        placeholder="Nickname"
        placeholderTextColor={theme.subText}
        maxLength={20}
      />
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={add}
      >
        <Text style={[styles.name, { color: theme.buttonText }]}>
          Add child
        </Text>
      </TouchableOpacity>

      {!!message && (
        <Text style={[styles.hint, { color: theme.text }]}>{message}</Text>
      )}

      <TouchableOpacity style={styles.button} onPress={signOut}>
        <Text style={{ color: theme.text }}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  hint: { fontSize: 15, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  child: { flex: 1, borderRadius: 12, padding: 18 },
  name: { fontSize: 18, fontWeight: '600' },
  delete: { padding: 14 },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    marginTop: 12,
    marginBottom: 12,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
});

export default ChildrenScreen;
